import React, { useState, useMemo } from "react";
import { Copy, Check, ChevronDown, ChevronRight, Download, Search, ArrowUp, ArrowDown, HelpCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../components/ui/table";
import {
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "../components/ui/tooltip";
import { mockLogEntries, type LogEntry } from "../data/mock-data";

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };
  return (
    <button
      onClick={(e) => { e.stopPropagation(); handleCopy(); }}
      className="inline-flex items-center text-muted-foreground hover:text-foreground transition-colors"
      title="Copy to clipboard"
    >
      {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
    </button>
  );
}

function AdmissionBadge({ admission }: { admission: "ACCEPT" | "REJECT" }) {
  return (
    <Badge
      variant="outline"
      className={`font-[JetBrains_Mono,monospace] text-[11px] ${
        admission === "ACCEPT"
          ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
          : "bg-red-500/15 text-red-400 border-red-500/30"
      }`}
    >
      {admission}
    </Badge>
  );
}

function RowDetail({ entry }: { entry: LogEntry }) {
  const isReject = entry.admission === "REJECT";
  return (
    <TableRow>
      <TableCell colSpan={10} className={`p-4 ${isReject ? "bg-red-500/5" : "bg-muted/30"}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <h4 className="text-xs text-muted-foreground mb-2" style={{ fontWeight: 600 }}>Full Payload</h4>
            <pre className="text-xs bg-background rounded-lg p-3 overflow-auto font-[JetBrains_Mono,monospace] border border-border">
              {JSON.stringify(entry.payload, null, 2)}
            </pre>
          </div>
          <div className="space-y-3">
            <div>
              <h4 className="text-xs text-muted-foreground mb-1" style={{ fontWeight: 600 }}>Enforcement Metadata</h4>
              <div className="text-xs space-y-1">
                <div className="flex gap-2">
                  <span className="text-muted-foreground w-36">Admission:</span>
                  <AdmissionBadge admission={entry.admission} />
                </div>
                {isReject && entry.rejection_id && (
                  <div className="flex gap-2">
                    <span className="text-muted-foreground w-36">Rejection ID:</span>
                    <span className="font-[JetBrains_Mono,monospace] text-red-400">{entry.rejection_id}</span>
                  </div>
                )}
                <div className="flex gap-2">
                  <span className="text-muted-foreground w-36">Rejection Reason:</span>
                  <span className="font-[JetBrains_Mono,monospace]">{entry.rejection_reason || "\u2014"}</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-muted-foreground w-36">Layer Failed:</span>
                  <span className="font-[JetBrains_Mono,monospace]">{entry.enforcement_layer_failed || "\u2014"}</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-muted-foreground w-36">Anomaly Flags:</span>
                  <span className="font-[JetBrains_Mono,monospace]">
                    {entry.anomaly_flags.length > 0 ? entry.anomaly_flags.join(", ") : "\u2014"}
                  </span>
                </div>
                <div className="flex gap-2">
                  <span className="text-muted-foreground w-36">Owned By:</span>
                  <span>{entry.owned_by}</span>
                </div>
              </div>
            </div>
            {isReject ? (
              <div>
                <h4 className="text-xs text-muted-foreground mb-1" style={{ fontWeight: 600 }}>Hash Chain</h4>
                <p className="text-xs text-muted-foreground italic">
                  Rejected packets are stored in a separate rejection log (Table 3.8) and do not participate in the hash-linked verification chain.
                </p>
              </div>
            ) : (
              <div>
                <h4 className="text-xs text-muted-foreground mb-1" style={{ fontWeight: 600 }}>Hash Chain</h4>
                <div className="text-xs space-y-1 font-[JetBrains_Mono,monospace]">
                  <div className="flex items-center gap-1">
                    <span className="text-muted-foreground">prev:</span>
                    <span className="truncate max-w-[280px]">{entry.prev_hash}</span>
                    <CopyButton text={entry.prev_hash} />
                  </div>
                  <div className="flex items-center gap-1">
                    <span className="text-muted-foreground">curr:</span>
                    <span className="truncate max-w-[280px]">{entry.curr_hash}</span>
                    <CopyButton text={entry.curr_hash} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </TableCell>
    </TableRow>
  );
}

type SortField = "node_id" | "seq_num" | "rejection_reason" | "anomaly_flags" | "gateway_arrival";
type SortDir = "asc" | "desc";

function SortIcon({ field, activeField, dir }: { field: SortField; activeField: SortField | null; dir: SortDir }) {
  if (activeField !== field) return <ArrowDown className="w-3 h-3 text-muted-foreground/40" />;
  return dir === "asc" ? <ArrowUp className="w-3 h-3" /> : <ArrowDown className="w-3 h-3" />;
}

export default function VerificationLogViewer() {
  const [expandedRow, setExpandedRow] = useState<string | null>(null);
  const [admissionFilter, setAdmissionFilter] = useState<"ALL" | "ACCEPT" | "REJECT">("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [sortField, setSortField] = useState<SortField | null>(null);
  const [sortDir, setSortDir] = useState<SortDir>("asc");
  const perPage = 10;

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
    setPage(1);
  };

  const filtered = useMemo(() => {
    let result = mockLogEntries.filter((e) => {
      const matchAdmission = admissionFilter === "ALL" || e.admission === admissionFilter;
      const matchSearch =
        !searchInput ||
        e.node_id.toLowerCase().includes(searchInput.toLowerCase()) ||
        e.owned_by.toLowerCase().includes(searchInput.toLowerCase());
      return matchAdmission && matchSearch;
    });

    if (sortField) {
      result = [...result].sort((a, b) => {
        let cmp = 0;
        switch (sortField) {
          case "node_id":
            cmp = a.node_id.localeCompare(b.node_id);
            break;
          case "seq_num":
            cmp = a.seq_num - b.seq_num;
            break;
          case "rejection_reason":
            cmp = (a.rejection_reason || "").localeCompare(b.rejection_reason || "");
            break;
          case "anomaly_flags":
            cmp = a.anomaly_flags.join(",").localeCompare(b.anomaly_flags.join(","));
            break;
          case "gateway_arrival":
            cmp = new Date(a.timestamp_gateway_arrival).getTime() - new Date(b.timestamp_gateway_arrival).getTime();
            break;
        }
        return sortDir === "asc" ? cmp : -cmp;
      });
    }

    return result;
  }, [admissionFilter, searchInput, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  const handleExportCsv = () => {
    const headers = [
      "record_id", "node_id", "owned_by", "session_id", "timestamp_device",
      "timestamp_gateway_arrival", "seq_num", "sensor_value", "admission",
      "rejection_reason", "enforcement_layer_failed", "anomaly_flags",
      "rejection_id", "prev_hash", "curr_hash",
    ];
    const csvRows = [headers.join(",")];
    filtered.forEach((e) => {
      const isReject = e.admission === "REJECT";
      csvRows.push([
        e.record_id, e.node_id, e.owned_by, e.session_id, e.timestamp_device,
        e.timestamp_gateway_arrival, e.seq_num, e.sensor_value, e.admission,
        e.rejection_reason || "", e.enforcement_layer_failed || "",
        e.anomaly_flags.join(";"),
        isReject ? (e.rejection_id || "") : "",
        isReject ? "" : e.prev_hash,
        isReject ? "" : e.curr_hash,
      ].join(","));
    });
    const blob = new Blob([csvRows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `verification_log_export_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const sortableHeaderClass = "cursor-pointer select-none hover:text-foreground transition-colors";

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-emerald-500/15 text-emerald-400 border-0">
          READ-ONLY
        </Badge>
        <h1>Verification Log Viewer</h1>
      </div>
      <p className="text-sm text-muted-foreground -mt-4">
        Unified view of admitted records (hash-chained) and rejected packets. Underlying storage is separate; this is a combined read-only view.
      </p>

      <Card>
        <CardHeader className="pb-0 flex-row items-center justify-between flex-wrap gap-2">
          <CardTitle>Log Entries</CardTitle>
          <Button variant="outline" size="sm" onClick={handleExportCsv} className="text-xs gap-1.5">
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </Button>
        </CardHeader>
        <CardContent>
          {/* Filters */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <div className="flex gap-1">
              {(["ALL", "ACCEPT", "REJECT"] as const).map((f) => (
                <Button
                  key={f}
                  variant={admissionFilter === f ? "default" : "outline"}
                  size="sm"
                  onClick={() => { setAdmissionFilter(f); setPage(1); }}
                  className="text-xs"
                >
                  {f}
                </Button>
              ))}
            </div>
            <div className="relative ml-auto w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                value={searchInput}
                onChange={(e) => { setSearchInput(e.target.value); setPage(1); }}
                placeholder="Search by node_id or owner..."
                className="pl-8 h-8 text-sm"
              />
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-8" />
                  <TableHead>record_id</TableHead>
                  <TableHead
                    className={sortableHeaderClass}
                    onClick={() => handleSort("node_id")}
                  >
                    <div className="flex items-center gap-1">
                      node_id
                      <SortIcon field="node_id" activeField={sortField} dir={sortDir} />
                    </div>
                  </TableHead>
                  <TableHead
                    className={sortableHeaderClass}
                    onClick={() => handleSort("seq_num")}
                  >
                    <div className="flex items-center gap-1">
                      seq
                      <SortIcon field="seq_num" activeField={sortField} dir={sortDir} />
                    </div>
                  </TableHead>
                  <TableHead>sensor_value</TableHead>
                  <TableHead>Admission</TableHead>
                  <TableHead
                    className={sortableHeaderClass}
                    onClick={() => handleSort("rejection_reason")}
                  >
                    <div className="flex items-center gap-1">
                      rejection_reason
                      <SortIcon field="rejection_reason" activeField={sortField} dir={sortDir} />
                    </div>
                  </TableHead>
                  <TableHead
                    className={sortableHeaderClass}
                    onClick={() => handleSort("anomaly_flags")}
                  >
                    <div className="flex items-center gap-1">
                      anomaly_flags
                      <SortIcon field="anomaly_flags" activeField={sortField} dir={sortDir} />
                    </div>
                  </TableHead>
                  {admissionFilter === "REJECT" ? (
                    <TableHead>
                      <div className="flex items-center gap-1">
                        rejection_id
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="w-3 h-3 text-muted-foreground hover:text-foreground transition-colors cursor-help inline-block shrink-0" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-[260px]">
                            Primary key from the rejection log (Table 3.8). Rejected packets are stored separately and are not hash-linked.
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </TableHead>
                  ) : (
                    <TableHead>
                      <div className="flex items-center gap-1">
                        curr_hash
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="w-3 h-3 text-muted-foreground hover:text-foreground transition-colors cursor-help inline-block shrink-0" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-[260px]">
                            Hash values apply only to admitted records. Rejected packets are stored separately and are not hash-linked.
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </TableHead>
                  )}
                  <TableHead
                    className={sortableHeaderClass}
                    onClick={() => handleSort("gateway_arrival")}
                  >
                    <div className="flex items-center gap-1">
                      gateway_arrival
                      <SortIcon field="gateway_arrival" activeField={sortField} dir={sortDir} />
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.flatMap((entry) => {
                  const isReject = entry.admission === "REJECT";
                  const rows = [
                    <TableRow
                      key={entry.record_id}
                      className={`cursor-pointer ${isReject ? "bg-red-500/[0.04] hover:bg-red-500/[0.08]" : ""}`}
                      onClick={() =>
                        setExpandedRow(expandedRow === entry.record_id ? null : entry.record_id)
                      }
                    >
                      <TableCell>
                        {expandedRow === entry.record_id ? (
                          <ChevronDown className="w-4 h-4 text-muted-foreground" />
                        ) : (
                          <ChevronRight className="w-4 h-4 text-muted-foreground" />
                        )}
                      </TableCell>
                      <TableCell className="font-[JetBrains_Mono,monospace] text-xs">
                        {entry.record_id}
                      </TableCell>
                      <TableCell className="font-[JetBrains_Mono,monospace] text-xs">
                        {entry.node_id}
                      </TableCell>
                      <TableCell className="font-[JetBrains_Mono,monospace] text-xs text-right">
                        {entry.seq_num}
                      </TableCell>
                      <TableCell className="font-[JetBrains_Mono,monospace] text-xs text-right">
                        {entry.sensor_value}
                      </TableCell>
                      <TableCell>
                        <AdmissionBadge admission={entry.admission} />
                      </TableCell>
                      <TableCell className="font-[JetBrains_Mono,monospace] text-xs text-red-400">
                        {entry.rejection_reason || "\u2014"}
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {entry.anomaly_flags.length > 0
                            ? entry.anomaly_flags.map((flag) => (
                                <Badge
                                  key={flag}
                                  variant="outline"
                                  className="text-[10px] bg-yellow-500/10 text-yellow-400 border-yellow-500/20"
                                >
                                  {flag}
                                </Badge>
                              ))
                            : <span className="text-xs text-muted-foreground">{"\u2014"}</span>}
                        </div>
                      </TableCell>
                      <TableCell>
                        {admissionFilter === "REJECT" ? (
                          <span className="font-[JetBrains_Mono,monospace] text-[10px] text-red-400">
                            {entry.rejection_id || "\u2014"}
                          </span>
                        ) : isReject ? (
                          <span className="text-xs text-muted-foreground/50 italic">{"\u2014"}</span>
                        ) : (
                          <div className="flex items-center gap-1 font-[JetBrains_Mono,monospace] text-[10px]">
                            <span className="truncate max-w-[100px]">{entry.curr_hash}</span>
                            <CopyButton text={entry.curr_hash} />
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-xs text-muted-foreground">
                        {new Date(entry.timestamp_gateway_arrival).toLocaleTimeString()}
                      </TableCell>
                    </TableRow>,
                  ];
                  if (expandedRow === entry.record_id) {
                    rows.push(<RowDetail key={`${entry.record_id}-detail`} entry={entry} />);
                  }
                  return rows;
                })}
                {paginated.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={10} className="text-center py-8 text-muted-foreground">
                      No log entries match the current filter.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          <div className="flex flex-col sm:flex-row items-center justify-between mt-4 text-sm text-muted-foreground gap-2">
            <span>
              Showing {filtered.length > 0 ? (page - 1) * perPage + 1 : 0}{"\u2013"}{Math.min(page * perPage, filtered.length)} of {filtered.length}
            </span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => p + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}