import React, { useState, useMemo } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Cpu,
  Anchor,
  Search,
  HelpCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Input } from "../components/ui/input";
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
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "../components/ui/tooltip";
import { mockBatches } from "../data/mock-data";
import { useApp } from "../context/app-context";

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    ACTIVE: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    INTERRUPTED: "bg-red-500/15 text-red-400 border-red-500/30",
    ENROLLED: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    SUSPENDED: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    CONCLUDED: "bg-violet-500/15 text-violet-400 border-violet-500/30",
    CONFIRMED: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    SUBMITTED: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    QUEUED: "bg-yellow-500/15 text-yellow-400 border-yellow-500/30",
  };
  return (
    <Badge
      variant="outline"
      className={`font-[JetBrains_Mono,monospace] text-[11px] ${styles[status] || ""}`}
    >
      {status}
    </Badge>
  );
}

function HelpTip({ text, side = "top" }: { text: string; side?: "top" | "bottom" | "left" | "right" }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <HelpCircle className="w-3 h-3 text-muted-foreground hover:text-foreground transition-colors cursor-help inline-block shrink-0" />
      </TooltipTrigger>
      <TooltipContent side={side} className="max-w-[250px]">
        {text}
      </TooltipContent>
    </Tooltip>
  );
}

type FilterType = "ALL" | "ACTIVE" | "INTERRUPTED" | "CONCLUDED";

