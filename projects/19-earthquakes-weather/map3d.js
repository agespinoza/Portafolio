// 3D relief map: real terrain (Terrarium elevation tiles) draped with Esri World Imagery, and each
// earthquake drawn as a sphere at its USGS depth below the surface. Units in the scene are kilometres;
// one vertical scale stretches relief and depth together.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const TILE = 256;
const GRID = 5;                       // tiles per side
const SEGMENTS = 160;                 // terrain mesh resolution per side
const EARTH_KM = 40075.016;
const BASEMAP = (z, x, y) => `https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/${z}/${y}/${x}`;
const ELEVATION = (z, x, y) => `https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`;

const worldX = (lon, z) => (lon + 180) / 360 * 2 ** z * TILE;
const worldY = (lat, z) => {
    const r = lat * Math.PI / 180;
    return (1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2 * 2 ** z * TILE;
};

export const magColor = m => m >= 6 ? '#ff3b30' : m >= 5 ? '#ff6a3d' : m >= 4 ? '#ff8f3f' : m >= 3 ? '#f4c04e' : m >= 2 ? '#9fd38a' : '#7d8ea8';

function loadImage(url) {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error(url));
        img.src = url;
    });
}

/** Builds the scene inside `container`. Throws if WebGL is unavailable. */
export function createMap(container, { onHover = () => {}, onInteract = () => {}, onStatus = () => {} } = {}) {
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x0a1220);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.prepend(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x0a1220, 900, 2600);
    const camera = new THREE.PerspectiveCamera(38, 1, 0.5, 8000);
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI * 0.62;   // allows a look from slightly below the surface
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    controls.autoRotate = !reduced;
    controls.autoRotateSpeed = 0.5;
    controls.addEventListener('start', () => { if (controls.autoRotate) { controls.autoRotate = false; onInteract(); } });

    scene.add(new THREE.AmbientLight(0xffffff, 1.1));
    const sun = new THREE.DirectionalLight(0xffffff, 1.6);
    sun.position.set(-400, 600, 300);
    scene.add(sun);

    const terrainGroup = new THREE.Group();
    const quakeGroup = new THREE.Group();
    scene.add(terrainGroup, quakeGroup);

    const state = { exag: 4, key: '', span: 600, heights: null, mesh: null, quakes: [], spheres: [], token: 0, frame: null };
    const sphereGeometry = new THREE.SphereGeometry(1, 20, 14);

    function resize() {
        const w = container.clientWidth, h = container.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(container);
    resize();

    function clear(group) {
        for (const child of [...group.children]) {
            group.remove(child);
            if (child.geometry !== sphereGeometry) child.geometry?.dispose?.();
            const m = child.material;
            if (m) { m.map?.dispose?.(); m.dispose?.(); }
        }
    }

    /** Pixel frame of the current terrain: which tiles, and km per pixel. */
    function frameFor(center, radius) {
        const cos = Math.cos(center.lat * Math.PI / 180);
        const span = radius * 2 * 1.3;
        const z = Math.max(3, Math.min(11, Math.floor(Math.log2(EARTH_KM * cos * GRID / span))));
        const cx = worldX(center.lon, z), cy = worldY(center.lat, z);
        const tx0 = Math.floor(cx / TILE - GRID / 2), ty0 = Math.floor(cy / TILE - GRID / 2);
        const kmPerPx = EARTH_KM * cos / (TILE * 2 ** z);
        return { z, cx, cy, tx0, ty0, kmPerPx, size: GRID * TILE * kmPerPx };
    }
    // Scene position (km) of a lat/lon in the current frame.
    const toScene = (lat, lon) => {
        const f = state.frame;
        return [(worldX(lon, f.z) - f.cx) * f.kmPerPx, (worldY(lat, f.z) - f.cy) * f.kmPerPx];
    };

    async function buildTerrain(center, radius) {
        const token = ++state.token;
        const f = frameFor(center, radius);
        state.frame = f;
        state.span = radius * 2;
        onStatus('loading');
        const n = 2 ** f.z;
        const tiles = [];
        for (let j = 0; j < GRID; j++) for (let i = 0; i < GRID; i++) {
            const x = ((f.tx0 + i) % n + n) % n, y = f.ty0 + j;
            tiles.push({ i, j, x, y, ok: y >= 0 && y < n });
        }
        const load = (url, t) => t.ok ? loadImage(url(f.z, t.x, t.y)).catch(() => null) : Promise.resolve(null);
        const [maps, elevs] = await Promise.all([
            Promise.all(tiles.map(t => load(BASEMAP, t))),
            Promise.all(tiles.map(t => load(ELEVATION, t))),
        ]);
        if (token !== state.token) return false;

        const mapCanvas = document.createElement('canvas');
        mapCanvas.width = mapCanvas.height = GRID * TILE * 2;
        const mc = mapCanvas.getContext('2d');
        mc.fillStyle = '#16243b';
        mc.fillRect(0, 0, mapCanvas.width, mapCanvas.height);
        mc.filter = 'brightness(0.8) saturate(0.85)';   // calmer imagery on the night theme
        const elevCanvas = document.createElement('canvas');
        elevCanvas.width = elevCanvas.height = GRID * TILE;
        const ec = elevCanvas.getContext('2d', { willReadFrequently: true });
        let mapsOk = 0, elevOk = 0;
        tiles.forEach((t, k) => {
            if (maps[k]) { mc.drawImage(maps[k], t.i * TILE * 2, t.j * TILE * 2, TILE * 2, TILE * 2); mapsOk++; }
            if (elevs[k]) { ec.drawImage(elevs[k], t.i * TILE, t.j * TILE, TILE, TILE); elevOk++; }
        });
        let pixels = null;
        try { if (elevOk) pixels = ec.getImageData(0, 0, elevCanvas.width, elevCanvas.height).data; } catch { pixels = null; }

        // Plane in km, centred on the city.
        const size = f.size;
        const geometry = new THREE.PlaneGeometry(size, size, SEGMENTS, SEGMENTS);
        geometry.rotateX(-Math.PI / 2);
        const offX = (f.tx0 * TILE - f.cx) * f.kmPerPx + size / 2;
        const offZ = (f.ty0 * TILE - f.cy) * f.kmPerPx + size / 2;
        geometry.translate(offX, 0, offZ);
        const pos = geometry.attributes.position;
        const heights = new Float32Array(pos.count);
        const W = GRID * TILE;
        for (let v = 0; v < pos.count; v++) {
            const col = v % (SEGMENTS + 1), row = Math.floor(v / (SEGMENTS + 1));
            if (!pixels) continue;
            const px = Math.min(W - 1, Math.round(col / SEGMENTS * (W - 1)));
            const py = Math.min(W - 1, Math.round(row / SEGMENTS * (W - 1)));
            const o = (py * W + px) * 4;
            const metres = pixels[o] * 256 + pixels[o + 1] + pixels[o + 2] / 256 - 32768;
            heights[v] = pixels[o + 3] ? metres / 1000 : 0;
        }
        state.heights = heights;

        const texture = new THREE.CanvasTexture(mapCanvas);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = renderer.capabilities.getMaxAnisotropy();
        const material = new THREE.MeshStandardMaterial({
            map: texture, roughness: 1, metalness: 0, side: THREE.DoubleSide, transparent: true, opacity: 0.74, depthWrite: false,
        });
        clear(terrainGroup);
        state.mesh = new THREE.Mesh(geometry, material);
        terrainGroup.add(state.mesh);

        // Radius ring and city pin.
        const ring = new THREE.BufferGeometry().setFromPoints(
            Array.from({ length: 129 }, (_, k) => { const a = k / 128 * Math.PI * 2; return new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius); }));
        const ringLine = new THREE.Line(ring, new THREE.LineDashedMaterial({ color: 0x5cc2d6, dashSize: radius / 30, gapSize: radius / 45, transparent: true, opacity: 0.8 }));
        ringLine.computeLineDistances();
        ringLine.userData.ring = true;
        terrainGroup.add(ringLine);
        const pin = new THREE.Mesh(new THREE.ConeGeometry(radius / 60, radius / 12, 16), new THREE.MeshStandardMaterial({ color: 0x5cc2d6, emissive: 0x1f6f80 }));
        pin.rotation.x = Math.PI;
        pin.userData.pin = true;
        terrainGroup.add(pin);

        applyExaggeration();
        resetView();
        onStatus(mapsOk || elevOk ? (mapsOk === tiles.filter(t => t.ok).length ? 'ready' : 'partial') : 'offline');
        return true;
    }

    function surfaceAt(x, z) {
        if (!state.heights || !state.frame) return 0;
        const f = state.frame, size = f.size;
        const left = (f.tx0 * TILE - f.cx) * f.kmPerPx, top = (f.ty0 * TILE - f.cy) * f.kmPerPx;
        const col = Math.round((x - left) / size * SEGMENTS), row = Math.round((z - top) / size * SEGMENTS);
        if (col < 0 || row < 0 || col > SEGMENTS || row > SEGMENTS) return 0;
        return state.heights[row * (SEGMENTS + 1) + col];
    }

    function drawQuakes() {
        clear(quakeGroup);
        state.spheres = [];
        if (!state.frame) return;
        const unit = state.span / 140;
        const stems = [];
        for (const q of state.quakes) {
            const [x, z] = toScene(q.lat, q.lon);
            const r = unit * (0.7 + Math.max(0, q.mag) ** 1.6 * 0.45);
            const mesh = new THREE.Mesh(sphereGeometry, new THREE.MeshStandardMaterial({
                color: magColor(q.mag), emissive: magColor(q.mag), emissiveIntensity: q.recent ? 0.55 : 0.12,
            }));
            mesh.scale.setScalar(q.recent ? r : r * 0.8);
            if (!q.recent) mesh.material.color.multiplyScalar(0.55);   // older than 7 days: dimmer
            mesh.userData = { quake: q, x, z };
            quakeGroup.add(mesh);
            state.spheres.push(mesh);
            stems.push(x, 0, z, x, 0, z);
        }
        if (stems.length) {
            const g = new THREE.BufferGeometry();
            g.setAttribute('position', new THREE.Float32BufferAttribute(stems, 3));
            const lines = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ color: 0x8390a5, transparent: true, opacity: 0.35 }));
            lines.userData.stems = true;
            quakeGroup.add(lines);
        }
        applyExaggeration();
    }

    function applyExaggeration() {
        const e = state.exag;
        if (state.mesh) {
            const pos = state.mesh.geometry.attributes.position;
            for (let v = 0; v < pos.count; v++) pos.setY(v, state.heights[v] * e);
            pos.needsUpdate = true;
            state.mesh.geometry.computeVertexNormals();
        }
        for (const child of terrainGroup.children) if (child.userData.pin) child.position.set(0, surfaceAt(0, 0) * e + state.span / 24, 0);
        for (const child of terrainGroup.children) if (child.userData.ring) child.position.y = 0.2 * e;
        const stems = quakeGroup.children.find(c => c.userData.stems);
        const stemPos = stems?.geometry.attributes.position;
        state.spheres.forEach((mesh, k) => {
            const { quake, x, z } = mesh.userData;
            const y = -Math.max(0, quake.depth) * e;
            mesh.position.set(x, y, z);
            if (stemPos) { stemPos.setY(k * 2, surfaceAt(x, z) * e); stemPos.setY(k * 2 + 1, y); }
        });
        if (stemPos) stemPos.needsUpdate = true;
    }

    function resetView() {
        const s = state.span;
        const deepest = Math.max(10, ...state.quakes.map(q => q.depth || 0));
        controls.target.set(0, -deepest * state.exag * 0.35, 0);
        camera.position.set(-s * 0.15, s * 0.62, s * 0.95);
        controls.update();
    }

    // Hover: nearest sphere under the pointer.
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    renderer.domElement.addEventListener('pointermove', event => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObjects(state.spheres, false)[0];
        renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
        onHover(hit ? hit.object.userData.quake : null, event.clientX - rect.left, event.clientY - rect.top);
    });
    renderer.domElement.addEventListener('pointerleave', () => onHover(null));
    renderer.domElement.addEventListener('click', event => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointer.set((event.clientX - rect.left) / rect.width * 2 - 1, -(event.clientY - rect.top) / rect.height * 2 + 1);
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObjects(state.spheres, false)[0];
        if (hit?.object.userData.quake.url) window.open(hit.object.userData.quake.url, '_blank', 'noopener');
    });

    renderer.setAnimationLoop(() => { controls.update(); renderer.render(scene, camera); });

    return {
        /** Rebuilds the terrain when the place or radius changes; otherwise only the earthquakes. */
        async update({ center, radius, quakes }) {
            state.quakes = quakes;
            const key = `${center.lat.toFixed(4)},${center.lon.toFixed(4)},${radius}`;
            if (key !== state.key) {
                state.key = key;
                clear(quakeGroup);
                state.spheres = [];
                if (!(await buildTerrain(center, radius))) return;
            }
            drawQuakes();
        },
        setExaggeration(value) { state.exag = value; applyExaggeration(); },
        setSpin(on) { controls.autoRotate = on && !reduced; },
        reset: resetView,
    };
}
