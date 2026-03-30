import React, { useState } from "react";
import { Info, UserPlus, Pause, Play, Pencil, HelpCircle, AlertCircle, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Textarea } from "../components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../components/ui/select";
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
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "../components/ui/tooltip";
import { type NodeRecord, type ActionReceipt } from "../data/mock-data";
import { useApp } from "../context/app-context";

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ENROLLED: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    SUSPENDED: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    CONCLUDED: "bg-violet-500/15 text-violet-400 border-violet-500/30",
  };
  return (
    <Badge variant="outline" className={`font-[JetBrains_Mono,monospace] text-[11px] ${styles[status] || ""}`}>
      {status}
    </Badge>
  );
}

function HelpTip({ text }: { text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <HelpCircle className="w-3 h-3 text-muted-foreground hover:text-foreground transition-colors cursor-help inline-block shrink-0" />
      </TooltipTrigger>
      <TooltipContent className="max-w-[250px]">
        {text}
      </TooltipContent>
    </Tooltip>
  );
}

const sensorTypes = [
  "temperature",
  "humidity",
  "pressure",
  "co2",
  "light",
  "vibration",
  "water_flow",
  "voltage",
  "soil_moisture",
];

const sensorTypeLabels: Record<string, string> = {
  temperature: "Temperature",
  humidity: "Humidity",
  pressure: "Pressure",
  co2: "CO2",
  light: "Light",
  vibration: "Vibration",
  water_flow: "Water Flow",
  voltage: "Voltage",
  soil_moisture: "Soil Moisture",
};

