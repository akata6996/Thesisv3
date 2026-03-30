import React, { useState, useMemo } from "react";
import { Download, Copy, Check, ExternalLink, Info, ArrowUp, ArrowDown } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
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
} from "../components/ui/dialog";
import { mockBatches, type MerkleBatch } from "../data/mock-data";

function CopyBtn({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button onClick={(e) => { e.stopPropagation(); handleCopy(); }} className="text-muted-foreground hover:text-foreground transition-colors" title="Copy">
      {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
    </button>
  );
}

function AnchorBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    CONFIRMED: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    SUBMITTED: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    QUEUED: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  };
  return (
    <Badge variant="outline" className={`font-[JetBrains_Mono,monospace] text-[11px] ${styles[status] || ""}`}>
      {status}
    </Badge>
  );
}

type SortField = "batch_id" | "interval" | "anchored_at" | "retries";
type SortDir = "asc" | "desc";

function SortIcon({ field, activeField, dir }: { field: SortField; activeField: SortField | null; dir: SortDir }) {
  if (activeField !== field) return <ArrowDown className="w-3 h-3 text-muted-foreground/40" />;
  return dir === "asc" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />;
}

export default function MerkleAnchoring() {
  const [selectedBatch, setSelectedBatch] = useState<MerkleBatch | null>(null);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
  };

  const queuedBatches = mockBatches.filter((b) => b.anchor_status === "QUEUED" && b.retries > 0);

  const timelineBatches = useMemo(
    () => [...mockBatches].sort((a, b) => new Date(b.interval_start).getTime() - new Date(a.interval_start).getTime()),
    []
  );

  const sortedBatches = useMemo(() => {
    const list = [...mockBatches];
    if (!sortField) {
      return list.sort((a, b) => new Date(b.interval_start).getTime() - new Date(a.interval_start).getTime());
    }
    return list.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case "batch_id":
          cmp = a.batch_id.localeCompare(b.batch_id);
          break;
        case "interval":
          cmp = new Date(a.interval_start).getTime() - new Date(b.interval_start).getTime();
          break;
        case "anchored_at":
          cmp = (a.anchored_at || "").localeCompare(b.anchored_at || "");
          break;
        case "retries":
          cmp = a.retries - b.retries;
          break;
      }
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [sortField, sortDir]);

  const sortableHeaderClass = "cursor-pointer select-none hover:text-foreground transition-colors";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-emerald-500/15 text-emerald-400 border-0">
          READ-ONLY
        </Badge>
        <h1>Merkle & Anchoring Status</h1>
      </div>
      <p className="text-sm text-muted-foreground -mt-4">
        Preservation traceability — blockchain anchoring is preservation-only; does not affect admission decisions.
      </p>

      {/* Queued batch notices for retried batches */}
      {queuedBatches.map((batch) => (
        <div
          key={batch.batch_id}
          className="flex items-start gap-3 p-4 rounded-lg border border-yellow-500/30 bg-yellow-500/5"
        >
          <Info className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
          <div className="text-sm space-y-1">
            <div style={{ fontWeight: 600 }} className="text-yellow-400">
              Queued Batch — Retrying Anchoring
            </div>
            <div className="text-muted-foreground space-y-0.5">
              <div>
                <span className="text-muted-foreground">batch_id:</span>{" "}
                <span className="font-[JetBrains_Mono,monospace]">{batch.batch_id}</span>
              </div>
              <div>
                <span className="text-muted-foreground">merkle_root:</span>{" "}
                <span className="font-[JetBrains_Mono,monospace] text-xs">{batch.merkle_root.slice(0, 32)}...</span>
              </div>
              <div>
                <span className="text-muted-foreground">leaf_count:</span>{" "}
                <span className="font-[JetBrains_Mono,monospace]">{batch.leaf_count}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Retries so far:</span>{" "}
                <span className="font-[JetBrains_Mono,monospace]">{batch.retries}</span>
              </div>
              <div className="text-xs text-yellow-400 mt-1">
                Batch will continue retrying until internet connectivity is restored and anchoring succeeds.
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Info note */}
      <div className="flex items-start gap-2 p-3 rounded-lg bg-blue-500/5 border border-blue-500/20 text-sm text-muted-foreground">
        <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
        <span>
          Anchoring is preservation-only; does not affect admission decisions.
          Queued batches are retried continuously with exponential backoff until anchoring succeeds. No batch is permanently discarded.
        </span>
      </div>

      {/* Batch timeline */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle>Batch Timeline</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Timeline line */}
            <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
            <div className="space-y-4">
              {timelineBatches.map((batch) => (
                <div key={batch.batch_id} className="relative pl-10">
                  {/* Dot */}
                  <div
                    className={`absolute left-[11px] top-2 w-2.5 h-2.5 rounded-full border-2 border-background ${
                      batch.anchor_status === "CONFIRMED"
                        ? "bg-emerald-400"
                        : batch.anchor_status === "SUBMITTED"
                        ? "bg-blue-400"
                        : "bg-yellow-400"
                    }`}
                  />
                  <div
                    className="p-3 rounded-lg border border-border bg-card/50 cursor-pointer hover:bg-accent/30 transition-colors"
                    onClick={() => setSelectedBatch(batch)}
                  >
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="font-[JetBrains_Mono,monospace] text-sm" style={{ fontWeight: 500 }}>
                        {batch.batch_id}
                      </span>
                      <AnchorBadge status={batch.anchor_status} />
                      {batch.retries > 0 && (
                        <span className="text-[10px] text-muted-foreground font-[JetBrains_Mono,monospace]">
                          retries: {batch.retries}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                      <span>
                        {new Date(batch.interval_start).toLocaleTimeString()} {"\u2013"} {new Date(batch.interval_end).toLocaleTimeString()}
                      </span>
                      <span>{batch.leaf_count} leaves</span>
                      {batch.solana_tx_id && (
                        <span className="font-[JetBrains_Mono,monospace] flex items-center gap-1">
                          tx: {batch.solana_tx_id}
                          <ExternalLink className="w-3 h-3" />
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Batch table */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle>Batch List</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className={sortableHeaderClass} onClick={() => handleSort("batch_id")}>
                    <div className="flex items-center gap-1">
                      batch_id
                      <SortIcon field="batch_id" activeField={sortField} dir={sortDir} />
                    </div>
                  </TableHead>
                  <TableHead className={sortableHeaderClass} onClick={() => handleSort("interval")}>
                    <div className="flex items-center gap-1">
                      Interval
                      <SortIcon field="interval" activeField={sortField} dir={sortDir} />
                    </div>
                  </TableHead>
                  <TableHead>merkle_root</TableHead>
                  <TableHead className="text-right">Leaves</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>solana_tx_id</TableHead>
                  <TableHead className={sortableHeaderClass} onClick={() => handleSort("anchored_at")}>
                    <div className="flex items-center gap-1">
                      anchored_at
                      <SortIcon field="anchored_at" activeField={sortField} dir={sortDir} />
                    </div>
                  </TableHead>
                  <TableHead className={`text-right ${sortableHeaderClass}`} onClick={() => handleSort("retries")}>
                    <div className="flex items-center justify-end gap-1">
                      Retries
                      <SortIcon field="retries" activeField={sortField} dir={sortDir} />
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {sortedBatches.map((batch) => (
                  <TableRow
                    key={batch.batch_id}
                    className="cursor-pointer"
                    onClick={() => setSelectedBatch(batch)}
                  >
                    <TableCell className="font-[JetBrains_Mono,monospace] text-xs">{batch.batch_id}</TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(batch.interval_start).toLocaleTimeString()} {"\u2013"}{" "}
                      {new Date(batch.interval_end).toLocaleTimeString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 font-[JetBrains_Mono,monospace] text-[10px]">
                        <span className="truncate max-w-[120px]">{batch.merkle_root}</span>
                        <CopyBtn text={batch.merkle_root} />
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-[JetBrains_Mono,monospace] text-xs">{batch.leaf_count}</TableCell>
                    <TableCell><AnchorBadge status={batch.anchor_status} /></TableCell>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-xs">
                      {batch.solana_tx_id || "\u2014"}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {batch.anchored_at ? new Date(batch.anchored_at).toLocaleString() : "\u2014"}
                    </TableCell>
                    <TableCell className="text-right font-[JetBrains_Mono,monospace] text-xs">
                      {batch.retries}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Batch detail dialog */}
      <Dialog open={!!selectedBatch} onOpenChange={() => setSelectedBatch(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-[JetBrains_Mono,monospace]">
              {selectedBatch?.batch_id}
            </DialogTitle>
            <DialogDescription>Batch detail and leaf hashes</DialogDescription>
          </DialogHeader>
          {selectedBatch && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="text-xs text-muted-foreground">Status</span>
                  <div className="mt-1"><AnchorBadge status={selectedBatch.anchor_status} /></div>
                </div>
                <div>
                  <span className="text-xs text-muted-foreground">Leaf Count</span>
                  <div className="mt-1 font-[JetBrains_Mono,monospace]">{selectedBatch.leaf_count}</div>
                </div>
                <div className="col-span-2">
                  <span className="text-xs text-muted-foreground">Merkle Root</span>
                  <div className="mt-1 font-[JetBrains_Mono,monospace] text-xs break-all flex items-start gap-1">
                    {selectedBatch.merkle_root}
                    <CopyBtn text={selectedBatch.merkle_root} />
                  </div>
                </div>
                {selectedBatch.solana_tx_id && (
                  <div className="col-span-2">
                    <span className="text-xs text-muted-foreground">Solana TX ID</span>
                    <div className="mt-1 font-[JetBrains_Mono,monospace] text-xs flex items-center gap-1">
                      {selectedBatch.solana_tx_id}
                      <CopyBtn text={selectedBatch.solana_tx_id} />
                    </div>
                  </div>
                )}
                {selectedBatch.retries > 0 && selectedBatch.anchor_status === "QUEUED" && (
                  <div className="col-span-2">
                    <span className="text-xs text-yellow-400">Retry Info</span>
                    <div className="mt-1 text-sm text-yellow-400">
                      {selectedBatch.retries} retries so far. Batch will continue retrying until anchoring succeeds.
                    </div>
                  </div>
                )}
              </div>

              <div>
                <span className="text-xs text-muted-foreground">Sample Leaf Hashes</span>
                <div className="mt-1 space-y-1">
                  {selectedBatch.leaves.map((leaf, i) => (
                    <div key={i} className="flex items-center gap-1 font-[JetBrains_Mono,monospace] text-[10px] bg-muted/50 rounded px-2 py-1">
                      <span className="text-muted-foreground mr-1">{i}:</span>
                      <span className="truncate">{leaf}</span>
                      <CopyBtn text={leaf} />
                    </div>
                  ))}
                </div>
              </div>

              <Button variant="outline" size="sm" className="w-full gap-2 text-xs">
                <Download className="w-3.5 h-3.5" />
                Download Inclusion Proofs Bundle
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}