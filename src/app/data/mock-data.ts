// ============================================================
// MOCK DATA — IoT Acquisition-Time Verifiability System
// ============================================================

export interface NodeRecord {
  node_id: string;
  registered_at: string;
  expected_interval_ms: number;
  sensor_type: string;
  value_min: number;
  value_max: number;
  roc_max: number;
  status: "ENROLLED" | "SUSPENDED" | "CONCLUDED";
  session_status: "ACTIVE" | "INTERRUPTED" | "CONCLUDED";
  session_id: string;
  last_seq: number;
  last_seen: string;
  last_disconnect?: string;
  admitted_count: number;
  rejected_count: number;
  notes: string;
  owned_by: string;
}

export interface LogEntry {
  record_id: string;
  node_id: string;
  session_id: string;
  timestamp_device: string;
  timestamp_gateway_arrival: string;
  seq_num: number;
  sensor_value: number;
  admission: "ACCEPT" | "REJECT";
  rejection_reason: string | null;
  enforcement_layer_failed: string | null;
  anomaly_flags: string[];
  prev_hash: string;
  curr_hash: string;
  payload: Record<string, unknown>;
  owned_by: string;
  rejection_id?: string;
}

export interface MerkleBatch {
  batch_id: string;
  interval_start: string;
  interval_end: string;
  merkle_root: string;
  leaf_count: number;
  anchor_status: "QUEUED" | "SUBMITTED" | "CONFIRMED";
  solana_tx_id: string | null;
  anchored_at: string | null;
  retries: number;
  leaves: string[];
}

export interface SessionReset {
  timestamp: string;
  node_id: string;
  reason: string;
  operator_id: string;
  receipt_id: string;
  old_session_id: string;
  new_session_id: string;
}

export interface ExportArtifact {
  id: string;
  filename: string;
  type: string;
  generated_at: string;
  size: string;
  checksum: string;
}

export interface ActionReceipt {
  receipt_id: string;
  timestamp: string;
  node_id: string;
  action_type: string;
  details?: string;
}

export interface SystemLogEntry {
  id: string;
  timestamp: string;
  event_type: string;
  entity: string;
  operator: string;
  details: string;
}

// --- NODES ---
export const mockNodes: NodeRecord[] = [
  {
    node_id: "NODE-TH-001",
    registered_at: "2026-02-10T08:30:00Z",
    expected_interval_ms: 5000,
    sensor_type: "temperature",
    value_min: -40,
    value_max: 85,
    roc_max: 2.5,
    status: "ENROLLED",
    session_status: "ACTIVE",
    session_id: "sess-a1b2c3d4",
    last_seq: 14832,
    last_seen: "2026-02-24T14:59:47Z",
    admitted_count: 14780,
    rejected_count: 12,
    notes: "Main chamber sensor, rack A3",
    owned_by: "Dr. Elena Torres",
  },
  {
    node_id: "NODE-HM-002",
    registered_at: "2026-02-11T10:15:00Z",
    expected_interval_ms: 10000,
    sensor_type: "humidity",
    value_min: 0,
    value_max: 100,
    roc_max: 5.0,
    status: "ENROLLED",
    session_status: "ACTIVE",
    session_id: "sess-e5f6g7h8",
    last_seq: 7241,
    last_seen: "2026-02-24T14:59:42Z",
    admitted_count: 7200,
    rejected_count: 3,
    notes: "Ambient humidity monitor",
    owned_by: "Lab Group Alpha",
  },
  {
    node_id: "NODE-PR-003",
    registered_at: "2026-02-12T14:00:00Z",
    expected_interval_ms: 5000,
    sensor_type: "pressure",
    value_min: 800,
    value_max: 1200,
    roc_max: 10.0,
    status: "ENROLLED",
    session_status: "INTERRUPTED",
    session_id: "sess-i9j0k1l2",
    last_seq: 9102,
    last_seen: "2026-02-24T13:42:18Z",
    last_disconnect: "2026-02-24T13:42:18Z",
    admitted_count: 9050,
    rejected_count: 8,
    notes: "Barometric pressure, outdoor unit",
    owned_by: "Dr. Elena Torres",
  },
  {
    node_id: "NODE-WF-004",
    registered_at: "2026-01-15T09:00:00Z",
    expected_interval_ms: 15000,
    sensor_type: "water_flow",
    value_min: 0,
    value_max: 500,
    roc_max: 20.0,
    status: "CONCLUDED",
    session_status: "CONCLUDED",
    session_id: "sess-q8r9s0t1",
    last_seq: 22040,
    last_seen: "2026-02-15T18:00:00Z",
    admitted_count: 21980,
    rejected_count: 5,
    notes: "Water flow meter, irrigation study — deployment completed",
    owned_by: "Field Ops Team",
  },
];

