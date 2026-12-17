const API_BASE = import.meta.env.VITE_API_BASE;

async function jget(path) {
  const r = await fetch(`${API_BASE}${path}`);
  const t = await r.text();
  try {
    return JSON.parse(t);
  } catch (e) {
    throw new Error(`Invalid JSON from ${path}: ${t.slice(0, 120)}...`);
  }
}

async function jpost(path, body) {
  const r = await fetch(`${API_BASE}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  const t = await r.text();
  try {
    return JSON.parse(t);
  } catch (e) {
    throw new Error(`Invalid JSON from ${path}: ${t.slice(0, 120)}...`);
  }
}

export const api = {
  ping: () => jget("/api/ping"),
  status: () => jget("/api/status"),
  tools: () => jget("/api/tools"),
  diffs: () => jget("/api/diffs"),
  apply: (approved_tool_ids) => jpost("/api/apply", { approved_tool_ids }),
  download: () => jget("/api/download"),
};
