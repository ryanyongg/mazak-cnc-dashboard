import React, { useEffect, useMemo, useState, useRef } from "react";


// =============================================================================
// UI helpers (theme driven by CSS vars; includes safe fallbacks)
// =============================================================================


const ui = {
  bg: "var(--app-bg,rgb(47, 52, 72))",
  bg2: "var(--app-bg-2, rgb(47, 52, 72))",
  card: "var(--card-bg, rgba(42, 50, 66, 0.85))",
  cardBorder: "var(--card-border, rgba(148, 163, 184, 0.18))",
  text: "var(--text, #e5e7eb)",
  muted: "var(--muted, #94a3b8)",
  heading: "var(--heading, #f8fafc)",
  accent: "var(--accent, #8b5cf6)", // purple
  accent2: "var(--accent-2, #22c55e)", // green
  warn: "var(--warn, #f59e0b)",
  danger: "var(--danger, #ef4444)",
  info: "var(--info, #38bdf8)",
  tableHead: "var(--table-head, rgba(255, 255, 255, 0.06))",
  rowHover: "var(--row-hover, rgba(255, 255, 255, 0.04))",
  divider: "var(--divider, rgba(148, 163, 184, 0.18))",
  shadow: "var(--shadow, 0 10px 30px rgba(0,0,0,0.35))"
};


function Pill({ children, tone = "neutral" }) {
  const toneStyle =
    tone === "purple"
      ? { background: "rgba(139, 92, 246, 0.18)", border: "1px solid rgba(139, 92, 246, 0.35)", color: ui.heading }
      : tone === "green"
        ? { background: "rgba(34, 197, 94, 0.16)", border: "1px solid rgba(34, 197, 94, 0.34)", color: ui.heading }
        : tone === "amber"
          ? { background: "rgba(245, 158, 11, 0.16)", border: "1px solid rgba(245, 158, 11, 0.34)", color: ui.heading }
          : tone === "red"
            ? { background: "rgba(239, 68, 68, 0.14)", border: "1px solid rgba(239, 68, 68, 0.34)", color: ui.heading }
            : { background: "rgba(148, 163, 184, 0.10)", border: "1px solid rgba(148, 163, 184, 0.22)", color: ui.heading };


  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 8,
        padding: "6px 10px",
        borderRadius: 999,
        fontSize: 12,
        lineHeight: 1,
        whiteSpace: "nowrap",
        ...toneStyle
      }}
    >
      {children}
    </span>
  );
}


function Button({ children, variant = "ghost", onClick, disabled }) {
  const base = {
    padding: "10px 14px",
    borderRadius: 12,
    border: `1px solid ${ui.cardBorder}`,
    background: "transparent",
    color: ui.heading,
    cursor: disabled ? "not-allowed" : "pointer",
    opacity: disabled ? 0.6 : 1,
    fontWeight: 600
  };


  const v =
    variant === "primary"
      ? {
          background: `linear-gradient(135deg, rgba(139,92,246,0.95), rgba(56,189,248,0.70))`,
          border: "1px solid rgba(139, 92, 246, 0.40)",
          boxShadow: "0 10px 24px rgba(139,92,246,0.18)"
        }
      : variant === "success"
        ? {
            background: `linear-gradient(135deg, rgba(34,197,94,0.95), rgba(34,197,94,0.65))`,
            border: "1px solid rgba(34, 197, 94, 0.40)",
            boxShadow: "0 10px 24px rgba(34,197,94,0.14)"
          }
        : variant === "ghost"
          ? { background: "rgba(255,255,255,0.03)" }
          : {};


  return (
    <button onClick={onClick} disabled={disabled} style={{ ...base, ...v }}>
      {children}
    </button>
  );
}


