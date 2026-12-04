// Route parsing for the met-cache service. First draft by the local model (Ollama, small profile) from a written spec;
// reviewed by hand: it ignored the optional trailing slash, fixed by normalising the path first. Tested in test.mjs.
export const MAX_BATCH = 25;
const ID = /^\d{1,9}$/;

export function parseRoute(url) {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (path === "/" || path === "/health") return { kind: "health" };

  if (path.startsWith("/object/")) {
    const raw = path.slice("/object/".length);
    if (!ID.test(raw) || Number(raw) < 1) return { kind: "error", status: 400, message: "invalid object id" };
    return { kind: "object", id: Number(raw) };
  }

  if (path === "/objects") {
    const param = url.searchParams.get("ids");
    if (!param) return { kind: "error", status: 400, message: "missing ids" };
    const ids = [];
    for (const raw of param.split(",")) {
      if (!ID.test(raw) || Number(raw) < 1) return { kind: "error", status: 400, message: "invalid id in ids" };
      const id = Number(raw);
      if (!ids.includes(id)) ids.push(id);
    }
    if (ids.length > MAX_BATCH) return { kind: "error", status: 400, message: `at most ${MAX_BATCH} ids` };
    return { kind: "batch", ids };
  }

  return { kind: "error", status: 404, message: "not found" };
}