// --- VERIFICATION LOG ENTRIES ---
export const mockLogEntries: LogEntry[] = [
  {
    record_id: "log-00001",
    node_id: "NODE-TH-001",
    session_id: "sess-a1b2c3d4",
    timestamp_device: "2026-02-24T14:59:47.000Z",
    timestamp_gateway_arrival: "2026-02-24T14:59:47.032Z",
    seq_num: 14832,
    sensor_value: 23.7,
    admission: "ACCEPT",
    rejection_reason: null,
    enforcement_layer_failed: null,
    anomaly_flags: [],
    prev_hash: "a3f1c9e8b7d64502f1e8c9a3b7d6e4f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6",
    curr_hash: "b4e2d0f9c8a75613e2f9d0b4c8a7f5e1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7",
    payload: { value: 23.7, unit: "C", seq: 14832, ts: "2026-02-24T14:59:47.000Z" },
    owned_by: "Dr. Elena Torres",
  },
  {
    record_id: "log-00002",
    node_id: "NODE-HM-002",
    session_id: "sess-e5f6g7h8",
    timestamp_device: "2026-02-24T14:59:42.000Z",
    timestamp_gateway_arrival: "2026-02-24T14:59:42.018Z",
    seq_num: 7241,
    sensor_value: 62.4,
    admission: "ACCEPT",
    rejection_reason: null,
    enforcement_layer_failed: null,
    anomaly_flags: ["VALUE_OUT_OF_RANGE"],
    prev_hash: "c5f3e1a0d9b86724f3a0e1c5d9b8a6f2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8",
    curr_hash: "d6a4f2b1e0c97835a4b1f2d6e0c9b7a3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9",
    payload: { value: 62.4, unit: "%RH", seq: 7241, ts: "2026-02-24T14:59:42.000Z" },
    owned_by: "Lab Group Alpha",
  },
  {
    record_id: "rej-00001",
    node_id: "NODE-PR-003",
    session_id: "sess-i9j0k1l2",
    timestamp_device: "2026-02-24T13:42:18.000Z",
    timestamp_gateway_arrival: "2026-02-24T13:42:18.041Z",
    seq_num: 9103,
    sensor_value: 1013.2,
    admission: "REJECT",
    rejection_reason: "LIVENESS_INTERRUPTED",
    enforcement_layer_failed: "Layer 3",
    anomaly_flags: [],
    prev_hash: "e7b5a3c2f1d08946b5c2a3e7f1d0c8b4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0",
    curr_hash: "f8c6b4d3a2e19057c6d3b4f8a2e1d9c5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1",
    payload: { value: 1013.2, unit: "hPa", seq: 9103, ts: "2026-02-24T13:42:18.000Z" },
    owned_by: "Dr. Elena Torres",
    rejection_id: "rej-00001",
  },
  {
    record_id: "log-00003",
    node_id: "NODE-TH-001",
    session_id: "sess-a1b2c3d4",
    timestamp_device: "2026-02-24T14:59:42.000Z",
    timestamp_gateway_arrival: "2026-02-24T14:59:42.028Z",
    seq_num: 14831,
    sensor_value: 23.6,
    admission: "ACCEPT",
    rejection_reason: null,
    enforcement_layer_failed: null,
    anomaly_flags: [],
    prev_hash: "92a1b3c4d5e6f7081929a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4",
    curr_hash: "a3f1c9e8b7d64502f1e8c9a3b7d6e4f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6",
    payload: { value: 23.6, unit: "C", seq: 14831, ts: "2026-02-24T14:59:42.000Z" },
    owned_by: "Dr. Elena Torres",
  },
  {
    record_id: "rej-00002",
    node_id: "NODE-TH-001",
    session_id: "sess-a1b2c3d4",
    timestamp_device: "2026-02-22T14:58:30.000Z",
    timestamp_gateway_arrival: "2026-02-22T14:59:35.510Z",
    seq_num: 14830,
    sensor_value: 23.5,
    admission: "REJECT",
    rejection_reason: "DELAY_EXCEEDED",
    enforcement_layer_failed: "Layer 1",
    anomaly_flags: ["RATE_OF_CHANGE_HIGH"],
    prev_hash: "81b0a2c3d4e5f60718a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4",
    curr_hash: "b2c1d3e4f5a6b70829b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4f5",
    payload: { value: 23.5, unit: "C", seq: 14830, ts: "2026-02-22T14:58:30.000Z" },
    owned_by: "Dr. Elena Torres",
    rejection_id: "rej-00002",
  },
  {
    record_id: "rej-00003",
    node_id: "NODE-HM-002",
    session_id: "sess-e5f6g7h8",
    timestamp_device: "2026-02-23T14:50:12.000Z",
    timestamp_gateway_arrival: "2026-02-23T14:50:12.022Z",
    seq_num: 7235,
    sensor_value: 61.8,
    admission: "REJECT",
    rejection_reason: "SEQ_DUPLICATE_DETECTED",
    enforcement_layer_failed: "Layer 2",
    anomaly_flags: [],
    prev_hash: "70a9b1c2d3e4f5a617a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3",
    curr_hash: "a1b0c2d3e4f5a6b728b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4",
    payload: { value: 61.8, unit: "%RH", seq: 7235, ts: "2026-02-23T14:50:12.000Z" },
    owned_by: "Lab Group Alpha",
    rejection_id: "rej-00003",
  },
];