function Card({ title, right, accent = "purple", children }) {
  const accentColor = accent === "green" ? ui.accent2 : accent === "amber" ? ui.warn : ui.accent;


  return (
    <div
      style={{
        background: ui.card,
        border: `1px solid ${ui.cardBorder}`,
        borderRadius: 16,
        padding: 18,
        marginBottom: 16,
        boxShadow: ui.shadow,
        position: "relative",
        overflow: "hidden"
      }}
    >
      {/* subtle top glow */}
      <div
        aria-hidden
        style={{
          position: "absolute",
          inset: 0,
          background: `radial-gradient(700px 160px at 10% 0%, ${accentColor}22, transparent 60%)`,
          pointerEvents: "none"
        }}
      />
      <div style={{ position: "relative" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 12, alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              aria-hidden
              style={{
                width: 10,
                height: 10,
                borderRadius: 999,
                background: accentColor,
                boxShadow: `0 0 0 6px ${accentColor}22`
              }}
            />
            <h2 style={{ margin: 0, fontSize: 18, color: ui.heading, letterSpacing: 0.2 }}>{title}</h2>
          </div>
          <div style={{ color: ui.muted, fontSize: 12 }}>{right}</div>
        </div>
        <div style={{ marginTop: 14 }}>{children}</div>
      </div>
    </div>
  );
}


function ErrorBox({ text }) {
  if (!text) return null;
  return (
    <div
      style={{
        background: "rgba(239, 68, 68, 0.12)",
        border: "1px solid rgba(239, 68, 68, 0.30)",
        color: ui.heading,
        padding: 12,
        borderRadius: 12,
        marginBottom: 10,
        whiteSpace: "pre-wrap",
        overflowX: "auto",
        fontSize: 13
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span
          aria-hidden
          style={{
            width: 10,
            height: 10,
            borderRadius: 999,
            background: ui.danger,
            boxShadow: "0 0 0 6px rgba(239,68,68,0.16)"
          }}
        />
        <div style={{ fontWeight: 700 }}>Error</div>
      </div>
      <div style={{ marginTop: 8, color: ui.text }}>{text}</div>
    </div>
  );
}


function StaleIndicator({ isStale }) {
  if (!isStale) return null;
  return (
    <div
      style={{
        background: "rgba(245, 158, 11, 0.14)",
        border: "1px solid rgba(245, 158, 11, 0.34)",
        color: ui.heading,
        padding: 10,
        borderRadius: 12,
        marginBottom: 10,
        fontSize: 13
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <span
          aria-hidden
          style={{
            width: 10,
            height: 10,
            borderRadius: 999,
            background: ui.warn,
            boxShadow: "0 0 0 6px rgba(245,158,11,0.16)"
          }}
        />
        <div style={{ fontWeight: 700 }}>Showing last good data</div>
        <div style={{ color: ui.text, opacity: 0.9 }}>(backend temporarily unavailable)</div>
      </div>
    </div>
  );
}


// ----------------------------
// HTTP helpers
// ----------------------------


function cacheBust(url) {
  const sep = url.includes("?") ? "&" : "?";
  return `${url}${sep}_t=${Date.now()}`;
}


async function getJson(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);


  const t0 = performance.now();


  try {
    const res = await fetch(cacheBust(url), {
      cache: "no-store",
      signal: controller.signal,
      headers: {
        "Cache-Control": "no-store, no-cache, must-revalidate",
        Pragma: "no-cache"
      }
    });
    const text = await res.text();
    const t1 = performance.now();


    clearTimeout(timeoutId);


    try {
      return { ok: res.ok, data: JSON.parse(text), rttMs: Math.round(t1 - t0) };
    } catch (e) {
      return {
        ok: false,
        rttMs: Math.round(t1 - t0),
        data: {
          success: false,
          error: `Invalid JSON from ${url}: ${String(e)}\n\n${text.slice(0, 400)}`
        }
      };
    }
  } catch (e) {
    clearTimeout(timeoutId);
    const t1 = performance.now();


    if (e.name === "AbortError") {
      return {
        ok: false,
        rttMs: Math.round(t1 - t0),
        data: { success: false, error: `Request timeout (${timeoutMs}ms)` }
      };
    }
    return {
      ok: false,
      rttMs: Math.round(t1 - t0),
      data: { success: false, error: String(e) }
    };
  }
}


async function postJson(url, body) {
  const res = await fetch(cacheBust(url), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Cache-Control": "no-store, no-cache, must-revalidate",
      Pragma: "no-cache"
    },
    body: JSON.stringify(body ?? {})
  });
  const text = await res.text();
  try {
    return { ok: res.ok, data: JSON.parse(text) };
  } catch (e) {
    return {
      ok: false,
      data: {
        success: false,
        error: `Invalid JSON from ${url}: ${String(e)}\n\n${text.slice(0, 400)}`
      }
    };
  }
}


// ----------------------------
// formatting
// ----------------------------


const scaleAxis = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return v;
  return n / 10000;
};


const fmtAxis = (v) => {
  const n = Number(v);
  if (!Number.isFinite(n)) return String(v);
  const s = n.toFixed(4);
  return s.replace(/\.?0+$/, "");
};


function hasValidData(statusObj) {
  if (!statusObj) return false;
  const hasPos = statusObj.pos && !statusObj.pos.error && Array.isArray(statusObj.pos.data);
  const hasMpos = statusObj.mpos && !statusObj.mpos.error && Array.isArray(statusObj.mpos.data);
  const hasPro = statusObj.pro && !statusObj.pro.error && statusObj.pro.wno !== undefined;


  // consider tool_current valid too (helps stale logic behave better)
  const hasToolCurrent =
    statusObj.tool_current && !statusObj.tool_current.error && statusObj.tool_current.tno !== undefined;


  return hasPos || hasMpos || hasPro || hasToolCurrent;
}


function parseStatusAgeMs(statusObj) {
  if (statusObj?.ts) {
    const t = Date.parse(statusObj.ts);
    if (!Number.isNaN(t)) return Date.now() - t;
  }
  return null;
}


// uint16 wrapper: BNO mod 2^16
function bnoToU16(bno) {
  const n = Number(bno);
  if (!Number.isFinite(n)) return null;
  // bitwise forces 32-bit; mask gives us uint16
  return n & 0xffff;
}


// base64 download helper
function downloadBase64File({ content, filename, mime = "application/octet-stream" }) {
  if (!content || !filename) return;


  const bin = atob(content);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);


  const blob = new Blob([bytes], { type: mime });
  const url = URL.createObjectURL(blob);


  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();


  URL.revokeObjectURL(url);
}


// ----------------------------
// Tool-current display transforms
// ----------------------------


// Map MAZ_TOOLINFO.name codes -> labels (from your table)
const TOOL_NAME_MAP = {
  0: "Non-significant",
  1: "Spot",
  2: "Drill",
  3: "Reamer",
  4: "Tap M",
  5: "Tap U",
  6: "Tap PT",
  7: "Tap PF",
  8: "Tap PS",
  9: "Special tap",
  10: "Back spot facing",
  11: "Boring",
  12: "Back boring",
  13: "Chamfer",
  14: "Face mill",
  15: "End mill",
  16: "Special tool",
  17: "Chip vacuum",
  18: "Touch sensor",
  19: "Ball end mill",
  33: "Turning",
  34: "Groove",
  35: "Thread",
  36: "T-drill",
  37: "T-tap M",
  38: "T-tap U",
  39: "T-tap PT",
  40: "T-tap PF",
  41: "T-tap PS",
  42: "Special t-tap",
  43: "Special turning tool"
};


// yob: UI-only scale so 50000000 -> 50
function scaleNominalYob(yobRaw) {
  const n = Number(yobRaw);
  if (!Number.isFinite(n)) return null;
  // Based on your example 50,000,000 => 50
  return n / 1_000_000;
}


function fmtNominalYob(yobRaw) {
  const scaled = scaleNominalYob(yobRaw);
  if (scaled == null) return yobRaw ?? "-";
  // integer most of the time; keep decimals if any appear
  const isInt = Math.abs(scaled - Math.round(scaled)) < 1e-9;
  return isInt ? String(Math.round(scaled)) : String(scaled);
}


function toolNameLabel(nameCode) {
  const n = Number(nameCode);
  if (!Number.isFinite(n)) return nameCode ?? "-";
  return TOOL_NAME_MAP[n] ?? `Unknown (${n})`;
}


function DataTable({ columns, rows, emptyText }) {
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
        <thead>
          <tr style={{ background: ui.tableHead }}>
            {columns.map((c) => (
              <th
                key={c.key}
                style={{
                  textAlign: "left",
                  padding: 12,
                  borderBottom: `1px solid ${ui.divider}`,
                  color: ui.heading,
                  fontSize: 12,
                  letterSpacing: 0.3,
                  textTransform: "uppercase"
                }}
              >
                {c.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} style={{ padding: 12, color: ui.muted }}>
                {emptyText || "No rows."}
              </td>
            </tr>
          ) : (
            rows.map((r, idx) => (
              <tr
                key={r._key ?? idx}
                style={{
                  background: idx % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent"
                }}
                onMouseEnter={(e) => (e.currentTarget.style.background = ui.rowHover)}
                onMouseLeave={(e) =>
                  (e.currentTarget.style.background = idx % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent")
                }
              >
                {columns.map((c) => (
                  <td
                    key={c.key}
                    style={{
                      padding: 12,
                      borderBottom: `1px solid ${ui.divider}`,
                      color: ui.text,
                      fontFamily: c.mono ? "ui-monospace, SFMono-Regular, Menlo, monospace" : "inherit",
                      fontSize: 13
                    }}
                  >
                    {r[c.key]}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}


function StatGrid({ items }) {
  return (
    <div className="statGrid" style={{ display: "grid", gridTemplateColumns: "repeat(3, minmax(0, 1fr))", gap: 12 }}>
      {items.map((it) => (
        <div
          key={it.label}
          style={{
            border: `1px solid ${ui.cardBorder}`,
            background: "rgba(255,255,255,0.03)",
            borderRadius: 14,
            padding: 14,
            minHeight: 78
          }}
        >
          <div style={{ color: ui.muted, fontSize: 12 }}>{it.label}</div>
          <div style={{ marginTop: 6, color: ui.heading, fontSize: it.big ? 26 : 18, fontWeight: 800 }}>
            <span style={{ fontFamily: it.mono ? "ui-monospace, SFMono-Regular, Menlo, monospace" : "inherit" }}>
              {it.value}
            </span>
          </div>
          {it.sub ? <div style={{ marginTop: 6, color: ui.muted, fontSize: 12 }}>{it.sub}</div> : null}
        </div>
      ))}
    </div>
  );
}


export default function App() {
  const [status, setStatus] = useState(null);
  const [statusErr, setStatusErr] = useState("");
  const [statusStale, setStatusStale] = useState(false);
  const lastGoodStatus = useRef(null);


  const [programContext, setProgramContext] = useState(null);


  const [statusRttMs, setStatusRttMs] = useState(null);
  const [statusAgeMs, setStatusAgeMs] = useState(null);
  const statusLoopTimer = useRef(null);
  const statusLoopActive = useRef(true);


  const [tools, setTools] = useState([]);
  const [toolsErr, setToolsErr] = useState("");
  const [toolsMtime, setToolsMtime] = useState(null);
  const toolsPolling = useRef(false);
  const toolsTimeoutRef = useRef(null);


  const [pollMs, setPollMs] = useState(60000);
  const [search, setSearch] = useState("");


  const [baseline, setBaseline] = useState(null);
  const [lastToolsRefresh, setLastToolsRefresh] = useState(null);


  const [diffs, setDiffs] = useState([]);
  const [diffErr, setDiffErr] = useState("");
  const [approved, setApproved] = useState({});
  const [applyMsg, setApplyMsg] = useState("");


  // ----------------------------
  // STATUS: live (1Hz) loop using chained setTimeout
  // ----------------------------
  useEffect(() => {
    statusLoopActive.current = true;


    const tick = async () => {
      if (!statusLoopActive.current) return;


      if (document.hidden) {
        statusLoopTimer.current = setTimeout(tick, 1500);
        return;
      }


      const r = await getJson("/api/status", 5000);
      setStatusRttMs(r.rttMs ?? null);


      if (!statusLoopActive.current) return;


      if (r.data?.success && r.data.status) {
        const newStatus = r.data.status;
        const age = parseStatusAgeMs(newStatus);
        setStatusAgeMs(age);


        // program_context: comes from backend if present
        setProgramContext(r.data.program_context ?? null);


        if (hasValidData(newStatus)) {
          setStatus(newStatus);
          lastGoodStatus.current = newStatus;
          setStatusErr("");
          setStatusStale(false);
        } else {
          if (lastGoodStatus.current) {
            setStatus(lastGoodStatus.current);
            setStatusStale(true);
            setStatusErr("Backend returned incomplete data (showing last good values)");
          } else {
            setStatus(newStatus);
            setStatusErr("Backend returned incomplete data (no previous data)");
          }
        }
      } else {
        const errMsg = r.data?.error || "Request failed";
        if (lastGoodStatus.current) {
          setStatus(lastGoodStatus.current);
          setStatusStale(true);
          setStatusErr(errMsg + " (showing last good values)");
        } else {
          setStatusErr(errMsg);
        }
      }


      statusLoopTimer.current = setTimeout(tick, 1000);
    };


    tick();


    const onVis = () => {
      if (!document.hidden) {
        if (statusLoopTimer.current) clearTimeout(statusLoopTimer.current);
        statusLoopTimer.current = setTimeout(tick, 0);
      }
    };
    document.addEventListener("visibilitychange", onVis);


    return () => {
      statusLoopActive.current = false;
      document.removeEventListener("visibilitychange", onVis);
      if (statusLoopTimer.current) clearTimeout(statusLoopTimer.current);
    };
  }, []);


  // ----------------------------
  // TOOLS polling (user-selected interval)
  // ----------------------------
  useEffect(() => {
    let stop = false;
    let intervalId = null;


    const tick = async () => {
      if (toolsPolling.current) return;


      toolsPolling.current = true;


      if (toolsTimeoutRef.current) clearTimeout(toolsTimeoutRef.current);
      toolsTimeoutRef.current = setTimeout(() => {
        toolsPolling.current = false;
      }, 15000);


      try {
        const r = await getJson("/api/tools", 10000);
        if (stop) return;


        if (r.data?.success) {
          const newTools = r.data.tools || [];
          setTools(newTools);
          setToolsMtime(r.data.file_mtime || null);
          setToolsErr("");


          const now = new Date();
          setLastToolsRefresh(now.toLocaleTimeString());


          if (!baseline) {
            setBaseline({
              at: now.toLocaleTimeString(),
              map: Object.fromEntries(newTools.map((t) => [t.tool_id, t.length]))
            });
          }
        } else {
          const errMsg = r.data?.error || "Request failed";
          setToolsErr(errMsg);
        }
      } catch (err) {
        if (stop) return;
        setToolsErr(`Exception: ${String(err)}`);
      } finally {
        if (toolsTimeoutRef.current) clearTimeout(toolsTimeoutRef.current);
        toolsPolling.current = false;
      }
    };


    tick();
    intervalId = setInterval(tick, pollMs);


    return () => {
      stop = true;
      if (intervalId) clearInterval(intervalId);
      if (toolsTimeoutRef.current) clearTimeout(toolsTimeoutRef.current);
      toolsPolling.current = false;
    };
  }, [pollMs, baseline]);


  const filteredTools = useMemo(() => {
    const q = search.trim();
    if (!q) return tools;
    const n = Number(q);
    if (!Number.isFinite(n)) return tools;
    return tools.filter((t) => t.tool_id === n);
  }, [tools, search]);


  const changesVsBaseline = useMemo(() => {
    if (!baseline?.map) return 0;
    let c = 0;
    for (const t of tools) {
      const b = baseline.map[t.tool_id];
      if (b !== undefined && String(b) !== String(t.length)) c++;
    }
    return c;
  }, [tools, baseline]);


  async function refreshDiffs() {
    setDiffErr("");
    const r = await getJson("/api/diffs", 8000);
    if (r.data?.success) {
      const list = r.data.changes || [];
      setDiffs(list);
      const next = { ...approved };
      for (const d of list) {
        if (next[d.tool_id] === undefined) next[d.tool_id] = true;
      }
      setApproved(next);
    } else {
      setDiffErr(r.data?.error || "Diff request failed");
    }
  }


  async function applyApprovedAndDownload() {
    setApplyMsg("");
    const tool_ids = diffs.filter((d) => approved[d.tool_id]).map((d) => d.tool_id);
    if (tool_ids.length === 0) {
      setApplyMsg("No tools selected to apply.");
      return;
    }


    const r = await postJson("/api/apply_selected", { tool_ids });
    if (!r.data?.success) {
      setApplyMsg(r.data?.error || "Apply failed");
      return;
    }


    const toolsSynced = r.data.tools_synced ?? 0;
    const tlsFile = r.data.tls_file || r.data.output_file || "SF_UPDATED.tls";


    if (r.data.download?.success && r.data.download.content) {
      const filename = r.data.download.filename || tlsFile;
      downloadBase64File({
        content: r.data.download.content,
        filename,
        mime: "application/octet-stream"
      });
      setApplyMsg(`Applied ${toolsSynced} tools. Downloaded updated TLS (${filename}).`);
    } else {
      setApplyMsg(`Applied ${toolsSynced} tools. TLS updated on server (${tlsFile}).`);
    }


    await refreshDiffs();
  }


  const pro = status?.pro || null;
  const pos = status?.pos || null;
  const mpos = status?.mpos || null;
  const ret = status?.ret || null;
  const ts = status?.ts || "";


  // tool_current from status.json
  const toolCurrent = status?.tool_current || null;


  const statusMetaRight = (() => {
    const parts = [];
    parts.push(ts ? `Updated: ${ts}` : "Waiting...");
    if (statusRttMs != null) parts.push(`RTT: ${statusRttMs}ms`);
    if (statusAgeMs != null) parts.push(`Age: ${Math.round(statusAgeMs / 1000)}s`);
    return parts.join(" | ");
  })();


  const ctx = programContext;


  // BNO display (uint16 wrap)
  const rawBno = pro?.bno;
  const rawBnoNum = Number(rawBno);
  const bnoU16 = bnoToU16(rawBno);
  const showU16 = Number.isFinite(rawBnoNum) && bnoU16 != null && rawBnoNum !== bnoU16;


  // Derived tool_current fields for UI
  const toolCurrentNameLabel = toolCurrent && !toolCurrent.error ? toolNameLabel(toolCurrent.name) : "-";
  const toolCurrentYobScaled = toolCurrent && !toolCurrent.error ? fmtNominalYob(toolCurrent.yob) : "-";


  // ----------------------------
  // CCTV (go2rtc embed)
  // ----------------------------
  const CCTV_EMBED_URL = import.meta.env.VITE_CCTV_URL || "http://127.0.0.1:1984/stream.html?src=mazak_cctv";
  const cctvRight = "go2rtc (WebRTC)";
  const cctvConfigured = true;


  return (
    <div
      className="appShell"
      style={{
        minHeight: "100vh",
        width: "100%",
        overflowX: "hidden", // critical
        background: `linear-gradient(180deg, ${ui.bg} 0%, ${ui.bg2} 100%)`
      }}
    >
      <style>{`
  /* ===== Global overflow safety (since App.css isn't applying) ===== */
  *, *::before, *::after { box-sizing: border-box; }


  html, body {
    margin: 0;
    width: 100%;
    overflow-x: hidden;
    background: #0F172A;
  }


  #root { width: 100%; overflow-x: hidden; }


  /* ===== Mobile rules ===== */
  @media (max-width: 768px) {
    .appContainer {
      padding: 18px 14px 50px !important;
      width: 100% !important;
      max-width: 100% !important;
    }


    .brandTitle {
      font-size: 28px !important;
      line-height: 1.12;
      letter-spacing: -0.4px !important;
    }


    /* Key fix: width 100% + padding must be border-box to avoid overflow */
    .controls {
      width: 100% !important;
      max-width: 100% !important;
      padding: 12px !important;
      box-sizing: border-box !important;
    }


    .controlBlock { width: 100% !important; }


    .input, .select {
      width: 100% !important;
      min-width: 0 !important;
      box-sizing: border-box !important;
    }


    .statGrid { grid-template-columns: 1fr !important; }
    .twoColGrid { grid-template-columns: 1fr !important; }
  }
`}</style>




      <div
        className="appContainer"
        style={{
          maxWidth: 1180,
          width: "100%",
          boxSizing: "border-box",
          margin: "0 auto",
          padding: 28,
          paddingBottom: 64
        }}
      >
        {/* Header */}
        <div
          className="topBar"
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 18,
            flexWrap: "wrap",
            marginBottom: 18
          }}
        >
          <div>
            <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
              <h1 className="brandTitle" style={{ margin: 0, fontSize: 44, letterSpacing: -0.8, color: ui.heading }}>
                Mazak Monitor
              </h1>
              <Pill tone={statusStale ? "amber" : "green"}>{statusStale ? "Stale" : "Live"}</Pill>
              <Pill tone="purple">status.json (1s)</Pill>
              <Pill tone="neutral">output.txt (poll)</Pill>
              <Pill tone="neutral">TLS approval</Pill>
            </div>
            <div className="brandSub" style={{ color: ui.muted, marginTop: 10, fontSize: 13 }}></div>
          </div>


          <div
            className="controls"
            style={{
              display: "flex",
              gap: 12,
              alignItems: "flex-end",
              flexWrap: "wrap",
              padding: 14,
              borderRadius: 16,
              border: `1px solid ${ui.cardBorder}`,
              background: "rgba(255,255,255,0.03)"
            }}
          >
            {/* <div className="controlBlock">
              <div style={{ fontSize: 12, color: ui.muted, marginBottom: 6 }}>Tools poll (ms)</div>
              <select
                className="select"
                value={pollMs}
                onChange={(e) => setPollMs(Number(e.target.value))}
                style={{
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: `1px solid ${ui.cardBorder}`,
                  background: "rgba(0,0,0,0.20)",
                  color: ui.heading,
                  outline: "none"
                }}
              >
                <option value={1000}>1000</option>
                <option value={5000}>5000</option>
                <option value={15000}>15000</option>
                <option value={60000}>60000</option>
              </select>
            </div> */}


            {/* <div className="controlBlock">
              <div style={{ fontSize: 12, color: ui.muted, marginBottom: 6 }}>Search tool ID</div>
              <input
                className="input"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="e.g. 12"
                style={{
                  padding: "10px 12px",
                  borderRadius: 12,
                  border: `1px solid ${ui.cardBorder}`,
                  background: "rgba(0,0,0,0.20)",
                  color: ui.heading,
                  outline: "none",
                  minWidth: 160
                }}
              />
            </div> */}
          </div>
        </div>


        {/* PRO */}
        <Card title="Program (PRO)" right={statusMetaRight} accent="purple">
          <StaleIndicator isStale={statusStale} />
          <ErrorBox text={statusErr} />


          {!pro ? (
            <div style={{ color: ui.muted }}>Waiting for status...</div>
          ) : pro.error ? (
            <div style={{ color: ui.danger, fontWeight: 700 }}>Error: {pro.error}</div>
          ) : (
            <>
              <StatGrid
                items={[
                  { label: "WNO", value: pro.wno ?? "-", big: false, mono: true },
                  { label: "TYPE", value: pro.type ?? "-", big: false, mono: true },
                  {
                    label: "BNO (uint16)",
                    value: bnoU16 != null ? String(bnoU16) : String(pro.bno ?? "-"),
                    big: false,
                    mono: true,
                    sub: showU16 ? `raw: ${String(pro.bno)}` : null
                  }
                ]}
              />
              <div style={{ marginTop: 12 }}>
                <div style={{ color: ui.muted, fontSize: 12, marginBottom: 6 }}>COMMENT</div>
                <div style={{ color: ui.text, whiteSpace: "pre-wrap", fontSize: 14 }}>{pro.comment ?? "-"}</div>
              </div>
              <div style={{ marginTop: 10, color: ui.muted, fontSize: 12 }}>ret.pro = {ret?.pro ?? "?"}</div>
            </>
          )}
        </Card>


        {/* Tool in use */}
        <Card title="Tool In Use (Spindle Current Tool)" right={`ret.tool_current=${ret?.tool_current ?? "?"}`} accent="green">
          <StaleIndicator isStale={statusStale} />


          {!toolCurrent ? (
            <div style={{ color: ui.muted }}>Waiting for tool_current...</div>
          ) : toolCurrent.error ? (
            <div style={{ color: ui.danger, fontWeight: 700 }}>Error: {toolCurrent.error}</div>
          ) : (
            <>
              <StatGrid
                items={[
                  { label: "Tool No (tno)", value: toolCurrent.tno ?? "-", big: true, mono: true },
                  { label: "Tool Type (name)", value: toolCurrentNameLabel, big: false, mono: false },
                  { label: "Nominal Size / Diameter (yob)", value: toolCurrentYobScaled, big: false, mono: true }
                ]}
              />


              <div style={{ marginTop: 14 }}>
                <DataTable
                  columns={[
                    { key: "field", label: "Field", mono: true },
                    { key: "value", label: "Value", mono: true }
                  ]}
                  rows={[
                    { _key: "tno", field: "tno", value: toolCurrent.tno ?? "-" },
                    { _key: "name", field: "name", value: toolCurrentNameLabel ?? "-" },
                    { _key: "yob", field: "yob", value: toolCurrentYobScaled ?? "-" }
                  ]}
                  emptyText="No tool_current fields."
                />
                <div style={{ marginTop: 10, fontSize: 12, color: ui.muted }}>
                  Note: “name” is mapped from MAZ_TOOLINFO.name code to a human-readable label. “yob” is scaled for UI.
                </div>
              </div>
            </>
          )}
        </Card>


        {/* CCTV (Live) */}
        <Card title="CCTV (Live)" right={cctvRight} accent="purple">
          {cctvConfigured ? (
            <div
              style={{
                width: "100%",
                aspectRatio: "16 / 9",
                borderRadius: 14,
                overflow: "hidden",
                border: `1px solid ${ui.cardBorder}`,
                background: "rgba(0,0,0,0.25)"
              }}
            >
              <iframe
                title="Mazak CCTV Live View"
                src={CCTV_EMBED_URL}
                allow="autoplay; fullscreen; picture-in-picture"
                referrerPolicy="no-referrer"
                style={{
                  width: "100%",
                  height: "100%",
                  border: "none",
                  display: "block"
                }}
              />
            </div>
          ) : (
            <div
              style={{
                width: "100%",
                aspectRatio: "16 / 9",
                borderRadius: 14,
                border: `1px solid ${ui.cardBorder}`,
                background: "rgba(255,255,255,0.03)",
                display: "grid",
                placeItems: "center",
                padding: 16
              }}
            >
              <div style={{ textAlign: "center", maxWidth: 640 }}>
                <div style={{ color: ui.heading, fontWeight: 800, fontSize: 16 }}>Stream not configured</div>
                <div style={{ color: ui.muted, marginTop: 8, fontSize: 13, lineHeight: 1.35 }}>
                  Point this UI embed at your go2rtc stream page (e.g.,{" "}
                  <code>http://127.0.0.1:1984/stream.html?src=mazak_cctv</code>). If the UI is opened from another
                  machine, use the go2rtc host LAN IP instead of <code>127.0.0.1</code>.
                </div>
              </div>
            </div>
          )}


          {cctvConfigured ? (
            <div style={{ marginTop: 10, fontSize: 12, color: ui.muted, overflowWrap: "anywhere" }}>
              Source: <span style={{ fontFamily: "ui-monospace, monospace", color: ui.text }}>{CCTV_EMBED_URL}</span>
            </div>
          ) : null}
        </Card>


        {/* Program context */}
        <Card
          title="Program Context (WNO file + BNO window)"
          right={
            ctx?.available
              ? `File: ${ctx.resolved_path || "-"} | BNO match: ${ctx.bno_match_mode || "-"}`
              : `Context: ${ctx ? (ctx.reason || "unavailable") : "waiting..."}`
          }
          accent="purple"
        >
          {!ctx ? (
            <div style={{ color: ui.muted }}>
              Waiting for context... (backend is currently returning <code>program_context: null</code>)
            </div>
          ) : !ctx.available ? (
            <div style={{ color: ui.muted }}>
              <div style={{ marginBottom: 10 }}>
                Context unavailable:{" "}
                <span style={{ fontFamily: "ui-monospace, monospace", color: ui.heading }}>{ctx.reason}</span>
              </div>


              <div style={{ fontSize: 12, color: ui.muted }}>
                wno={String(ctx.wno ?? "-")} bno_raw={String(ctx.bno_raw ?? ctx.bno ?? "-")} bno_u16=
                {String(ctx.bno_u16 ?? "-")}
              </div>


              {ctx.reason === "memory_program_no_file" ? (
                <div style={{ marginTop: 10, fontSize: 12, color: ui.muted }}>
                  Numeric WNO indicates a memory program; there is no file to read.
                </div>
              ) : null}


              {Array.isArray(ctx.searched_dirs) ? (
                <div style={{ marginTop: 10, fontSize: 12, color: ui.muted }}>
                  searched_dirs: {ctx.searched_dirs.join(" | ")}
                </div>
              ) : null}
            </div>
          ) : (
            <>
              <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
                <Pill tone="neutral">
                  WNO: <span style={{ fontFamily: "ui-monospace, monospace" }}>{ctx.wno}</span>
                </Pill>
                <Pill tone="neutral">
                  BNO raw:{" "}
                  <span style={{ fontFamily: "ui-monospace, monospace" }}>
                    {String(ctx.bno_raw ?? ctx.bno ?? "-")}
                  </span>
                </Pill>
                <Pill tone="neutral">
                  BNO uint16: <span style={{ fontFamily: "ui-monospace, monospace" }}>{String(ctx.bno_u16 ?? "-")}</span>
                </Pill>
                <Pill tone="neutral">
                  Resolved line:{" "}
                  <span style={{ fontFamily: "ui-monospace, monospace" }}>{String(ctx.bno_line_index ?? "-")}</span>
                </Pill>
                <Pill tone="neutral">
                  Lines: <span style={{ fontFamily: "ui-monospace, monospace" }}>{String(ctx.line_count ?? "-")}</span>
                </Pill>
              </div>


              <DataTable
                columns={[
                  { key: "line", label: "Line", mono: true },
                  { key: "text", label: "Text", mono: true }
                ]}
                rows={(ctx.window || []).map((row) => ({
                  _key: row.line_no,
                  line: row.line_no,
                  text: row.text
                }))}
                emptyText="No lines returned."
              />
            </>
          )}
        </Card>


        {/* POS */}
        <Card title="Current Position (POS)" right={`ret.pos=${ret?.pos ?? "?"}`} accent="amber">
          <StaleIndicator isStale={statusStale} />
          {!pos ? (
            <div style={{ color: ui.muted }}>Waiting for status...</div>
          ) : pos.error ? (
            <div style={{ color: ui.danger, fontWeight: 700 }}>Error: {pos.error}</div>
          ) : (
            <div className="twoColGrid" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
              <div
                style={{
                  border: `1px solid ${ui.cardBorder}`,
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: 14,
                  padding: 14
                }}
              >
                <div style={{ color: ui.muted, fontSize: 12, marginBottom: 6 }}>Axis data (scaled ÷10000)</div>
                <div style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: ui.heading }}>
                  {(pos.data || []).map((v) => fmtAxis(scaleAxis(v))).join(", ")}
                </div>
              </div>
              <div
                style={{
                  border: `1px solid ${ui.cardBorder}`,
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: 14,
                  padding: 14
                }}
              >
                <div style={{ color: ui.muted, fontSize: 12, marginBottom: 6 }}>Axis status</div>
                <div style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: ui.heading }}>
                  {(pos.status || []).join(", ")}
                </div>
              </div>
            </div>
          )}
        </Card>


        {/* MPOS */}
        <Card title="Machine Position (MPOS)" right={`ret.mpos=${ret?.mpos ?? "?"}`} accent="amber">
          <StaleIndicator isStale={statusStale} />
          {!mpos ? (
            <div style={{ color: ui.muted }}>Waiting for status...</div>
          ) : mpos.error ? (
            <div style={{ color: ui.danger, fontWeight: 700 }}>Error: {mpos.error}</div>
          ) : (
            <div className="twoColGrid" style={{ display: "grid", gridTemplateColumns: "repeat(2, minmax(0, 1fr))", gap: 12 }}>
              <div
                style={{
                  border: `1px solid ${ui.cardBorder}`,
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: 14,
                  padding: 14
                }}
              >
                <div style={{ color: ui.muted, fontSize: 12, marginBottom: 6 }}>Axis data (scaled ÷10000)</div>
                <div style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: ui.heading }}>
                  {(mpos.data || []).map((v) => fmtAxis(scaleAxis(v))).join(", ")}
                </div>
              </div>
              <div
                style={{
                  border: `1px solid ${ui.cardBorder}`,
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: 14,
                  padding: 14
                }}
              >
                <div style={{ color: ui.muted, fontSize: 12, marginBottom: 6 }}>Axis status</div>
                <div style={{ fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace", color: ui.heading }}>
                  {(mpos.status || []).join(", ")}
                </div>
              </div>
            </div>
          )}
        </Card>


        <div style={{ marginTop: 16, marginBottom: 16 }}>
          <div className="controlBlock">
            <div style={{ fontSize: 12, color: ui.muted, marginBottom: 6 }}>Search tool ID</div>
            <input
              className="input"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="e.g. 12"
              style={{
                padding: "10px 12px",
                borderRadius: 12,
                border: `1px solid ${ui.cardBorder}`,
                background: "rgba(0,0,0,0.20)",
                color: ui.heading,
                outline: "none",
                minWidth: 160
              }}
            />
          </div>
        </div>


        {/* Tools list */}
        <Card
          title="Tool List (output.txt)"
          right={`Last refresh: ${lastToolsRefresh || "-"} | Baseline: ${baseline?.at || "-"} | Changes vs baseline: ${changesVsBaseline}`}
          accent="purple"
        >
          <ErrorBox text={toolsErr} />


          <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", marginBottom: 12 }}>
            <Button
              variant="ghost"
              onClick={() => {
                const now = new Date();
                setBaseline({
                  at: now.toLocaleTimeString(),
                  map: Object.fromEntries(tools.map((t) => [t.tool_id, t.length]))
                });
              }}
            >
              Reset baseline
            </Button>
            <Pill tone="neutral">file_mtime: {toolsMtime ? String(toolsMtime) : "-"}</Pill>
          </div>


          <DataTable
            columns={[
              { key: "tool", label: "Tool", mono: true },
              { key: "length", label: "Length", mono: true },
              { key: "use_time", label: "UseTime", mono: true },
              { key: "life_time", label: "LifeTime", mono: true },
              { key: "life_number", label: "LifeNo", mono: true },
              { key: "use_number", label: "UseNo", mono: true }
            ]}
            rows={
              filteredTools.length === 0
                ? []
                : filteredTools.map((t) => ({
                    _key: t.tool_id,
                    tool: t.tool_id,
                    length: t.length,
                    use_time: t.use_time,
                    life_time: t.life_time,
                    life_number: t.life_number,
                    use_number: t.use_number
                  }))
            }
            emptyText="No tools to display."
          />
        </Card>


        {/* TLS diffs */}
        <Card
          title="Approve Tool Length Updates (TLS diffs)"
          accent="green"
          right={
            <div style={{ display: "flex", gap: 10 }}>
              <Button variant="ghost" onClick={refreshDiffs}>
                Refresh diffs
              </Button>
              <Button variant="primary" onClick={applyApprovedAndDownload}>
                Apply approved (download)
              </Button>
            </div>
          }
        >
          <ErrorBox text={diffErr} />
          {applyMsg ? <Pill tone="neutral">{applyMsg}</Pill> : null}


          {diffs.length === 0 ? (
            <div style={{ color: ui.muted, marginTop: 10 }}>No TLS diffs detected. Click "Refresh diffs".</div>
          ) : (
            <div style={{ marginTop: 12, overflowX: "auto" }}>
              <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: 0 }}>
                <thead>
                  <tr style={{ background: ui.tableHead }}>
                    <th style={{ textAlign: "left", padding: 12, borderBottom: `1px solid ${ui.divider}`, color: ui.heading, fontSize: 12, textTransform: "uppercase" }}>
                      Approve
                    </th>
                    <th style={{ textAlign: "left", padding: 12, borderBottom: `1px solid ${ui.divider}`, color: ui.heading, fontSize: 12, textTransform: "uppercase" }}>
                      Tool
                    </th>
                    <th style={{ textAlign: "left", padding: 12, borderBottom: `1px solid ${ui.divider}`, color: ui.heading, fontSize: 12, textTransform: "uppercase" }}>
                      Old Z (TLS)
                    </th>
                    <th style={{ textAlign: "left", padding: 12, borderBottom: `1px solid ${ui.divider}`, color: ui.heading, fontSize: 12, textTransform: "uppercase" }}>
                      New (output.txt)
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {diffs.map((d, idx) => (
                    <tr
                      key={d.tool_id}
                      style={{ background: idx % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent" }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = ui.rowHover)}
                      onMouseLeave={(e) =>
                        (e.currentTarget.style.background = idx % 2 === 0 ? "rgba(255,255,255,0.01)" : "transparent")
                      }
                    >
                      <td style={{ padding: 12, borderBottom: `1px solid ${ui.divider}` }}>
                        <input
                          type="checkbox"
                          checked={!!approved[d.tool_id]}
                          onChange={(e) => setApproved((prev) => ({ ...prev, [d.tool_id]: e.target.checked }))}
                          style={{ width: 18, height: 18, accentColor: ui.accent }}
                        />
                      </td>
                      <td
                        style={{
                          padding: 12,
                          borderBottom: `1px solid ${ui.divider}`,
                          color: ui.heading,
                          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
                        }}
                      >
                        {d.tool_id}
                      </td>
                      <td
                        style={{
                          padding: 12,
                          borderBottom: `1px solid ${ui.divider}`,
                          color: ui.text,
                          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
                        }}
                      >
                        {d.old}
                      </td>
                      <td
                        style={{
                          padding: 12,
                          borderBottom: `1px solid ${ui.divider}`,
                          color: ui.text,
                          fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace"
                        }}
                      >
                        {d.new}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}


