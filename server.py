from __future__ import annotations

from datetime import datetime, timezone
import sqlite3
from pathlib import Path
from flask import Flask, jsonify, request, send_from_directory

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = BASE_DIR / "data" / "iot_verifiability.db"
SCHEMA_PATH = BASE_DIR / "data" / "schema.sql"
SEED_PATH = BASE_DIR / "data" / "seed.sql"

app = Flask(__name__, static_folder=".", static_url_path="")


def init_db() -> None:
    DB_PATH.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    try:
        conn.executescript(SCHEMA_PATH.read_text())
        has_nodes = conn.execute("SELECT COUNT(*) FROM nodes").fetchone()[0]
        if has_nodes == 0 and SEED_PATH.exists():
            conn.executescript(SEED_PATH.read_text())
        conn.commit()
    finally:
        conn.close()


def get_db() -> sqlite3.Connection:
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    return conn


def now_iso() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


@app.get("/")
def root():
    return send_from_directory(BASE_DIR, "index.html")


@app.get("/api/nodes")
def api_nodes():
    search = request.args.get("search", "").strip().lower()
    conn = get_db()
    rows = conn.execute(
        """
        SELECT node_id, owner, session_id, status, admitted, rejected, last_seen
        FROM nodes
        ORDER BY node_id
        """
    ).fetchall()
    conn.close()

    items = [dict(row) for row in rows]
    if search:
        items = [
            n
            for n in items
            if search in n["node_id"].lower()
            or search in n["owner"].lower()
            or search in n["session_id"].lower()
        ]
    return jsonify(items)


@app.get("/api/logs")
def api_logs():
    search = request.args.get("search", "").strip().lower()
    admission = request.args.get("admission", "").strip().upper()
    page = max(int(request.args.get("page", 1)), 1)
    limit = max(min(int(request.args.get("limit", 20)), 100), 1)

    conn = get_db()
    rows = conn.execute(
        """
        SELECT record_id as id, node_id, admission, reason, seq, owner, created_at
        FROM verification_logs
        ORDER BY seq DESC
        """
    ).fetchall()
    conn.close()

    items = [dict(row) for row in rows]
    if admission in {"ACCEPT", "REJECT"}:
        items = [l for l in items if l["admission"] == admission]
    if search:
        items = [
            l
            for l in items
            if search in l["node_id"].lower()
            or search in l["owner"].lower()
            or search in (l["reason"] or "").lower()
            or search in l["admission"].lower()
        ]

    total = len(items)
    start = (page - 1) * limit
    paged = items[start : start + limit]
    return jsonify({"items": paged, "page": page, "limit": limit, "total": total})


@app.post("/api/enrollments")
def api_enrollments_create():
    payload = request.get_json(silent=True) or {}
    node_id = (payload.get("node_id") or "").strip()
    owner = (payload.get("owner") or "").strip()
    sensor_type = (payload.get("sensor_type") or "").strip()

    if not node_id or not owner or not sensor_type:
        return jsonify({"error": "node_id, owner, and sensor_type are required"}), 400

    receipt_id = f"rcpt-{int(datetime.now().timestamp())}"
    enrolled_at = now_iso()

    conn = get_db()
    conn.execute(
        """
        INSERT INTO enrollments (receipt_id, node_id, owner, sensor_type, enrolled_at)
        VALUES (?, ?, ?, ?, ?)
        """,
        (receipt_id, node_id, owner, sensor_type, enrolled_at),
    )

    # keep nodes table aligned for dashboard if new node arrives
    existing = conn.execute("SELECT 1 FROM nodes WHERE node_id = ?", (node_id,)).fetchone()
    if not existing:
        conn.execute(
            """
            INSERT INTO nodes (node_id, owner, session_id, status, admitted, rejected, last_seen)
            VALUES (?, ?, ?, 'ACTIVE', 0, 0, ?)
            """,
            (node_id, owner, f"sess-{int(datetime.now().timestamp())}", enrolled_at),
        )
    conn.commit()
    conn.close()

    return jsonify({"receipt_id": receipt_id, "status": "created", "enrolled_at": enrolled_at}), 201


@app.post("/api/ingest")
def api_ingest():
    payload = request.get_json(silent=True) or {}
    required = ["node_id", "session_id", "timestamp_device", "seq_num", "sensor_value"]
    missing = [key for key in required if key not in payload]
    if missing:
        return jsonify({"error": f"Missing fields: {', '.join(missing)}"}), 400

    node_id = payload["node_id"]
    seq = int(payload["seq_num"])
    sensor_value = float(payload["sensor_value"])
    gateway_ts = now_iso()

    # basic acceptance policy for demo
    admission = "ACCEPT"
    reason = "-"
    if sensor_value < -100 or sensor_value > 1000:
        admission = "REJECT"
        reason = "VALUE_OUT_OF_RANGE"

    record_id = f"{'log' if admission == 'ACCEPT' else 'rej'}-{seq}"

    conn = get_db()
    conn.execute(
        """
        INSERT OR REPLACE INTO verification_logs (record_id, node_id, admission, reason, seq, owner, created_at)
        VALUES (?, ?, ?, ?, ?, COALESCE((SELECT owner FROM nodes WHERE node_id = ?), 'unknown'), ?)
        """,
        (record_id, node_id, admission, reason, seq, node_id, gateway_ts),
    )
    conn.execute(
        """
        UPDATE nodes
        SET admitted = admitted + CASE WHEN ? = 'ACCEPT' THEN 1 ELSE 0 END,
            rejected = rejected + CASE WHEN ? = 'REJECT' THEN 1 ELSE 0 END,
            last_seen = ?
        WHERE node_id = ?
        """,
        (admission, admission, gateway_ts, node_id),
    )
    conn.commit()
    conn.close()

    return jsonify(
        {
            "status": "received",
            "gateway_timestamp": gateway_ts,
            "record_id": record_id,
            "admission": admission,
            "rejection_reason": None if admission == "ACCEPT" else reason,
        }
    )


init_db()


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
