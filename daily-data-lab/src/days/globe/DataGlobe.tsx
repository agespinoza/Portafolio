// Shared 3-D globe for every Daily Data Lab map, built on the Day 007 engine (Three.js, orbit controls, atmosphere,
// starfield). Layers: glowing points (optionally as 3-D columns), animated great-circle arcs, lines, filled areas
// painted on the Earth texture, and raster images. The Earth is lit from the viewer, so every part of the data
// facing the reader is readable. Falls back to the day's flat SVG map when WebGL is unavailable.
// viewOf() was drafted by the local Ollama model (small profile) and fixed for boxes that cross the antimeridian.
import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import LAND from "../day-003-light-pillars/world-land.json";

export type LonLat = [number, number];
export type Id = string | number;
export type Kind = "point" | "arc" | "area";
/** size: radius of the dot in CSS pixels. height: 0–1 turns the point into a column (1 = 0.3 Earth radii). */
export interface GPoint { id: Id; lon: number; lat: number; color: string; size?: number; height?: number; ring?: boolean; dim?: boolean; label?: string }
/** width: 0–1. Arcs pulse from `from` to `to`. */
export interface GArc { id: Id; from: LonLat; to: LonLat; color: string; width?: number; dim?: boolean; label?: string }
export interface GLine { id: Id; coords: LonLat[]; color: string; dashed?: boolean; closed?: boolean; opacity?: number }
export interface GArea { id: Id; rings: LonLat[][]; color: string; opacity?: number; label?: string }
/** A raster image. Without `reproject` it must be plate carrée over `bbox` [west, south, east, north]; with it, each
 *  lon/lat is mapped to the image's 0–1 [u, v] (null outside the image) and painted on the Earth texture. */
export interface GImage { id: string; src: string; bbox: [number, number, number, number]; opacity?: number; reproject?: (lon: number, lat: number) => [number, number] | null }
export interface GLabel { lon: number; lat: number; text: string }
export interface GView { lon: number; lat: number; dist: number }
export interface Hit { kind: Kind; id: Id; label: string }

const WORLD: GView = { lon: -100, lat: 20, dist: 3.25 };

/** Camera view that frames a [west, south, east, north] box; the whole world returns `home`. */
export function viewOf(box: [number, number, number, number], home: GView = WORLD): GView {
  const [west, south, north] = [box[0], box[1], box[3]];
  const east = box[2] < west ? box[2] + 360 : box[2];
  if (east - west >= 300) return home;
  let lon = (west + east) / 2;
  while (lon >= 180) lon -= 360;
  while (lon < -180) lon += 360;
  const lat = (south + north) / 2;
  const spanDeg = Math.max((east - west) * Math.cos((lat * Math.PI) / 180), north - south);
  const dist = Math.min(3.25, Math.max(1.18, 1 + ((spanDeg * Math.PI) / 180) * 1.05));
  return { lon, lat, dist };
}

/** lon/lat → scene vector (same axes as Day 007: y = north, lon 0 on +x, lon 90°E on −z). */
export function vec(lon: number, lat: number, r = 1): THREE.Vector3 {
  const l = (lon * Math.PI) / 180, p = (lat * Math.PI) / 180;
  return new THREE.Vector3(r * Math.cos(p) * Math.cos(l), r * Math.sin(p), -r * Math.cos(p) * Math.sin(l));
}
/** Camera position and orbit target for a view: the whole globe from afar, or a region seen at a 40° tilt from the
 *  south so columns stand up. */
function pose(v: GView): { pos: THREE.Vector3; target: THREE.Vector3 } {
  if (v.dist > 2.2) return { pos: vec(v.lon, v.lat, v.dist), target: new THREE.Vector3() };
  const n = vec(v.lon, v.lat, 1), north = new THREE.Vector3(0, 1, 0).addScaledVector(n, -n.y);
  if (north.lengthSq() < 1e-6) north.set(1, 0, 0);
  north.normalize();
  const tilt = (40 * Math.PI) / 180, h = (v.dist - 1) * 1.15;
  return { pos: n.clone().add(n.clone().multiplyScalar(Math.cos(tilt)).addScaledVector(north, -Math.sin(tilt)).multiplyScalar(h)), target: n };
}
const toLonLat = (v: THREE.Vector3): LonLat => {
  const u = v.clone().normalize();
  return [(Math.atan2(-u.z, u.x) * 180) / Math.PI, (Math.asin(u.y) * 180) / Math.PI];
};

function webglOk(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(window.WebGLRenderingContext && (c.getContext("webgl2") || c.getContext("webgl")));
  } catch { return false; }
}

