INSERT OR REPLACE INTO nodes (node_id, owner, session_id, status, admitted, rejected, last_seen) VALUES
('NODE-TH-001', 'Dr. Elena Torres', 'sess-a1b2c3d4', 'ACTIVE', 14780, 12, '2026-02-24T14:59:47Z'),
('NODE-HM-002', 'Lab Group Alpha', 'sess-e5f6g7h8', 'ACTIVE', 7200, 3, '2026-02-24T14:59:42Z'),
('NODE-PR-003', 'Dr. Elena Torres', 'sess-i9j0k1l2', 'INTERRUPTED', 9050, 8, '2026-02-24T13:42:18Z'),
('NODE-WF-004', 'Field Ops Team', 'sess-q8r9s0t1', 'CONCLUDED', 21980, 5, '2026-02-15T18:00:00Z');

INSERT OR REPLACE INTO verification_logs (record_id, node_id, admission, reason, seq, owner) VALUES
('log-00001', 'NODE-TH-001', 'ACCEPT', '-', 14832, 'Dr. Elena Torres'),
('log-00002', 'NODE-HM-002', 'ACCEPT', '-', 7241, 'Lab Group Alpha'),
('rej-00001', 'NODE-PR-003', 'REJECT', 'LIVENESS_INTERRUPTED', 9103, 'Dr. Elena Torres');
