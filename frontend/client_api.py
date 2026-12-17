import os
import socket
import json
import time
from datetime import datetime
from flask import Flask, request, jsonify, make_response

# -----------------------------------------------------------------------------
# Optional CORS (do not hard-fail if missing)
# -----------------------------------------------------------------------------
try:
    from flask_cors import CORS  # type: ignore
    _HAS_CORS = True
except Exception:
    CORS = None
    _HAS_CORS = False

# -----------------------------------------------------------------------------
# Target Windows socket server (overrideable via env vars)
# -----------------------------------------------------------------------------
DEFAULT_SOCKET_SERVER_IP = "127.0.0.1"  # set MAZAK_SERVER_IP to the machine-side PC
DEFAULT_SOCKET_SERVER_PORT = 9999

SOCKET_SERVER_IP = os.environ.get("MAZAK_SERVER_IP", DEFAULT_SOCKET_SERVER_IP)
SOCKET_SERVER_PORT = int(os.environ.get("MAZAK_SERVER_PORT", str(DEFAULT_SOCKET_SERVER_PORT)))

# Local HTTP bridge
HTTP_HOST = os.environ.get("MAZAK_BRIDGE_HOST", "127.0.0.1")
HTTP_PORT = int(os.environ.get("MAZAK_BRIDGE_PORT", "5055"))

# Bridge identity
BRIDGE_PID = os.getpid()
BRIDGE_ID = f"mac-bridge-{BRIDGE_PID}-{int(time.time())}"
BRIDGE_STARTED_AT = time.time()

app = Flask(__name__)
if _HAS_CORS:
    CORS(app)

# -----------------------------------------------------------------------------
# Helpers
# -----------------------------------------------------------------------------
def log(msg: str):
    ts = datetime.now().strftime("%H:%M:%S")
    print(f"[{ts}] {msg}", flush=True)

def _no_store(resp):
    resp.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
    resp.headers["Pragma"] = "no-cache"
    resp.headers["Expires"] = "0"
    return resp

def _meta_base(endpoint: str, request_id: str, bridge_ms: int, server_identity: dict | None = None) -> dict:
    return {
        "bridge_endpoint": endpoint,
        "bridge_id": BRIDGE_ID,
        "bridge_pid": BRIDGE_PID,
        "started_at": BRIDGE_STARTED_AT,
        "uptime_s": round(time.time() - BRIDGE_STARTED_AT, 3),
        "now_ts": time.time(),
        "request_id": request_id,
        "bridge_ms": bridge_ms,
        "target_ip": SOCKET_SERVER_IP,
        "target_port": SOCKET_SERVER_PORT,
        "server_identity": server_identity or {"server_id": None, "pid": None},
    }

def _server_identity_from_payload(payload: dict) -> dict:
    meta = payload.get("meta") if isinstance(payload.get("meta"), dict) else {}
    return {"server_id": meta.get("server_id"), "pid": meta.get("pid")}

# -----------------------------------------------------------------------------
# Socket communication
# -----------------------------------------------------------------------------
def send_cmd(command: str, payload: dict | None = None, timeout: float = 5.0) -> dict:
    request_id = f"{int(time.time() * 1000)}"
    msg = {"command": command, "request_id": request_id}
    if payload:
        msg.update(payload)

    raw = (json.dumps(msg) + "\n").encode("utf-8")

    t0 = time.time()
    try:
        with socket.create_connection((SOCKET_SERVER_IP, SOCKET_SERVER_PORT), timeout=timeout) as s:
            s.settimeout(timeout)
            s.sendall(raw)

            buf = bytearray()
            while True:
                chunk = s.recv(4096)
                if not chunk:
                    break
                buf.extend(chunk)
                if b"\n" in chunk:
                    break

            line = buf.split(b"\n", 1)[0].decode("utf-8", errors="replace").strip()
            t1 = time.time()
            ms = int((t1 - t0) * 1000)

            if not line:
                return {
                    "success": False,
                    "error": "empty response from server",
                    "meta": _meta_base(f"/socket/{command}", request_id, ms),
                }

            try:
                out = json.loads(line)
            except Exception as e:
                return {
                    "success": False,
                    "error": f"bad JSON from server: {e}",
                    "raw": line[:500],
                    "meta": _meta_base(f"/socket/{command}", request_id, ms),
                }

            # Attach bridge RTT + identity
            out_meta = out.get("meta") if isinstance(out.get("meta"), dict) else {}
            out_meta["rtt_ms"] = ms
            out["meta"] = out_meta

            sid = _server_identity_from_payload(out)
            out["meta"].update(_meta_base(f"/socket/{command}", request_id, ms, sid))

            return out

    except socket.timeout:
        ms = int((time.time() - t0) * 1000)
        return {
            "success": False,
            "error": f"socket timeout after {timeout}s",
            "meta": _meta_base(f"/socket/{command}", request_id, ms),
        }
    except Exception as e:
        ms = int((time.time() - t0) * 1000)
        return {
            "success": False,
            "error": str(e),
            "meta": _meta_base(f"/socket/{command}", request_id, ms),
        }