/* ---------- Earth texture: deep ocean, filled land with a dot matrix (Natural Earth 1:110m), graticule ---------- */
const TW = 4096, TH = 2048;
const tx = (lon: number) => ((lon + 180) / 360) * TW, ty = (lat: number) => ((90 - lat) / 180) * TH;
/** Unwrap a ring across the antimeridian; a ring that circles a pole is closed through that pole. */
function unwrap(ring: LonLat[]): LonLat[] {
  const pts: LonLat[] = [];
  let off = 0;
  ring.forEach(([lon, lat], i) => {
    if (i) { const d = lon + off - pts[i - 1][0]; if (d > 180) off -= 360; else if (d < -180) off += 360; }
    pts.push([lon + off, lat]);
  });
  if (pts.length > 2 && Math.abs(pts[pts.length - 1][0] - pts[0][0]) > 300) {
    const pole = pts.reduce((a, p) => a + p[1], 0) < 0 ? -90 : 90;
    pts.push([pts[pts.length - 1][0], pole], [pts[0][0], pole]);
  }
  return pts;
}
function fillRings(ctx: CanvasRenderingContext2D, rings: LonLat[][]) {
  for (const shift of [-360, 0, 360]) {
    ctx.beginPath();
    for (const ring of rings) {
      unwrap(ring).forEach(([lon, lat], i) => (i ? ctx.lineTo(tx(lon + shift), ty(lat)) : ctx.moveTo(tx(lon + shift), ty(lat))));
      ctx.closePath();
    }
    ctx.fill("evenodd");
  }
}
let BASE: HTMLCanvasElement | null = null;
function baseTexture(): HTMLCanvasElement {
  if (BASE) return BASE;
  const rings = (LAND as unknown as { rings: LonLat[][] }).rings;
  const mask = document.createElement("canvas");
  mask.width = TW / 2; mask.height = TH / 2;
  const m = mask.getContext("2d", { willReadFrequently: true })!;
  m.scale(0.5, 0.5); m.fillStyle = "#fff";
  for (const r of rings) fillRings(m, [r]);
  const land = m.getImageData(0, 0, TW / 2, TH / 2).data;
  const isLand = (lon: number, lat: number) => {
    const x = Math.min(TW / 2 - 1, Math.max(0, Math.floor(tx(lon) / 2))), y = Math.min(TH / 2 - 1, Math.max(0, Math.floor(ty(lat) / 2)));
    return land[(y * (TW / 2) + x) * 4] > 127;
  };
  const c = document.createElement("canvas");
  c.width = TW; c.height = TH;
  const ctx = c.getContext("2d")!;
  const ocean = ctx.createLinearGradient(0, 0, 0, TH);
  ocean.addColorStop(0, "#0a1830"); ocean.addColorStop(0.5, "#0f2546"); ocean.addColorStop(1, "#0a1830");
  ctx.fillStyle = ocean; ctx.fillRect(0, 0, TW, TH);
  ctx.strokeStyle = "rgba(131,160,195,.16)"; ctx.lineWidth = 1.5;
  for (let lon = -180; lon <= 180; lon += 15) { ctx.beginPath(); ctx.moveTo(tx(lon), 0); ctx.lineTo(tx(lon), TH); ctx.stroke(); }
  for (let lat = -75; lat <= 75; lat += 15) { ctx.beginPath(); ctx.moveTo(0, ty(lat)); ctx.lineTo(TW, ty(lat)); ctx.stroke(); }
  ctx.fillStyle = "#16324a";
  for (const r of rings) fillRings(ctx, [r]);
  ctx.strokeStyle = "rgba(120,200,215,.45)"; ctx.lineWidth = 1.6;
  for (const ring of rings) for (const shift of [-360, 0, 360]) {
    ctx.beginPath();
    unwrap(ring).forEach(([lon, lat], i) => (i ? ctx.lineTo(tx(lon + shift), ty(lat)) : ctx.moveTo(tx(lon + shift), ty(lat))));
    ctx.stroke();
  }
  const step = 1;
  for (let lat = -90 + step / 2; lat < 90; lat += step) {
    const stretch = 1 / Math.max(0.08, Math.cos((lat * Math.PI) / 180));
    for (let lon = -180 + (step * stretch) / 2; lon < 180; lon += step * stretch) {
      if (!isLand(lon, lat)) continue;
      const shade = 0.62 + 0.38 * Math.cos((lat * Math.PI) / 180);
      ctx.fillStyle = `rgba(${Math.round(110 * shade + 40)},${Math.round(185 * shade + 30)},${Math.round(200 * shade + 30)},.32)`;
      ctx.beginPath(); ctx.ellipse(tx(lon), ty(lat), Math.min(40, 1.6 * stretch), 1.6, 0, 0, Math.PI * 2); ctx.fill();
    }
  }
  BASE = c;
  return c;
}