export default function DashboardOverview() {
  const { globalSearch, timeRange, nodes } = useApp();
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [nodeSearch, setNodeSearch] = useState("");

  const searchTerm = globalSearch || nodeSearch;

  const filteredNodes = useMemo(() => {
    const now = new Date("2026-02-24T15:30:00Z"); // Current reference time
    let timeThreshold: Date | null = null;

    if (timeRange === "1h") {
      timeThreshold = new Date(now.getTime() - 60 * 60 * 1000);
    } else if (timeRange === "24h") {
      timeThreshold = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    } else if (timeRange === "7d") {
      timeThreshold = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    }

    return nodes.filter((n) => {
      const matchFilter =
        filter === "ALL" ||
        (filter === "CONCLUDED" ? n.status === "CONCLUDED" : n.session_status === filter);
      const matchSearch =
        !searchTerm ||
        n.node_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.session_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        n.owned_by.toLowerCase().includes(searchTerm.toLowerCase());
      const matchTime =
        !timeThreshold || new Date(n.last_seen).getTime() >= timeThreshold.getTime();
      return matchFilter && matchSearch && matchTime;
    });
  }, [nodes, filter, searchTerm, timeRange]);

  const totalEnrolled = nodes.filter((n) => n.status === "ENROLLED").length;
  const activeSessions = nodes.filter((n) => n.session_status === "ACTIVE").length;
  const interruptedSessions = nodes.filter((n) => n.session_status === "INTERRUPTED").length;
  const concludedNodes = nodes.filter((n) => n.status === "CONCLUDED").length;
  const admittedCount = nodes.reduce((sum, n) => sum + n.admitted_count, 0);
  const rejectedCount = nodes.reduce((sum, n) => sum + n.rejected_count, 0);

  const latestBatch = [...mockBatches].sort(
    (a, b) => new Date(b.interval_end).getTime() - new Date(a.interval_end).getTime()
  )[0];

  const summaryCards = [
    { label: "Enrolled Nodes", value: totalEnrolled, icon: Cpu, color: "text-blue-400" },
    { label: "Active Nodes", value: activeSessions, icon: Activity, color: "text-emerald-400" },
    { label: "Interrupted Nodes", value: interruptedSessions, icon: AlertTriangle, color: "text-red-400" },
    { label: "Concluded Nodes", value: concludedNodes, icon: CheckCircle2, color: "text-violet-400" },
    { label: "Admitted Packets", value: admittedCount.toLocaleString(), icon: CheckCircle2, color: "text-emerald-400" },
    { label: "Rejected Packets", value: rejectedCount, icon: XCircle, color: "text-red-400" },
    { label: "Latest Anchor", value: latestBatch?.anchor_status || "\u2014", icon: Anchor, color: "text-blue-400" },
  ];

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-emerald-500/15 text-emerald-400 border-0">
          READ-ONLY
        </Badge>
        <h1>Dashboard Overview</h1>
      </div>
      <p className="text-sm text-muted-foreground -mt-4">
        Runtime observability — no state-changing operations on this page.
      </p>

      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-7 gap-3">
        {summaryCards.map((c) => (
          <Card key={c.label} className="gap-3 py-4">
            <CardContent className="px-4 py-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">{c.label}</span>
                <c.icon className={`w-4 h-4 ${c.color}`} />
              </div>
              <div className="text-2xl font-[JetBrains_Mono,monospace]" style={{ fontWeight: 600 }}>{c.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Filters */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle>Node Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-center gap-2 mb-4">
            <div className="flex gap-1 flex-wrap">
              {(["ALL", "ACTIVE", "INTERRUPTED", "CONCLUDED"] as FilterType[]).map((f) => (
                <Button
                  key={f}
                  variant={filter === f ? "default" : "outline"}
                  size="sm"
                  onClick={() => setFilter(f)}
                  className="text-xs"
                >
                  {f}
                </Button>
              ))}
            </div>
            <div className="relative ml-auto w-full sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                value={nodeSearch}
                onChange={(e) => setNodeSearch(e.target.value)}
                placeholder="Filter by node_id..."
                className="pl-8 h-8 text-sm"
              />
            </div>
          </div>

          {/* Node table */}
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>node_id</TableHead>
                  <TableHead>Owned By</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Session</TableHead>
                  <TableHead className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <HelpTip text="The most recent sequence number received from the node. Tracks data continuity and detects gaps." />
                      <span>last_seq</span>
                    </div>
                  </TableHead>
                  <TableHead>
                    <div className="flex items-center gap-1">
                      <span>last_seen</span>
                      <HelpTip text="The timestamp of the most recent packet received from this node. Used for liveness monitoring." />
                    </div>
                  </TableHead>
                  <TableHead className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <HelpTip text="The expected time interval (in milliseconds) between consecutive data packets from this node." />
                      <span>interval_ms</span>
                    </div>
                  </TableHead>
                  <TableHead className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <HelpTip text="Total number of packets that passed all enforcement layer checks and were admitted to the verified log." />
                      <span>Admitted</span>
                    </div>
                  </TableHead>
                  <TableHead className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <HelpTip text="Total number of packets rejected by enforcement layers. Rejection reasons are always enforcement violations, never anomaly flags." />
                      <span>Rejected</span>
                    </div>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredNodes.map((node) => (
                  <TableRow key={node.node_id}>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-xs">
                      {node.node_id}
                    </TableCell>
                    <TableCell className="text-xs">
                      {node.owned_by}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={node.status} />
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-col gap-1">
                        <StatusBadge status={node.session_status} />
                        {node.session_status === "INTERRUPTED" && node.last_disconnect && (
                          <span className="text-[10px] text-red-400">
                            Disc: {new Date(node.last_disconnect).toLocaleTimeString()}
                          </span>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-right font-[JetBrains_Mono,monospace] text-xs">
                      {node.last_seq.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground">
                      {new Date(node.last_seen).toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-[JetBrains_Mono,monospace] text-xs">
                      {node.expected_interval_ms}
                    </TableCell>
                    <TableCell className="text-right font-[JetBrains_Mono,monospace] text-xs text-emerald-400">
                      {node.admitted_count.toLocaleString()}
                    </TableCell>
                    <TableCell className="text-right font-[JetBrains_Mono,monospace] text-xs text-red-400">
                      {node.rejected_count}
                    </TableCell>
                  </TableRow>
                ))}
                {filteredNodes.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={9} className="text-center py-8 text-muted-foreground">
                      No nodes match the current filter or time range.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