// --- MERKLE BATCHES ---
export const mockBatches: MerkleBatch[] = [
  {
    batch_id: "batch-0042",
    interval_start: "2026-02-24T14:00:00Z",
    interval_end: "2026-02-24T14:30:00Z",
    merkle_root: "9fa3b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0",
    leaf_count: 324,
    anchor_status: "CONFIRMED",
    solana_tx_id: "4vJ9N...xK3mP",
    anchored_at: "2026-02-24T14:31:12Z",
    retries: 0,
    leaves: [
      "a3f1c9e8b7d64502f1e8c9a3b7d6e4f0a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6",
      "b4e2d0f9c8a75613e2f9d0b4c8a7f5e1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7",
      "c5f3e1a0d9b86724f3a0e1c5d9b8a6f2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8",
    ],
  },
  {
    batch_id: "batch-0043",
    interval_start: "2026-02-24T14:30:00Z",
    interval_end: "2026-02-24T15:00:00Z",
    merkle_root: "0ab4c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1",
    leaf_count: 287,
    anchor_status: "SUBMITTED",
    solana_tx_id: "3wK8M...yL4nQ",
    anchored_at: null,
    retries: 0,
    leaves: [
      "d6a4f2b1e0c97835a4b1f2d6e0c9b7a3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9",
      "e7b5a3c2f1d08946b5c2a3e7f1d0c8b4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0",
    ],
  },
  {
    batch_id: "batch-0044",
    interval_start: "2026-02-24T15:00:00Z",
    interval_end: "2026-02-24T15:30:00Z",
    merkle_root: "1bc5d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2",
    leaf_count: 156,
    anchor_status: "QUEUED",
    solana_tx_id: null,
    anchored_at: null,
    retries: 0,
    leaves: [
      "f8c6b4d3a2e19057c6d3b4f8a2e1d9c5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1",
    ],
  },
  {
    batch_id: "batch-0041",
    interval_start: "2026-02-24T13:30:00Z",
    interval_end: "2026-02-24T14:00:00Z",
    merkle_root: "8e92a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0",
    leaf_count: 301,
    anchor_status: "QUEUED",
    solana_tx_id: null,
    anchored_at: null,
    retries: 3,
    leaves: [
      "92a1b3c4d5e6f7081929a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2c3d4",
      "81b0a2c3d4e5f60718a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2d3e4",
    ],
  },
];

// --- SESSION RESETS ---
export const mockSessionResets: SessionReset[] = [
  {
    timestamp: "2026-02-20T09:15:00Z",
    node_id: "NODE-PR-003",
    reason: "Firmware update completed, node restarted",
    operator_id: "operator-01",
    receipt_id: "rcpt-sr-001",
    old_session_id: "sess-m3n4o5p6",
    new_session_id: "sess-i9j0k1l2",
  },
];