const loadImage = (src: string) => new Promise<HTMLImageElement>((ok, fail) => {
  const im = new Image();
  im.crossOrigin = "anonymous";
  im.onload = () => ok(im); im.onerror = fail; im.src = src;
});
/** Paint a reprojected image over its bbox on the texture, sampling it at 1/4 of the texture resolution. */
async function paintReprojected(ctx: CanvasRenderingContext2D, img: GImage) {
  const im = await loadImage(img.src);
  const src = document.createElement("canvas");
  src.width = im.naturalWidth; src.height = im.naturalHeight;
  const s = src.getContext("2d", { willReadFrequently: true })!;
  s.drawImage(im, 0, 0);
  const sd = s.getImageData(0, 0, src.width, src.height).data;
  const [w, so, e, n] = img.bbox;
  const ow = Math.max(1, Math.round((tx(e) - tx(w)) / 4)), oh = Math.max(1, Math.round((ty(so) - ty(n)) / 4));
  const out = document.createElement("canvas");
  out.width = ow; out.height = oh;
  const o = out.getContext("2d")!, od = o.createImageData(ow, oh);
  for (let y = 0; y < oh; y++) {
    const lat = n - ((y + 0.5) / oh) * (n - so);
    for (let x = 0; x < ow; x++) {
      const uv = img.reproject!(w + ((x + 0.5) / ow) * (e - w), lat);
      if (!uv || uv[0] < 0 || uv[0] >= 1 || uv[1] < 0 || uv[1] >= 1) continue;
      const k = (Math.floor(uv[1] * src.height) * src.width + Math.floor(uv[0] * src.width)) * 4, j = (y * ow + x) * 4;
      od.data[j] = sd[k]; od.data[j + 1] = sd[k + 1]; od.data[j + 2] = sd[k + 2]; od.data[j + 3] = sd[k + 3];
    }
  }
  o.putImageData(od, 0, 0);
  ctx.globalAlpha = img.opacity ?? 1;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(out, tx(w), ty(n), tx(e) - tx(w), ty(so) - ty(n));
  ctx.globalAlpha = 1;
}