export default function NodeEnrollment() {
  const { addReceipt, addSystemLog, nodes, setNodes } = useApp();
  const [showEnrollForm, setShowEnrollForm] = useState(false);
  const [confirmAction, setConfirmAction] = useState<{
    type: "enroll" | "suspend" | "reactivate" | "conclude";
    node_id: string;
    data?: Record<string, unknown>;
  } | null>(null);
  const [receipt, setReceipt] = useState<ActionReceipt | null>(null);
  const [nodeIdError, setNodeIdError] = useState("");

  // Edit state
  const [editNode, setEditNode] = useState<NodeRecord | null>(null);
  const [editForm, setEditForm] = useState({
    expected_interval_ms: "",
    sensor_type: "",
    value_min: "",
    value_max: "",
    roc_max: "",
    notes: "",
    owned_by: "",
  });

  // Enrollment form state
  const [form, setForm] = useState({
    node_id: "",
    expected_interval_ms: "",
    sensor_type: "",
    value_min: "",
    value_max: "",
    roc_max: "",
    notes: "",
    owned_by: "",
  });

  const validateNodeId = (id: string) => {
    if (nodes.some((n) => n.node_id === id)) {
      setNodeIdError("Node Already Exists — a node with this ID is already in the registry.");
    } else {
      setNodeIdError("");
    }
  };

  const handleConfirm = () => {
    if (!confirmAction) return;

    const newReceipt: ActionReceipt = {
      receipt_id: `rcpt-${Date.now().toString(36)}`,
      timestamp: new Date().toISOString(),
      node_id: confirmAction.node_id,
      action_type: confirmAction.type.toUpperCase(),
      details:
        confirmAction.type === "enroll"
          ? `Enrolled with sensor_type=${(confirmAction.data as Record<string, string>)?.sensor_type}, interval=${(confirmAction.data as Record<string, string>)?.expected_interval_ms}ms`
          : confirmAction.type === "suspend"
          ? "Node suspended by operator"
          : confirmAction.type === "conclude"
          ? "Node concluded — deployment period completed"
          : "Node reactivated by operator",
    };

    if (confirmAction.type === "enroll") {
      const newNode: NodeRecord = {
        node_id: confirmAction.node_id,
        registered_at: new Date().toISOString(),
        expected_interval_ms: Number((confirmAction.data as Record<string, string>)?.expected_interval_ms) || 5000,
        sensor_type: (confirmAction.data as Record<string, string>)?.sensor_type || "temperature",
        value_min: Number((confirmAction.data as Record<string, string>)?.value_min) || 0,
        value_max: Number((confirmAction.data as Record<string, string>)?.value_max) || 100,
        roc_max: Number((confirmAction.data as Record<string, string>)?.roc_max) || 5,
        status: "ENROLLED",
        session_status: "ACTIVE",
        session_id: `sess-${Date.now().toString(36)}`,
        last_seq: 0,
        last_seen: new Date().toISOString(),
        admitted_count: 0,
        rejected_count: 0,
        notes: (confirmAction.data as Record<string, string>)?.notes || "",
        owned_by: (confirmAction.data as Record<string, string>)?.owned_by || "",
      };
      setNodes((prev) => [...prev, newNode]);
      setForm({ node_id: "", expected_interval_ms: "", sensor_type: "", value_min: "", value_max: "", roc_max: "", notes: "", owned_by: "" });
      setNodeIdError("");
      setShowEnrollForm(false);

      addSystemLog({
        id: `syslog-${Date.now().toString(36)}`,
        timestamp: new Date().toISOString(),
        event_type: "NODE_ENROLLED",
        entity: confirmAction.node_id,
        operator: "operator-01",
        details: `Node enrolled with sensor_type=${newNode.sensor_type}, interval=${newNode.expected_interval_ms}ms. Owner: ${newNode.owned_by}`,
      });
    } else if (confirmAction.type === "suspend") {
      setNodes((prev) =>
        prev.map((n) =>
          n.node_id === confirmAction.node_id ? { ...n, status: "SUSPENDED" as const } : n
        )
      );
      addSystemLog({
        id: `syslog-${Date.now().toString(36)}`,
        timestamp: new Date().toISOString(),
        event_type: "NODE_SUSPENDED",
        entity: confirmAction.node_id,
        operator: "operator-01",
        details: "Node suspended by operator",
      });
    } else if (confirmAction.type === "reactivate") {
      setNodes((prev) =>
        prev.map((n) =>
          n.node_id === confirmAction.node_id ? { ...n, status: "ENROLLED" as const } : n
        )
      );
      addSystemLog({
        id: `syslog-${Date.now().toString(36)}`,
        timestamp: new Date().toISOString(),
        event_type: "NODE_REACTIVATED",
        entity: confirmAction.node_id,
        operator: "operator-01",
        details: "Node reactivated by operator",
      });
    } else if (confirmAction.type === "conclude") {
      setNodes((prev) =>
        prev.map((n) =>
          n.node_id === confirmAction.node_id
            ? { ...n, status: "CONCLUDED" as const, session_status: "CONCLUDED" as const }
            : n
        )
      );
      addSystemLog({
        id: `syslog-${Date.now().toString(36)}`,
        timestamp: new Date().toISOString(),
        event_type: "NODE_CONCLUDED",
        entity: confirmAction.node_id,
        operator: "operator-01",
        details: "Deployment period completed. Node concluded by operator.",
      });
    }

    addReceipt(newReceipt);
    setReceipt(newReceipt);
    setConfirmAction(null);
  };

  const openEditForm = (node: NodeRecord) => {
    setEditNode(node);
    setEditForm({
      expected_interval_ms: String(node.expected_interval_ms),
      sensor_type: node.sensor_type,
      value_min: String(node.value_min),
      value_max: String(node.value_max),
      roc_max: String(node.roc_max),
      notes: node.notes,
      owned_by: node.owned_by,
    });
  };

  const handleSaveEdit = () => {
    if (!editNode) return;
    setNodes((prev) =>
      prev.map((n) =>
        n.node_id === editNode.node_id
          ? {
              ...n,
              expected_interval_ms: Number(editForm.expected_interval_ms) || n.expected_interval_ms,
              sensor_type: editForm.sensor_type || n.sensor_type,
              value_min: Number(editForm.value_min),
              value_max: Number(editForm.value_max),
              roc_max: Number(editForm.roc_max),
              notes: editForm.notes,
              owned_by: editForm.owned_by,
            }
          : n
      )
    );

    const editReceipt: ActionReceipt = {
      receipt_id: `rcpt-edit-${Date.now().toString(36)}`,
      timestamp: new Date().toISOString(),
      node_id: editNode.node_id,
      action_type: "NODE_EDIT",
      details: `Properties updated: interval=${editForm.expected_interval_ms}ms, sensor=${editForm.sensor_type}, owner=${editForm.owned_by}`,
    };
    addReceipt(editReceipt);
    addSystemLog({
      id: `syslog-${Date.now().toString(36)}`,
      timestamp: new Date().toISOString(),
      event_type: "NODE_EDITED",
      entity: editNode.node_id,
      operator: "operator-01",
      details: `Properties updated: interval=${editForm.expected_interval_ms}ms, sensor=${editForm.sensor_type}, value_min=${editForm.value_min}, value_max=${editForm.value_max}, roc_max=${editForm.roc_max}, owner=${editForm.owned_by}`,
    });
    setReceipt(editReceipt);
    setEditNode(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-amber-500/15 text-amber-400 border-0">
          OPERATOR
        </Badge>
        <h1>Node Enrollment & Registry</h1>
      </div>
      <p className="text-sm text-muted-foreground -mt-4">
        Supervised enrollment registry management.
      </p>

      {/* Administrative notice */}
      <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 text-sm text-muted-foreground">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          Enrollment is administrative, not cryptographic authentication. Registering a node grants it an expected sequence baseline and enables enforcement checks.
          Hardware authenticity is not asserted by this registry.
        </span>
      </div>

      {/* Enrollment form toggle */}
      <Card>
        <CardHeader className="flex-row items-center justify-between px-[24px] pt-[24px] pb-[15px]">
          <CardTitle>Enroll New Node</CardTitle>
          <Button size="sm" onClick={() => setShowEnrollForm(!showEnrollForm)} className="gap-1.5 px-4 py-2 text-[12px]">
            <UserPlus className="w-3.5 h-3.5" />
            {showEnrollForm ? "Cancel" : "New Node"}
          </Button>
        </CardHeader>
        {showEnrollForm && (
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <Label className="text-xs">node_id *</Label>
                <Input
                  value={form.node_id}
                  onChange={(e) => {
                    setForm({ ...form, node_id: e.target.value });
                    validateNodeId(e.target.value);
                  }}
                  placeholder="e.g., NODE-XX-004"
                  className={`mt-1 h-9 text-sm font-[JetBrains_Mono,monospace] ${nodeIdError ? "border-red-500 focus-visible:ring-red-500" : ""}`}
                />
                {nodeIdError && (
                  <div className="flex items-center gap-1 mt-1 text-xs text-red-400">
                    <AlertCircle className="w-3 h-3" />
                    {nodeIdError}
                  </div>
                )}
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <Label className="text-xs">expected_interval_ms *</Label>
                  <HelpTip text="The expected time interval (in milliseconds) between consecutive data packets. Used by the enforcement layer to detect timing violations." />
                </div>
                <Input
                  type="number"
                  value={form.expected_interval_ms}
                  onChange={(e) => setForm({ ...form, expected_interval_ms: e.target.value })}
                  placeholder="e.g., 5000"
                  className="mt-1 h-9 text-sm font-[JetBrains_Mono,monospace]"
                />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <Label className="text-xs">sensor_type *</Label>
                  <HelpTip text="The type of sensor attached to this node. Determines the expected data format and anomaly flagging thresholds." />
                </div>
                <Select value={form.sensor_type} onValueChange={(v) => setForm({ ...form, sensor_type: v })}>
                  <SelectTrigger size="sm" className="mt-1">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    {sensorTypes.map((t) => (
                      <SelectItem key={t} value={t}>{sensorTypeLabels[t] || t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <Label className="text-xs">value_min *</Label>
                  <HelpTip text="Lower bound for anomaly flagging. Values below this trigger a VALUE_OUT_OF_RANGE flag. Does not affect enforcement admissibility." />
                </div>
                <Input
                  type="number"
                  value={form.value_min}
                  onChange={(e) => setForm({ ...form, value_min: e.target.value })}
                  placeholder="e.g., -40"
                  className="mt-1 h-9 text-sm font-[JetBrains_Mono,monospace]"
                />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <Label className="text-xs">value_max *</Label>
                  <HelpTip text="Upper bound for anomaly flagging. Values above this trigger a VALUE_OUT_OF_RANGE flag. Does not affect enforcement admissibility." />
                </div>
                <Input
                  type="number"
                  value={form.value_max}
                  onChange={(e) => setForm({ ...form, value_max: e.target.value })}
                  placeholder="e.g., 85"
                  className="mt-1 h-9 text-sm font-[JetBrains_Mono,monospace]"
                />
              </div>
              <div>
                <div className="flex items-center gap-1">
                  <Label className="text-xs">roc_max *</Label>
                  <HelpTip text="Maximum rate-of-change per interval. Exceeding this triggers a RATE_OF_CHANGE_HIGH anomaly flag. Does not gate enforcement admissibility." />
                </div>
                <Input
                  type="number"
                  step="0.1"
                  value={form.roc_max}
                  onChange={(e) => setForm({ ...form, roc_max: e.target.value })}
                  placeholder="e.g., 2.5"
                  className="mt-1 h-9 text-sm font-[JetBrains_Mono,monospace]"
                />
              </div>
              <div>
                <Label className="text-xs">Owned By *</Label>
                <Input
                  value={form.owned_by}
                  onChange={(e) => setForm({ ...form, owned_by: e.target.value })}
                  placeholder="e.g., Dr. Jane Smith"
                  className="mt-1 h-9 text-sm"
                />
              </div>
              <div className="md:col-span-2 lg:col-span-2">
                <Label className="text-xs">Notes (optional)</Label>
                <Textarea
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Location, purpose, hardware info..."
                  className="mt-1 text-sm"
                />
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Anomaly thresholds (value_min, value_max, roc_max) define anomaly flagging bounds only. They do not affect enforcement layer admissibility.
            </p>
            <Button
              className="mt-4 gap-1.5"
              size="sm"
              disabled={
                !form.node_id ||
                !form.expected_interval_ms ||
                !form.sensor_type ||
                !form.value_min ||
                !form.value_max ||
                !form.roc_max ||
                !form.owned_by ||
                !!nodeIdError
              }
              onClick={() =>
                setConfirmAction({
                  type: "enroll",
                  node_id: form.node_id,
                  data: { ...form },
                })
              }
            >
              <UserPlus className="w-3.5 h-3.5" />
              Enroll Node
            </Button>
          </CardContent>
        )}
      </Card>

      {/* Registry table */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle>Node Registry</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>node_id</TableHead>
                  <TableHead>Owned By</TableHead>
                  <TableHead>registered_at</TableHead>
                  <TableHead>interval_ms</TableHead>
                  <TableHead>sensor_type</TableHead>
                  <TableHead>value_min</TableHead>
                  <TableHead>value_max</TableHead>
                  <TableHead>roc_max</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>last_seen</TableHead>
                  <TableHead>Notes</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {nodes.map((node) => (
                  <TableRow key={node.node_id}>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-xs">{node.node_id}</TableCell>
                    <TableCell className="text-xs">{node.owned_by}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(node.registered_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-xs text-right">
                      {node.expected_interval_ms}
                    </TableCell>
                    <TableCell className="text-xs">{sensorTypeLabels[node.sensor_type] || node.sensor_type}</TableCell>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-xs text-right">{node.value_min}</TableCell>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-xs text-right">{node.value_max}</TableCell>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-xs text-right">{node.roc_max}</TableCell>
                    <TableCell><StatusBadge status={node.status} /></TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(node.last_seen).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground max-w-[160px] truncate">
                      {node.notes || "\u2014"}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-xs gap-1"
                          onClick={() => openEditForm(node)}
                        >
                          <Pencil className="w-3 h-3" />
                          Edit
                        </Button>
                        {node.status === "ENROLLED" ? (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-xs gap-1 text-orange-400 border-orange-500/30 hover:bg-orange-500/10"
                              onClick={() =>
                                setConfirmAction({ type: "suspend", node_id: node.node_id })
                              }
                            >
                              <Pause className="w-3 h-3" />
                              Suspend
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="text-xs gap-1 text-violet-400 border-violet-500/30 hover:bg-violet-500/10"
                              onClick={() =>
                                setConfirmAction({ type: "conclude", node_id: node.node_id })
                              }
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              Conclude
                            </Button>
                          </>
                        ) : node.status === "SUSPENDED" ? (
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs gap-1 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10"
                            onClick={() =>
                              setConfirmAction({ type: "reactivate", node_id: node.node_id })
                            }
                          >
                            <Play className="w-3 h-3" />
                            Reactivate
                          </Button>
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Edit node dialog */}
      <Dialog open={!!editNode} onOpenChange={() => setEditNode(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Edit Node: <span className="font-[JetBrains_Mono,monospace]">{editNode?.node_id}</span></DialogTitle>
            <DialogDescription>Update node properties. This action will produce an action receipt.</DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-xs">expected_interval_ms</Label>
              <Input
                type="number"
                value={editForm.expected_interval_ms}
                onChange={(e) => setEditForm({ ...editForm, expected_interval_ms: e.target.value })}
                className="mt-1 h-9 text-sm font-[JetBrains_Mono,monospace]"
              />
            </div>
            <div>
              <Label className="text-xs">sensor_type</Label>
              <Select value={editForm.sensor_type} onValueChange={(v) => setEditForm({ ...editForm, sensor_type: v })}>
                <SelectTrigger size="sm" className="mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sensorTypes.map((t) => (
                    <SelectItem key={t} value={t}>{sensorTypeLabels[t] || t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-xs">value_min</Label>
              <Input
                type="number"
                value={editForm.value_min}
                onChange={(e) => setEditForm({ ...editForm, value_min: e.target.value })}
                className="mt-1 h-9 text-sm font-[JetBrains_Mono,monospace]"
              />
            </div>
            <div>
              <Label className="text-xs">value_max</Label>
              <Input
                type="number"
                value={editForm.value_max}
                onChange={(e) => setEditForm({ ...editForm, value_max: e.target.value })}
                className="mt-1 h-9 text-sm font-[JetBrains_Mono,monospace]"
              />
            </div>
            <div>
              <Label className="text-xs">roc_max</Label>
              <Input
                type="number"
                step="0.1"
                value={editForm.roc_max}
                onChange={(e) => setEditForm({ ...editForm, roc_max: e.target.value })}
                className="mt-1 h-9 text-sm font-[JetBrains_Mono,monospace]"
              />
            </div>
            <div>
              <Label className="text-xs">Owned By</Label>
              <Input
                value={editForm.owned_by}
                onChange={(e) => setEditForm({ ...editForm, owned_by: e.target.value })}
                className="mt-1 h-9 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <Label className="text-xs">Notes</Label>
              <Textarea
                value={editForm.notes}
                onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
                className="mt-1 text-sm"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditNode(null)}>Cancel</Button>
            <Button onClick={handleSaveEdit}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation modal */}
      <Dialog open={!!confirmAction} onOpenChange={() => setConfirmAction(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Action</DialogTitle>
            <DialogDescription>
              You are about to{" "}
              <span style={{ fontWeight: 600 }} className="text-foreground">
                {confirmAction?.type?.toUpperCase()}
              </span>{" "}
              node{" "}
              <span className="font-[JetBrains_Mono,monospace] text-foreground">
                {confirmAction?.node_id}
              </span>
              . This action will be logged with an action receipt.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmAction(null)}>
              Cancel
            </Button>
            <Button onClick={handleConfirm}>Confirm</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Action receipt */}
      <Dialog open={!!receipt} onOpenChange={() => setReceipt(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-emerald-400">Action Receipt</DialogTitle>
            <DialogDescription>Action completed successfully.</DialogDescription>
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
                {receipt.details && (
                  <div className="contents">
                    <span className="text-muted-foreground">Details:</span>
                    <span className="text-xs">{receipt.details}</span>
                  </div>
                )}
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