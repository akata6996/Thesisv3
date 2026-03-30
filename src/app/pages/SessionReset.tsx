import React, { useState } from "react";
import { RotateCcw, Info, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../components/ui/dialog";
import { mockSessionResets, type ActionReceipt, type SessionReset as SessionResetType } from "../data/mock-data";
import { useApp } from "../context/app-context";

function SessionBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ACTIVE: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    INTERRUPTED: "bg-red-500/15 text-red-400 border-red-500/30",
    CONCLUDED: "bg-violet-500/15 text-violet-400 border-violet-500/30",
  };
  return (
    <Badge variant="outline" className={`font-[JetBrains_Mono,monospace] text-[11px] ${styles[status] || ""}`}>
      {status}
    </Badge>
  );
}

const RESET_PASSWORD = "12345";

export default function SessionReset() {
  const { addReceipt, addSystemLog, nodes } = useApp();
  const [selectedNode, setSelectedNode] = useState("");
  const [resetReason, setResetReason] = useState("");
  const [password, setPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [receipt, setReceipt] = useState<ActionReceipt | null>(null);
  const [resets, setResets] = useState<SessionResetType[]>([...mockSessionResets]);

  const selectedNodeData = nodes.find((n) => n.node_id === selectedNode);

  const handleTriggerReset = () => {
    if (password !== RESET_PASSWORD) {
      setPasswordError("Incorrect password. Access denied.");
      return;
    }
    setPasswordError("");
    setConfirmOpen(true);
  };

  const handleReset = () => {
    if (!selectedNodeData) return;

    const newSessionId = `sess-${Date.now().toString(36)}`;
    const newReset: SessionResetType = {
      timestamp: new Date().toISOString(),
      node_id: selectedNodeData.node_id,
      reason: resetReason,
      operator_id: "operator-01",
      receipt_id: `rcpt-sr-${Date.now().toString(36)}`,
      old_session_id: selectedNodeData.session_id,
      new_session_id: newSessionId,
    };

    const newReceipt: ActionReceipt = {
      receipt_id: newReset.receipt_id,
      timestamp: newReset.timestamp,
      node_id: selectedNodeData.node_id,
      action_type: "SESSION_RESET",
      details: `Reset session from ${selectedNodeData.session_id} to ${newSessionId}. Reason: ${resetReason}`,
    };

    setResets((prev) => [newReset, ...prev]);
    addReceipt(newReceipt);
    addSystemLog({
      id: `syslog-${Date.now().toString(36)}`,
      timestamp: new Date().toISOString(),
      event_type: "SESSION_RESET",
      entity: selectedNodeData.node_id,
      operator: "operator-01",
      details: `Session reset from ${selectedNodeData.session_id} to ${newSessionId}. Reason: ${resetReason}`,
    });
    setReceipt(newReceipt);
    setConfirmOpen(false);
    setResetReason("");
    setPassword("");
    setPasswordError("");
    setSelectedNode("");
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-amber-500/15 text-amber-400 border-0">
          OPERATOR
        </Badge>
        <h1>Session Reset Control</h1>
      </div>
      <p className="text-sm text-muted-foreground -mt-4">
        Controlled session recovery for interrupted or restarted nodes.
      </p>

      {/* Node session panel */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle>Node Sessions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            {nodes.filter((n) => n.status !== "CONCLUDED").map((node) => (
              <div
                key={node.node_id}
                className={`p-4 rounded-lg border transition-colors cursor-pointer ${
                  selectedNode === node.node_id
                    ? "border-blue-500/50 bg-blue-500/5"
                    : "border-border hover:border-border/80 hover:bg-accent/30"
                }`}
                onClick={() => { setSelectedNode(node.node_id); setPasswordError(""); setPassword(""); }}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-[JetBrains_Mono,monospace] text-sm" style={{ fontWeight: 500 }}>
                    {node.node_id}
                  </span>
                  <SessionBadge status={node.session_status} />
                </div>
                <div className="space-y-1 text-xs text-muted-foreground">
                  <div className="flex justify-between">
                    <span>session_id:</span>
                    <span className="font-[JetBrains_Mono,monospace]">{node.session_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>last_seq:</span>
                    <span className="font-[JetBrains_Mono,monospace]">{node.last_seq.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>last_seen:</span>
                    <span>{new Date(node.last_seen).toLocaleTimeString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Reset form */}
          {selectedNode && (
            <div className="border border-border rounded-lg p-4 space-y-4">
              <h3>Trigger Session Reset</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs">Selected Node</Label>
                  <Input
                    value={selectedNode}
                    readOnly
                    className="mt-1 h-9 text-sm font-[JetBrains_Mono,monospace] opacity-70"
                  />
                </div>
                <div>
                  <Label className="text-xs">Current Session</Label>
                  <Input
                    value={selectedNodeData?.session_id || ""}
                    readOnly
                    className="mt-1 h-9 text-sm font-[JetBrains_Mono,monospace] opacity-70"
                  />
                </div>
              </div>
              <div>
                <Label className="text-xs">Reset Reason *</Label>
                <Textarea
                  value={resetReason}
                  onChange={(e) => setResetReason(e.target.value)}
                  placeholder="Provide reason for session reset (e.g., firmware update, hardware replacement, recovery from interruption)..."
                  className="mt-1 text-sm"
                />
              </div>
              <div>
                <Label className="text-xs">Password *</Label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); setPasswordError(""); }}
                  placeholder="Enter operator password"
                  className={`mt-1 h-9 text-sm ${passwordError ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                />
                {passwordError && (
                  <div className="flex items-center gap-1 mt-1 text-xs text-red-400">
                    <AlertCircle className="w-3 h-3" />
                    {passwordError}
                  </div>
                )}
              </div>
              <Button
                size="sm"
                className="gap-1.5"
                disabled={!resetReason.trim() || !password}
                onClick={handleTriggerReset}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Trigger SESSION_RESET
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Post-reset info */}
      <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/5 border border-blue-500/20 text-sm text-muted-foreground">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <span>
          After reset, the next packet from the node will establish a new expected_seq baseline.
          Any packets with sequence numbers from the previous session will be rejected as SEQ_GAP_DETECTED after reset.
        </span>
      </div>

      {/* Recent resets */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle>Recent Session Resets</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>node_id</TableHead>
                  <TableHead>Reason</TableHead>
                  <TableHead>operator_id</TableHead>
                  <TableHead>receipt_id</TableHead>
                  <TableHead>old_session_id</TableHead>
                  <TableHead>new_session_id</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {resets.map((reset) => (
                  <TableRow key={reset.receipt_id}>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(reset.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-xs">{reset.node_id}</TableCell>
                    <TableCell className="text-xs max-w-[200px] truncate">{reset.reason}</TableCell>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-xs text-muted-foreground">
                      {reset.operator_id}
                    </TableCell>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-xs">{reset.receipt_id}</TableCell>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-[10px] text-muted-foreground">
                      {reset.old_session_id}
                    </TableCell>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-[10px]">
                      {reset.new_session_id}
                    </TableCell>
                  </TableRow>
                ))}
                {resets.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                      No session resets recorded.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Confirmation modal */}
      <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Session Reset</DialogTitle>
            <DialogDescription>
              This will reset the session for node{" "}
              <span className="font-[JetBrains_Mono,monospace] text-foreground" style={{ fontWeight: 600 }}>
                {selectedNode}
              </span>
              . The current session{" "}
              <span className="font-[JetBrains_Mono,monospace] text-foreground">
                {selectedNodeData?.session_id}
              </span>{" "}
              will be closed and a new session will be established on the next packet arrival.
              This action produces an action receipt.
            </DialogDescription>
          </DialogHeader>
          <div className="text-sm p-3 bg-muted rounded-lg">
            <span className="text-muted-foreground">Reason:</span>{" "}
            <span>{resetReason}</span>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleReset}>Confirm Reset</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Action receipt modal */}
      <Dialog open={!!receipt} onOpenChange={() => setReceipt(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-emerald-400">Action Receipt</DialogTitle>
            <DialogDescription>Session reset completed successfully.</DialogDescription>
          </DialogHeader>
          {receipt && (
            <div className="space-y-2 text-sm">
              <div className="grid grid-cols-[120px_1fr] gap-2">
                <span className="text-muted-foreground">Receipt ID:</span>
                <span className="font-[JetBrains_Mono,monospace]">{receipt.receipt_id}</span>
                <span className="text-muted-foreground">Timestamp:</span>
                <span className="font-[JetBrains_Mono,monospace]">{new Date(receipt.timestamp).toLocaleString()}</span>
                <span className="text-muted-foreground">Node ID:</span>
                <span className="font-[JetBrains_Mono,monospace]">{receipt.node_id}</span>
                <span className="text-muted-foreground">Action:</span>
                <span className="font-[JetBrains_Mono,monospace]">{receipt.action_type}</span>
                <span className="text-muted-foreground">Details:</span>
                <span className="text-xs">{receipt.details}</span>
              </div>
              <div className="mt-3 p-3 bg-blue-500/5 border border-blue-500/20 rounded-lg text-xs text-muted-foreground">
                Next packet will establish new expected_seq baseline. Packets with sequence numbers from the previous session will be rejected as SEQ_GAP_DETECTED.
              </div>
            </div>
          )}
          <DialogFooter>
            <Button onClick={() => setReceipt(null)}>Dismiss</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
