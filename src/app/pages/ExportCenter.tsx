import React, { useState } from "react";
import {
  Download,
  FileText,
  ChevronRight,
  Check,
  Package,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Checkbox } from "../components/ui/checkbox";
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
import { mockExportArtifacts, type ActionReceipt } from "../data/mock-data";
import { useApp } from "../context/app-context";

const steps = [
  "Select Nodes & Range",
  "Data Type",
  "Format",
  "Extras",
  "Generate",
];

export default function ExportCenter() {
  const { addReceipt, addSystemLog, nodes } = useApp();
  const [currentStep, setCurrentStep] = useState(0);
  const [receipt, setReceipt] = useState<ActionReceipt | null>(null);

  // Wizard state
  const [selectedNodes, setSelectedNodes] = useState<string[]>([]);
  const [dateFrom, setDateFrom] = useState("2026-02-24");
  const [dateTo, setDateTo] = useState("2026-02-24");
  const [dataType, setDataType] = useState("admitted-only");
  const [format, setFormat] = useState("csv");
  const [extras, setExtras] = useState({
    enforcement: true,
    anomalyFlags: true,
    sessionEvents: false,
  });

  const toggleNode = (nodeId: string) => {
    setSelectedNodes((prev) =>
      prev.includes(nodeId) ? prev.filter((n) => n !== nodeId) : [...prev, nodeId]
    );
  };

  const handleGenerate = () => {
    const newReceipt: ActionReceipt = {
      receipt_id: `rcpt-exp-${Date.now().toString(36)}`,
      timestamp: new Date().toISOString(),
      node_id: selectedNodes.join(", "),
      action_type: "EXPORT_GENERATED",
      details: `Format: ${format.toUpperCase()}, Type: ${dataType}, Nodes: ${selectedNodes.length}, Range: ${dateFrom} to ${dateTo}`,
    };
    addReceipt(newReceipt);
    addSystemLog({
      id: `syslog-${Date.now().toString(36)}`,
      timestamp: new Date().toISOString(),
      event_type: "EXPORT_GENERATED",
      entity: selectedNodes.join(", "),
      operator: "operator-01",
      details: `Export generated: ${format.toUpperCase()}, ${dataType}, ${selectedNodes.length} nodes, ${dateFrom} to ${dateTo}`,
    });
    setReceipt(newReceipt);
    setCurrentStep(0);
    setSelectedNodes([]);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-amber-500/15 text-amber-400 border-0">
          OPERATOR
        </Badge>
        <h1>Export & Verification Artifacts</h1>
      </div>
      <p className="text-sm text-muted-foreground -mt-4">
        Post-deployment dataset and audit exports.
      </p>

      {/* Export wizard */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="flex items-center gap-2">
            <Package className="w-5 h-5" />
            Export Wizard
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Step indicators */}
          <div className="flex items-center gap-1 mb-6 overflow-x-auto pb-2">
            {steps.map((step, i) => (
              <div key={step} className="contents">
                <button
                  onClick={() => setCurrentStep(i)}
                  className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap transition-colors ${
                    i === currentStep
                      ? "bg-primary text-primary-foreground"
                      : i < currentStep
                      ? "bg-emerald-500/15 text-emerald-400"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {i < currentStep ? (
                    <Check className="w-3 h-3" />
                  ) : (
                    <span className="w-4 h-4 rounded-full border border-current flex items-center justify-center text-[10px]">
                      {i + 1}
                    </span>
                  )}
                  {step}
                </button>
                {i < steps.length - 1 && (
                  <ChevronRight className="w-3 h-3 text-muted-foreground shrink-0" />
                )}
              </div>
            ))}
          </div>

          {/* Step content */}
          {currentStep === 0 && (
            <div className="space-y-4">
              <div>
                <Label className="text-xs mb-2 block">Select Node(s)</Label>
                <div className="flex flex-wrap gap-2">
                  {nodes.map((node) => (
                    <button
                      key={node.node_id}
                      onClick={() => toggleNode(node.node_id)}
                      className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors ${
                        selectedNodes.includes(node.node_id)
                          ? "border-blue-500/50 bg-blue-500/10 text-foreground"
                          : "border-border text-muted-foreground hover:border-border/80"
                      }`}
                    >
                      <div
                        className={`w-4 h-4 rounded border flex items-center justify-center ${
                          selectedNodes.includes(node.node_id)
                            ? "bg-blue-500 border-blue-500"
                            : "border-muted-foreground"
                        }`}
                      >
                        {selectedNodes.includes(node.node_id) && (
                          <Check className="w-3 h-3 text-white" />
                        )}
                      </div>
                      <span className="font-[JetBrains_Mono,monospace] text-xs">{node.node_id}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label className="text-xs">From Date</Label>
                  <Input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="mt-1 h-9 text-sm"
                  />
                </div>
                <div>
                  <Label className="text-xs">To Date</Label>
                  <Input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="mt-1 h-9 text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-3">
              <Label className="text-xs">Data Type</Label>
              {[
                { value: "admitted-only", label: "Admitted Records Only", desc: "Export only records that passed enforcement" },
                { value: "include-rejected", label: "Include Rejected Metadata", desc: "Include rejected packet metadata alongside admitted records" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setDataType(opt.value)}
                  className={`w-full text-left p-4 rounded-lg border transition-colors ${
                    dataType === opt.value
                      ? "border-blue-500/50 bg-blue-500/5"
                      : "border-border hover:border-border/80"
                  }`}
                >
                  <div className="text-sm" style={{ fontWeight: 500 }}>{opt.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{opt.desc}</div>
                </button>
              ))}
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-3">
              <Label className="text-xs">Export Format</Label>
              {[
                { value: "csv", label: "CSV", desc: "Comma-separated values, compatible with spreadsheet tools" },
                { value: "json", label: "JSON", desc: "Structured JSON, compatible with programmatic analysis" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => setFormat(opt.value)}
                  className={`w-full text-left p-4 rounded-lg border transition-colors ${
                    format === opt.value
                      ? "border-blue-500/50 bg-blue-500/5"
                      : "border-border hover:border-border/80"
                  }`}
                >
                  <div className="text-sm" style={{ fontWeight: 500 }}>{opt.label}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{opt.desc}</div>
                </button>
              ))}
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <Label className="text-xs">Include Extras</Label>
              {[
                { key: "enforcement" as const, label: "Include Enforcement Metadata", desc: "Layer info, rejection reasons" },
                { key: "anomalyFlags" as const, label: "Include Anomaly Flags", desc: "VALUE_OUT_OF_RANGE, RATE_OF_CHANGE_HIGH, DENSITY_ANOMALY" },
                { key: "sessionEvents" as const, label: "Include Session Events", desc: "Session start/reset/interrupt events" },
              ].map((opt) => (
                <div
                  key={opt.key}
                  className="flex items-start gap-3 p-3 rounded-lg border border-border"
                >
                  <Checkbox
                    checked={extras[opt.key]}
                    onCheckedChange={(checked) =>
                      setExtras({ ...extras, [opt.key]: !!checked })
                    }
                    className="mt-0.5"
                  />
                  <div>
                    <div className="text-sm" style={{ fontWeight: 500 }}>{opt.label}</div>
                    <div className="text-xs text-muted-foreground">{opt.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-4">
              <Label className="text-xs">Export Summary</Label>
              <div className="p-4 rounded-lg bg-muted/50 border border-border space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Nodes:</span>
                  <span className="font-[JetBrains_Mono,monospace]">
                    {selectedNodes.length > 0 ? selectedNodes.join(", ") : "None selected"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date Range:</span>
                  <span>{dateFrom} → {dateTo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Data Type:</span>
                  <span>{dataType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Format:</span>
                  <span>{format.toUpperCase()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Extras:</span>
                  <span className="text-right">
                    {Object.entries(extras)
                      .filter(([, v]) => v)
                      .map(([k]) => k)
                      .join(", ") || "None"}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between mt-6">
            <Button
              variant="outline"
              size="sm"
              disabled={currentStep === 0}
              onClick={() => setCurrentStep((s) => s - 1)}
            >
              Previous
            </Button>
            {currentStep < 4 ? (
              <Button
                size="sm"
                onClick={() => setCurrentStep((s) => s + 1)}
                disabled={currentStep === 0 && selectedNodes.length === 0}
              >
                Next
              </Button>
            ) : (
              <Button
                size="sm"
                className="gap-1.5"
                onClick={handleGenerate}
                disabled={selectedNodes.length === 0}
              >
                <Download className="w-3.5 h-3.5" />
                Generate Export
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Downloads section */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Available Downloads
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Filename</TableHead>
                <TableHead>Generated</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Checksum (SHA-256)</TableHead>
                <TableHead />
              </TableRow>
            </TableHeader>
            <TableBody>
              {mockExportArtifacts.map((artifact) => (
                <TableRow key={artifact.id}>
                  <TableCell className="text-xs" style={{ fontWeight: 500 }}>{artifact.type}</TableCell>
                  <TableCell className="font-[JetBrains_Mono,monospace] text-xs">{artifact.filename}</TableCell>
                  <TableCell className="text-xs text-muted-foreground">
                    {new Date(artifact.generated_at).toLocaleString()}
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground">{artifact.size}</TableCell>
                  <TableCell className="font-[JetBrains_Mono,monospace] text-[10px] text-muted-foreground max-w-[200px] truncate">
                    {artifact.checksum}
                  </TableCell>
                  <TableCell>
                    <Button variant="outline" size="sm" className="text-xs gap-1">
                      <Download className="w-3 h-3" />
                      Download
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          </div>
        </CardContent>
      </Card>

      {/* Action receipt modal */}
      <Dialog open={!!receipt} onOpenChange={() => setReceipt(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="text-emerald-400">Export Receipt</DialogTitle>
            <DialogDescription>Export generated successfully.</DialogDescription>
          </DialogHeader>
          {receipt && (
            <div className="space-y-2 text-sm">
              <div className="grid grid-cols-[120px_1fr] gap-2">
                <span className="text-muted-foreground">Receipt ID:</span>
                <span className="font-[JetBrains_Mono,monospace]">{receipt.receipt_id}</span>
                <span className="text-muted-foreground">Timestamp:</span>
                <span className="font-[JetBrains_Mono,monospace]">{new Date(receipt.timestamp).toLocaleString()}</span>
                <span className="text-muted-foreground">Nodes:</span>
                <span className="font-[JetBrains_Mono,monospace] text-xs">{receipt.node_id}</span>
                <span className="text-muted-foreground">Action:</span>
                <span className="font-[JetBrains_Mono,monospace]">{receipt.action_type}</span>
                <span className="text-muted-foreground">Details:</span>
                <span className="text-xs">{receipt.details}</span>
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