/* ---------- shaders ---------- */
const EARTH_VS = `varying vec2 vUv; varying vec3 vN;
void main(){ vUv = uv; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const EARTH_FS = `uniform sampler2D map; varying vec2 vUv; varying vec3 vN;
void main(){ vec3 n = normalize(vN); vec3 c = texture2D(map, vUv).rgb; float d = max(dot(n, normalize(vec3(-0.45, 0.55, 0.70))), 0.0);
  float rim = pow(1.0 - max(n.z, 0.0), 2.6);
  gl_FragColor = vec4(c * (0.58 + 0.62 * d) + vec3(0.22, 0.55, 0.72) * rim * 0.28, 1.0); }`;
const ATMO_VS = `varying vec3 vN; void main(){ vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const ATMO_FS = `varying vec3 vN; void main(){ float i = pow(0.64 - dot(vN, vec3(0.0, 0.0, 1.0)), 3.0); gl_FragColor = vec4(0.36, 0.76, 0.88, 1.0) * i; }`;
/** Soft glowing dots (or rings) with a per-point size and opacity, in screen pixels. */
const DOT_VS = `attribute vec3 color; attribute float psize; attribute float alpha; attribute float ring; uniform float dpr;
varying vec3 vColor; varying float vAlpha; varying float vRing;
void main(){ vColor = color; vAlpha = alpha; vRing = ring; gl_PointSize = psize * 5.2 * dpr; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const DOT_FS = `varying vec3 vColor; varying float vAlpha; varying float vRing;
void main(){ float r = length(gl_PointCoord - 0.5) * 2.0; if (r > 1.0) discard;
  float core = vRing > 0.5 ? smoothstep(0.30, 0.36, r) * (1.0 - smoothstep(0.46, 0.52, r)) : 1.0 - smoothstep(0.42, 0.5, r);
  float halo = pow(1.0 - r, 2.2) * 0.6;
  gl_FragColor = vec4(mix(vColor, vec3(1.0), core * 0.18), (core + halo * (1.0 - core)) * vAlpha); }`;
const ARC_VS = `varying float vT; void main(){ vT = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const ARC_FS = `uniform vec3 color; uniform float alpha; uniform float time; varying float vT;
void main(){ float p = pow(fract(vT * 2.0 - time), 6.0); float ends = smoothstep(0.0, 0.04, vT) * smoothstep(1.0, 0.96, vT);
  gl_FragColor = vec4(mix(color, vec3(1.0), p * 0.45), alpha * (0.7 + 0.3 * p) * ends); }`;

/** Resolve CSS colours, including var(--x), against an element. The globe is a night scene, so dark colours from
 *  the light theme are lifted (lightness l → max(l, 0.45 + 0.5·l), which keeps their order). */
function resolver(el: HTMLElement) {
  const cs = getComputedStyle(el), cache = new Map<string, THREE.Color>();
  return (c: string) => {
    let col = cache.get(c);
    if (!col) {
      const m = c.match(/^var\((--[\w-]+)(?:,\s*(.+))?\)$/);
      const raw = m ? cs.getPropertyValue(m[1]).trim() || m[2] || "#8390a5" : c;
      col = new THREE.Color();
      try { col.setStyle(raw); } catch { col.set("#8390a5"); }
      const hsl = { h: 0, s: 0, l: 0 };
      col.getHSL(hsl);
      col.setHSL(hsl.h, hsl.s, Math.max(hsl.l, 0.45 + 0.5 * hsl.l));
      cache.set(c, col);
    }
    return col;
  };
}
/** Re-render when the visitor switches between light and dark (colours come from CSS variables). */
function useThemeVersion() {
  const [v, setV] = useState(0);
  useEffect(() => {
    const bump = () => setV((n) => n + 1);
    const mo = new MutationObserver(bump);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
    const mq = window.matchMedia?.("(prefers-color-scheme: dark)");
    mq?.addEventListener?.("change", bump);
    return () => { mo.disconnect(); mq?.removeEventListener?.("change", bump); };
  }, []);
  return v;
}

/** Points along the great circle a → b, lifted by `lift(t)` above the surface. */
function greatCircle(a: THREE.Vector3, b: THREE.Vector3, n: number, lift: (t: number) => number): THREE.Vector3[] {
  const u = a.clone().normalize(), v = b.clone().normalize(), ang = u.angleTo(v), out: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n;
    const p = ang < 1e-6 ? u.clone() : u.clone().multiplyScalar(Math.sin((1 - t) * ang) / Math.sin(ang)).add(v.clone().multiplyScalar(Math.sin(t * ang) / Math.sin(ang)));
    out.push(p.normalize().multiplyScalar(1 + lift(t)));
  }
  return out;
}
/** Densify a lon/lat polyline so long segments follow the sphere. */
function linePoints(coords: LonLat[], closed: boolean, r: number): THREE.Vector3[] {
  const pts: THREE.Vector3[] = [], list = closed ? [...coords, coords[0]] : coords;
  for (let i = 0; i < list.length - 1; i++) {
    const a = vec(list[i][0], list[i][1]), b = vec(list[i + 1][0], list[i + 1][1]);
    const n = Math.max(1, Math.ceil((a.angleTo(b) * 180) / Math.PI / 1.5));
    const seg = greatCircle(a, b, n, () => r - 1);
    pts.push(...(i ? seg.slice(1) : seg));
  }
  return pts;
}

interface Scene {
  el: HTMLDivElement; renderer: THREE.WebGLRenderer; camera: THREE.PerspectiveCamera; controls: OrbitControls;
  dots: THREE.Points; cols: THREE.Group; arcs: THREE.Group; lines: THREE.Group; images: THREE.Group; sel: THREE.Points;
  earthTex: THREE.CanvasTexture; earthCanvas: HTMLCanvasElement; labelBox: HTMLDivElement;
  labels: { el: HTMLSpanElement; pos: THREE.Vector3 }[]; arcMats: THREE.ShaderMaterial[];
  flyTo: (v: GView) => void; dispose: () => void;
}

export interface DataGlobeProps {
  points?: GPoint[]; arcs?: GArc[]; lines?: GLine[]; areas?: GArea[]; images?: GImage[]; labels?: GLabel[];
  /** Where the camera goes; changing it flies there. */
  view?: GView; selected?: Id | null; ariaLabel: string;
  onHover?: (hit: Hit | null) => void; onPick?: (hit: Hit) => void;
  /** Spin slowly until the reader touches the globe (world views only). */
  spin?: boolean; fallback: ReactNode; className?: string;
}

export default function DataGlobe(props: DataGlobeProps) {
  const [gl] = useState(() => typeof window !== "undefined" && webglOk());
  return gl ? <Globe {...props} /> : <>{props.fallback}</>;
}

function Globe({ points = [], arcs = [], lines = [], areas = [], images = [], labels = [], view = WORLD, selected = null, ariaLabel, onHover, onPick, spin = true, className = "" }: DataGlobeProps) {
  const box = useRef<HTMLDivElement>(null);
  const s = useRef<Scene | null>(null);
  const theme = useThemeVersion();
  const live = useRef({ points, arcs, areas, onHover, onPick });
  live.current = { points, arcs, areas, onHover, onPick };
  const areaBoxes = useMemo(() => areas.map((a) => {
    let w = 999, so = 999, e = -999, n = -999;
    for (const r of a.rings) for (const [lo, la] of r) { w = Math.min(w, lo); e = Math.max(e, lo); so = Math.min(so, la); n = Math.max(n, la); }
    return [w, so, e, n];
  }), [areas]);
  const boxesRef = useRef(areaBoxes);
  boxesRef.current = areaBoxes;

  // Scene: built once.
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const reduce = !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.domElement.setAttribute("role", "img");
    renderer.domElement.setAttribute("tabindex", "0");
    renderer.domElement.className = "globe3d__canvas";
    el.append(renderer.domElement);
    const labelBox = document.createElement("div");
    labelBox.className = "globe3d__labels";
    el.append(labelBox);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, 1, 0.01, 4000);
    const start = pose(view);
    camera.position.copy(start.pos);
    scene.add(camera);
    const head = new THREE.DirectionalLight(0xffffff, 1.6);
    head.position.set(-1, 1.2, 1.4);
    camera.add(head);
    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.copy(start.target);
    controls.enableDamping = true; controls.enablePan = false; controls.minDistance = 0.04; controls.maxDistance = 6;
    controls.rotateSpeed = 0.5; controls.zoomSpeed = 0.8;
    controls.autoRotate = spin && !reduce && view.dist > 2.2; controls.autoRotateSpeed = 0.3;
    controls.listenToKeyEvents(renderer.domElement);

    const stars: number[] = [];
    for (let i = 0; i < 2000; i++) { const v = new THREE.Vector3().randomDirection().multiplyScalar(900 + Math.random() * 400); stars.push(v.x, v.y, v.z); }
    scene.add(new THREE.Points(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(stars, 3)),
      new THREE.PointsMaterial({ color: 0x9fb4d6, size: 1.1, sizeAttenuation: false, transparent: true, opacity: 0.55 })));
    const earthCanvas = document.createElement("canvas");
    earthCanvas.width = TW; earthCanvas.height = TH;
    earthCanvas.getContext("2d")!.drawImage(baseTexture(), 0, 0);
    const earthTex = new THREE.CanvasTexture(earthCanvas);
    earthTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(1, 160, 80), new THREE.ShaderMaterial({ uniforms: { map: { value: earthTex } }, vertexShader: EARTH_VS, fragmentShader: EARTH_FS })));
    scene.add(new THREE.Mesh(new THREE.SphereGeometry(1.1, 64, 32), new THREE.ShaderMaterial({
      vertexShader: ATMO_VS, fragmentShader: ATMO_FS, side: THREE.BackSide, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false })));
    const images = new THREE.Group(), lines = new THREE.Group(), cols = new THREE.Group(), arcsG = new THREE.Group();
    scene.add(images, lines, cols, arcsG);
    const dotMat = () => new THREE.ShaderMaterial({ uniforms: { dpr: { value: renderer.getPixelRatio() } }, vertexShader: DOT_VS, fragmentShader: DOT_FS, transparent: true, depthWrite: false });
    const dots = new THREE.Points(new THREE.BufferGeometry(), dotMat());
    const sel = new THREE.Points(new THREE.BufferGeometry(), dotMat());
    dots.renderOrder = 2; sel.renderOrder = 3;
    scene.add(dots, sel);

    const setSize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      const halfH = Math.atan(Math.tan((19 * Math.PI) / 180) * 1.6);
      camera.fov = camera.aspect < 1.6 ? Math.min(80, (2 * Math.atan(Math.tan(halfH) / camera.aspect) * 180) / Math.PI) : 38;
      camera.updateProjectionMatrix();
    };
    const ro = new ResizeObserver(setSize);
    ro.observe(el);

    let fly: { from: THREE.Vector3; to: THREE.Vector3; d0: number; d1: number; tg0: THREE.Vector3; tg1: THREE.Vector3; t0: number } | null = null;
    const flyTo = (v: GView) => {
      const end = pose(v);
      if (reduce) { camera.position.copy(end.pos); controls.target.copy(end.target); return; }
      fly = { from: camera.position.clone().normalize(), to: end.pos.clone().normalize(), d0: camera.position.length(), d1: end.pos.length(),
        tg0: controls.target.clone(), tg1: end.target, t0: performance.now() };
    };
    const arcMats: THREE.ShaderMaterial[] = [];
    const labelList: Scene["labels"] = [];
    let running = true, raf = 0;
    const io = new IntersectionObserver(([e]) => { const was = running; running = e.isIntersecting; if (running && !was) loop(); });
    io.observe(el);
    const t0 = performance.now();
    const loop = () => {
      if (!running) return;
      const now = performance.now();
      if (fly) {
        const k = Math.min(1, (now - fly.t0) / 1100), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const ang = fly.from.angleTo(fly.to);
        const dir = ang < 1e-4 ? fly.to.clone()
          : fly.from.clone().multiplyScalar(Math.sin((1 - e) * ang) / Math.sin(ang)).add(fly.to.clone().multiplyScalar(Math.sin(e * ang) / Math.sin(ang))).normalize();
        camera.position.copy(dir.multiplyScalar(fly.d0 + (fly.d1 - fly.d0) * e + Math.sin(Math.PI * e) * 0.6 * Math.max(0, 2.2 - fly.d1)));
        controls.target.copy(fly.tg0).lerp(fly.tg1, e);
        if (k >= 1) fly = null;
      }
      const time = reduce ? 0.3 : ((now - t0) / 1000) * 0.45;
      for (const m of arcMats) m.uniforms.time.value = time;
      controls.update();
      renderer.render(scene, camera);
      const w = el.clientWidth, h = el.clientHeight, cam = camera.position;
      for (const l of labelList) {
        const vis = l.pos.dot(cam) > 1.0;
        l.el.hidden = !vis;
        if (vis) { const p = l.pos.clone().project(camera); l.el.style.transform = `translate(${((p.x + 1) / 2) * w + 7}px, ${((1 - p.y) / 2) * h - 7}px)`; }
      }
      raf = requestAnimationFrame(loop);
    };

    // Picking: nearest visible point (or column top) on screen, then the nearest arc, then the area under the pointer.
    const ray = new THREE.Raycaster(), earth = new THREE.Sphere(new THREE.Vector3(), 1);
    const screen = (p: THREE.Vector3, b: DOMRect) => { const q = p.clone().project(camera); return [((q.x + 1) / 2) * b.width, ((1 - q.y) / 2) * b.height]; };
    // `slop` widens the hit radius for a finger, which is far less precise than a mouse pointer.
    const hitAt = (cx: number, cy: number, slop = 0): Hit | null => {
      const b = renderer.domElement.getBoundingClientRect(), x = cx - b.left, y = cy - b.top, cam = camera.position;
      const { points: pts, arcs: as, areas: ars } = live.current;
      let best: Hit | null = null, bd = Infinity;
      for (const p of pts) {
        const top = vec(p.lon, p.lat, 1 + (p.height ?? 0) * 0.3);
        if (vec(p.lon, p.lat).dot(cam) <= 1) continue;
        const [sx, sy] = screen(top, b), d = Math.hypot(sx - x, sy - y);
        if (d < Math.max(7, (p.size ?? 3) + 4) + slop && d < bd) { bd = d; best = { kind: "point", id: p.id, label: p.label ?? "" }; }
      }
      if (best) return best;
      for (const a of as) {
        for (const q of greatCircle(vec(...a.from), vec(...a.to), 24, (t) => arcLift(a) * Math.sin(Math.PI * t))) {
          if (q.clone().normalize().dot(cam) <= 1 && q.length() < 1.02) continue;
          const [sx, sy] = screen(q, b), d = Math.hypot(sx - x, sy - y);
          if (d < 7 + slop && d < bd) { bd = d; best = { kind: "arc", id: a.id, label: a.label ?? "" }; }
        }
      }
      if (best) return best;
      ray.setFromCamera(new THREE.Vector2((x / b.width) * 2 - 1, -(y / b.height) * 2 + 1), camera);
      const on = ray.ray.intersectSphere(earth, new THREE.Vector3());
      if (!on || !ars.length) return null;
      const [lon, lat] = toLonLat(on), bx = boxesRef.current;
      for (let i = ars.length - 1; i >= 0; i--) {
        const [w, so, e, n] = bx[i];
        if (lat < so || lat > n) continue;
        for (const L of [lon, lon - 360, lon + 360]) {
          if (L < w || L > e) continue;
          if (inside(ars[i].rings, L, lat)) return { kind: "area", id: ars[i].id, label: ars[i].label ?? "" };
        }
      }
      return null;
    };
    let last: Hit | null = null, down: [number, number] | null = null;
    const cv = renderer.domElement;
    cv.addEventListener("pointermove", (e) => {
      if (e.buttons) return;
      const h = hitAt(e.clientX, e.clientY);
      cv.style.cursor = h && live.current.onPick ? "pointer" : "";
      if (h?.id !== last?.id || h?.kind !== last?.kind) { last = h; live.current.onHover?.(h); }
    });
    // A lifted finger also "leaves" the canvas: keep the tapped readout on touch screens.
    cv.addEventListener("pointerleave", (e) => { if (e.pointerType !== "mouse") return; last = null; live.current.onHover?.(null); });
    cv.addEventListener("pointerdown", (e) => { controls.autoRotate = false; fly = null; down = [e.clientX, e.clientY]; });
    // A tap is a press that barely moves: a finger jitters more than a mouse, so touch allows 14 px instead of 5.
    cv.addEventListener("pointerup", (e) => {
      const touch = e.pointerType !== "mouse";
      if (down && Math.hypot(e.clientX - down[0], e.clientY - down[1]) < (touch ? 14 : 5)) {
        const h = hitAt(e.clientX, e.clientY, touch ? 10 : 0);
        if (h) { live.current.onHover?.(h); live.current.onPick?.(h); }
      }
      down = null;
    });
    cv.addEventListener("wheel", () => { controls.autoRotate = false; }, { passive: true });

    s.current = {
      el, renderer, camera, controls, dots, cols, arcs: arcsG, lines, images, sel, earthTex, earthCanvas, labelBox, labels: labelList, arcMats, flyTo,
      dispose: () => { running = false; cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); controls.dispose(); renderer.dispose(); el.replaceChildren(); },
    };
    setSize();
    loop();
    return () => { s.current?.dispose(); s.current = null; };
  }, []);

  // Points and columns.
  useEffect(() => {
    const sc = s.current;
    if (!sc) return;
    const color = resolver(sc.el), n = points.length;
    const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), size = new Float32Array(n), alpha = new Float32Array(n), ring = new Float32Array(n);
    const columns = points.filter((p) => p.height != null && p.height > 0);
    points.forEach((p, i) => {
      const v = vec(p.lon, p.lat, 1.002 + (p.height ?? 0) * 0.3);
      pos.set([v.x, v.y, v.z], i * 3);
      const c = color(p.color);
      col.set([c.r, c.g, c.b], i * 3);
      size[i] = (p.size ?? 3) * (p.height ? 0.55 : 1); alpha[i] = p.dim ? 0.16 : 0.95; ring[i] = p.ring ? 1 : 0;
    });
    sc.dots.geometry.dispose();
    sc.dots.geometry = new THREE.BufferGeometry().setAttribute("position", new THREE.BufferAttribute(pos, 3)).setAttribute("color", new THREE.BufferAttribute(col, 3))
      .setAttribute("psize", new THREE.BufferAttribute(size, 1)).setAttribute("alpha", new THREE.BufferAttribute(alpha, 1)).setAttribute("ring", new THREE.BufferAttribute(ring, 1));
    sc.cols.children.forEach((m) => { (m as THREE.InstancedMesh).geometry.dispose(); (m as THREE.InstancedMesh).dispose(); });
    sc.cols.clear();
    if (columns.length) {
      const geo = new THREE.CylinderGeometry(1, 1, 1, 12, 1).translate(0, 0.5, 0);
      const mesh = new THREE.InstancedMesh(geo, new THREE.MeshLambertMaterial({ transparent: true, opacity: 0.9 }), columns.length);
      const m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), dark = new THREE.Color("#0f2546");
      columns.forEach((p, i) => {
        const base = vec(p.lon, p.lat, 1), w = 0.0007 * (p.size ?? 3);
        q.setFromUnitVectors(up, base.clone().normalize());
        m.compose(base, q, new THREE.Vector3(w, p.height! * 0.3, w));
        mesh.setMatrixAt(i, m);
        const c = color(p.color).clone();
        mesh.setColorAt(i, p.dim ? c.lerp(dark, 0.75) : c);
      });
      sc.cols.add(mesh);
    }
  }, [points, theme]);

  // Selection ring.
  useEffect(() => {
    const sc = s.current;
    if (!sc) return;
    const p = selected == null ? null : points.find((q) => q.id === selected);
    sc.sel.geometry.dispose();
    const g = new THREE.BufferGeometry();
    if (p) {
      const v = vec(p.lon, p.lat, 1.003 + (p.height ?? 0) * 0.3);
      g.setAttribute("position", new THREE.BufferAttribute(new Float32Array([v.x, v.y, v.z]), 3)).setAttribute("color", new THREE.BufferAttribute(new Float32Array([1, 1, 1]), 3))
        .setAttribute("psize", new THREE.BufferAttribute(new Float32Array([(p.size ?? 3) + 7]), 1)).setAttribute("alpha", new THREE.BufferAttribute(new Float32Array([1]), 1))
        .setAttribute("ring", new THREE.BufferAttribute(new Float32Array([1]), 1));
    }
    sc.sel.geometry = g;
  }, [points, selected]);

  // Arcs.
  useEffect(() => {
    const sc = s.current;
    if (!sc) return;
    const color = resolver(sc.el);
    sc.arcs.children.forEach((m) => { (m as THREE.Mesh).geometry.dispose(); ((m as THREE.Mesh).material as THREE.Material).dispose(); });
    sc.arcs.clear(); sc.arcMats.length = 0;
    for (const a of arcs) {
      const curve = new THREE.CatmullRomCurve3(greatCircle(vec(...a.from), vec(...a.to), 48, (t) => arcLift(a) * Math.sin(Math.PI * t)));
      const mat = new THREE.ShaderMaterial({
        uniforms: { color: { value: color(a.color) }, alpha: { value: a.dim ? 0.12 : 0.9 }, time: { value: 0 } },
        vertexShader: ARC_VS, fragmentShader: ARC_FS, transparent: true, depthWrite: false,
      });
      sc.arcMats.push(mat);
      sc.arcs.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 64, 0.0015 + 0.0065 * (a.width ?? 0.5), 6), mat));
    }
  }, [arcs, theme]);

  // Lines.
  useEffect(() => {
    const sc = s.current;
    if (!sc) return;
    const color = resolver(sc.el);
    sc.lines.children.forEach((m) => { (m as THREE.Line).geometry.dispose(); ((m as THREE.Line).material as THREE.Material).dispose(); });
    sc.lines.clear();
    for (const l of lines) {
      if (l.coords.length < 2) continue;
      const g = new THREE.BufferGeometry().setFromPoints(linePoints(l.coords, !!l.closed, 1.0025));
      const mat = l.dashed
        ? new THREE.LineDashedMaterial({ color: color(l.color), dashSize: 0.008, gapSize: 0.006, transparent: true, opacity: l.opacity ?? 0.9 })
        : new THREE.LineBasicMaterial({ color: color(l.color), transparent: true, opacity: l.opacity ?? 0.9 });
      const line = new THREE.Line(g, mat);
      if (l.dashed) line.computeLineDistances();
      sc.lines.add(line);
    }
  }, [lines, theme]);

  // Areas and reprojected images are painted on the Earth texture; plate carrée images become sphere patches.
  useEffect(() => {
    const sc = s.current;
    if (!sc) return;
    let stale = false;
    const ctx = sc.earthCanvas.getContext("2d")!;
    const paint = async () => {
      ctx.globalAlpha = 1;
      ctx.drawImage(baseTexture(), 0, 0);
      for (const img of images.filter((i) => i.reproject)) {
        try { await paintReprojected(ctx, img); } catch { /* the map still works without the raster */ }
        if (stale) return;
      }
      const cs = getComputedStyle(sc.el);
      for (const a of areas) {
        const m = a.color.match(/^var\((--[\w-]+)/);
        ctx.fillStyle = m ? cs.getPropertyValue(m[1]).trim() || "#8390a5" : a.color;
        ctx.globalAlpha = a.opacity ?? 0.92;
        fillRings(ctx, a.rings);
      }
      ctx.globalAlpha = 1;
      sc.earthTex.needsUpdate = true;
    };
    paint();
    sc.images.children.forEach((m) => { const mesh = m as THREE.Mesh; mesh.geometry.dispose(); const mat = mesh.material as THREE.MeshBasicMaterial; mat.map?.dispose(); mat.dispose(); });
    sc.images.clear();
    for (const img of images.filter((i) => !i.reproject)) {
      const [w, so, e, n] = img.bbox;
      const geo = new THREE.SphereGeometry(1.0012, Math.max(8, Math.ceil(e - w) * 2), Math.max(8, Math.ceil(n - so) * 2),
        ((w + 180) / 360) * Math.PI * 2, ((e - w) / 360) * Math.PI * 2, ((90 - n) / 180) * Math.PI, ((n - so) / 180) * Math.PI);
      const tex = new THREE.TextureLoader().load(img.src);
      tex.colorSpace = THREE.SRGBColorSpace;
      sc.images.add(new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: img.opacity ?? 1, depthWrite: false })));
    }
    return () => { stale = true; };
  }, [areas, images, theme]);

  // Labels.
  useEffect(() => {
    const sc = s.current;
    if (!sc) return;
    sc.labelBox.replaceChildren();
    sc.labels.length = 0;
    for (const l of labels) {
      const el = document.createElement("span");
      el.className = "globe3d__label";
      el.textContent = l.text;
      sc.labelBox.append(el);
      sc.labels.push({ el, pos: vec(l.lon, l.lat, 1.004) });
    }
  }, [labels]);

  // View.
  const viewKey = `${view.lon.toFixed(2)},${view.lat.toFixed(2)},${view.dist.toFixed(2)}`;
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    const sc = s.current;
    if (!sc) return;
    sc.controls.autoRotate = false;
    sc.flyTo(view);
  }, [viewKey]);

  useEffect(() => { s.current?.renderer.domElement.setAttribute("aria-label", ariaLabel); }, [ariaLabel]);

  return <div ref={box} className={`globe3d ${className}`} />;
}

const arcLift = (a: GArc) => 0.03 + 0.28 * (vec(...a.from).angleTo(vec(...a.to)) / Math.PI);

/** Even-odd point-in-polygon over all rings of an area (lon/lat, unwrapped). */
function inside(rings: LonLat[][], lon: number, lat: number): boolean {
  let c = false;
  for (const ring of rings) {
    const r = unwrap(ring);
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
      const [xi, yi] = r[i], [xj, yj] = r[j];
      if ((yi > lat) !== (yj > lat) && lon < ((xj - xi) * (lat - yi)) / (yj - yi) + xi) c = !c;
    }
  }
  return c;
}