# -----------------------------------------------------------------------------
# Endpoints
# -----------------------------------------------------------------------------
@app.get("/api/whoami")
def api_whoami():
    resp = {
        "success": True,
        "bridge_id": BRIDGE_ID,
        "bridge_pid": BRIDGE_PID,
        "target_ip": SOCKET_SERVER_IP,
        "target_port": SOCKET_SERVER_PORT,
        "cors_enabled": _HAS_CORS,
        "meta": {"bridge_id": BRIDGE_ID, "bridge_pid": BRIDGE_PID},
    }
    return _no_store(make_response(jsonify(resp), 200))

@app.get("/api/ping")
def api_ping():
    resp = send_cmd("ping", timeout=3.0)
    code = 200 if resp.get("success") else 500
    return _no_store(make_response(jsonify(resp), code))

@app.get("/api/status")
def api_status():
    resp = send_cmd("status", timeout=4.0)
    code = 200 if resp.get("success") else 500
    return _no_store(make_response(jsonify(resp), code))

@app.get("/api/debug_status")
def api_debug_status():
    resp = send_cmd("debug_status", timeout=6.0)
    code = 200 if resp.get("success") else 500
    return _no_store(make_response(jsonify(resp), code))

@app.get("/api/tools")
def api_tools():
    resp = send_cmd("tools", timeout=8.0)
    code = 200 if resp.get("success") else 500
    return _no_store(make_response(jsonify(resp), code))

@app.get("/api/diffs")
def api_diffs():
    resp = send_cmd("check", timeout=8.0)
    code = 200 if resp.get("success") else 500
    return _no_store(make_response(jsonify(resp), code))

@app.post("/api/apply")
def api_apply():
    resp = send_cmd("apply", timeout=10.0)
    code = 200 if resp.get("success") else 500
    return _no_store(make_response(jsonify(resp), code))

@app.post("/api/apply_selected")
def api_apply_selected():
    body = request.get_json(silent=True) or {}
    tool_ids = body.get("tool_ids", [])
    resp = send_cmd("apply_selected", {"tool_ids": tool_ids}, timeout=10.0)
    code = 200 if resp.get("success") else 500
    return _no_store(make_response(jsonify(resp), code))

@app.get("/api/download")
def api_download():
    resp = send_cmd("download", timeout=10.0)
    code = 200 if resp.get("success") else 500
    return _no_store(make_response(jsonify(resp), code))

@app.post("/api/shutdown")
def api_shutdown():
    # Safe stop: forward to Windows server "shutdown" command
    resp = send_cmd("shutdown", timeout=5.0)
    code = 200 if resp.get("success") else 500
    return _no_store(make_response(jsonify(resp), code))

# -----------------------------------------------------------------------------
if __name__ == "__main__":
    print("=" * 80)
    print("[CLIENT API] Starting Flask API bridge")
    print(f"[CLIENT API] Bridge ID: {BRIDGE_ID}")
    print(f"[CLIENT API] Target socket server: {SOCKET_SERVER_IP}:{SOCKET_SERVER_PORT}")
    print(f"[CLIENT API] HTTP API: http://{HTTP_HOST}:{HTTP_PORT}")
    print(f"[CLIENT API] CORS enabled: {_HAS_CORS}")
    print("=" * 80)
    print()
    app.run(host="0.0.0.0", port=HTTP_PORT, debug=False, threaded=True, use_reloader=False)