// --- EXPORT ARTIFACTS ---
export const mockExportArtifacts: ExportArtifact[] = [
  {
    id: "exp-001",
    filename: "audit_log_2026-02-24.csv",
    type: "Audit Log",
    generated_at: "2026-02-24T12:00:00Z",
    size: "2.4 MB",
    checksum: "sha256:e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
  },
  {
    id: "exp-002",
    filename: "merkle_batches_0040-0042.json",
    type: "Merkle Batch Files",
    generated_at: "2026-02-24T12:01:00Z",
    size: "156 KB",
    checksum: "sha256:a7ffc6f8bf1ed76651c14756a061d662f580ff4de43b49fa82d80a4b80f8434a",
  },
  {
    id: "exp-003",
    filename: "inclusion_proofs_batch-0042.json",
    type: "Inclusion Proofs",
    generated_at: "2026-02-24T12:02:00Z",
    size: "89 KB",
    checksum: "sha256:2c26b46b68ffc68ff99b453c1d30413413422d706483bfa0f98a5e886266e7ae",
  },
  {
    id: "exp-004",
    filename: "anchoring_references.json",
    type: "Anchoring References",
    generated_at: "2026-02-24T12:03:00Z",
    size: "12 KB",
    checksum: "sha256:fcde2b2edba56bf408601fb721fe9b5c338d10ee429ea04fae5511b68fbf8fb9",
  },
  {
    id: "exp-005",
    filename: "deployment_summary_2026-02.pdf",
    type: "Deployment Summary",
    generated_at: "2026-02-24T12:05:00Z",
    size: "340 KB",
    checksum: "sha256:d7a8fbb307d7809469ca9abcb0082e4f8d5651e46d3cdb762d02d0bf37c9e592",
  },
  {
    id: "exp-006",
    filename: "verify_merkle.sh",
    type: "Verification Script",
    generated_at: "2026-02-24T12:06:00Z",
    size: "4 KB",
    checksum: "sha256:ef2d127de37b942baad06145e54b0c619a1f22327b2ebbcfbec78f5564afe39d",
  },
];

// --- SYSTEM HEALTH ---
export const mockHealth = {
  gateway_online: true,
  broker_online: true,
  storage_ok: true,
  anchoring_queue_size: 2,
};

// --- INITIAL SYSTEM LOGS ---
export const initialSystemLogs: SystemLogEntry[] = [
  {
    id: "syslog-001",
    timestamp: "2026-02-10T08:30:00Z",
    event_type: "NODE_ENROLLED",
    entity: "NODE-TH-001",
    operator: "operator-01",
    details: "Node enrolled with sensor_type=temperature, interval=5000ms. Owner: Dr. Elena Torres",
  },
  {
    id: "syslog-002",
    timestamp: "2026-02-11T10:15:00Z",
    event_type: "NODE_ENROLLED",
    entity: "NODE-HM-002",
    operator: "operator-01",
    details: "Node enrolled with sensor_type=humidity, interval=10000ms. Owner: Lab Group Alpha",
  },
  {
    id: "syslog-003",
    timestamp: "2026-02-12T14:00:00Z",
    event_type: "NODE_ENROLLED",
    entity: "NODE-PR-003",
    operator: "operator-01",
    details: "Node enrolled with sensor_type=pressure, interval=5000ms. Owner: Dr. Elena Torres",
  },
  {
    id: "syslog-004",
    timestamp: "2026-01-15T09:00:00Z",
    event_type: "NODE_ENROLLED",
    entity: "NODE-WF-004",
    operator: "operator-01",
    details: "Node enrolled with sensor_type=water_flow, interval=15000ms. Owner: Field Ops Team",
  },
  {
    id: "syslog-005",
    timestamp: "2026-02-15T18:00:00Z",
    event_type: "NODE_CONCLUDED",
    entity: "NODE-WF-004",
    operator: "operator-01",
    details: "Deployment period completed. Data collection finalized. Total admitted: 21980",
  },
  {
    id: "syslog-006",
    timestamp: "2026-02-20T09:15:00Z",
    event_type: "SESSION_RESET",
    entity: "NODE-PR-003",
    operator: "operator-01",
    details: "Session reset from sess-m3n4o5p6 to sess-i9j0k1l2. Reason: Firmware update completed, node restarted",
  },
  {
    id: "syslog-007",
    timestamp: "2026-02-24T12:00:00Z",
    event_type: "EXPORT_GENERATED",
    entity: "System",
    operator: "operator-01",
    details: "Audit log exported: audit_log_2026-02-24.csv (2.4 MB)",
  },
];