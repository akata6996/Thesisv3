import React, { useState, useMemo } from "react";
import { Search, ScrollText } from "lucide-react";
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
import { useApp } from "../context/app-context";

function EventTypeBadge({ type }: { type: string }) {
  const styles: Record<string, string> = {
    NODE_ENROLLED: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    NODE_SUSPENDED: "bg-orange-500/15 text-orange-400 border-orange-500/30",
    NODE_REACTIVATED: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    NODE_CONCLUDED: "bg-violet-500/15 text-violet-400 border-violet-500/30",
    NODE_EDITED: "bg-cyan-500/15 text-cyan-400 border-cyan-500/30",
    SESSION_RESET: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    EXPORT_GENERATED: "bg-indigo-500/15 text-indigo-400 border-indigo-500/30",
  };
  return (
    <Badge
      variant="outline"
      className={`font-[JetBrains_Mono,monospace] text-[10px] ${styles[type] || "bg-muted text-muted-foreground border-border"}`}
    >
      {type}
    </Badge>
  );
}

export default function SystemLogs() {
  const { systemLogs } = useApp();
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const perPage = 15;

  const sorted = useMemo(
    () =>
      [...systemLogs].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      ),
    [systemLogs]
  );

  const filtered = useMemo(
    () =>
      sorted.filter((log) => {
        if (!search) return true;
        const term = search.toLowerCase();
        return (
          log.entity.toLowerCase().includes(term) ||
          log.event_type.toLowerCase().includes(term) ||
          log.operator.toLowerCase().includes(term) ||
          log.details.toLowerCase().includes(term)
        );
      }),
    [sorted, search]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const paginated = filtered.slice((page - 1) * perPage, page * perPage);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-emerald-500/15 text-emerald-400 border-0">
          READ-ONLY
        </Badge>
        <h1>System Logs</h1>
      </div>
      <p className="text-sm text-muted-foreground -mt-4">
        Chronological, append-only log of all significant system events. Entries cannot be edited or deleted.
      </p>

      <Card>
        <CardHeader className="pb-0 flex-row items-center justify-between flex-wrap gap-2">
          <CardTitle className="flex items-center gap-2">
            <ScrollText className="w-5 h-5" />
            Event Log
          </CardTitle>
          <div className="text-xs text-muted-foreground">
            {filtered.length} event{filtered.length !== 1 ? "s" : ""}
          </div>
        </CardHeader>
        <CardContent>
          <div className="mb-4">
            <div className="relative w-full sm:w-72">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <Input
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
                placeholder="Search events..."
                className="pl-8 h-8 text-sm"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Event Type</TableHead>
                  <TableHead>Entity</TableHead>
                  <TableHead>Operator</TableHead>
                  <TableHead>Details</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginated.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {new Date(log.timestamp).toLocaleString()}
                    </TableCell>
                    <TableCell>
                      <EventTypeBadge type={log.event_type} />
                    </TableCell>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-xs">
                      {log.entity}
                    </TableCell>
                    <TableCell className="font-[JetBrains_Mono,monospace] text-xs text-muted-foreground">
                      {log.operator}
                    </TableCell>
                    <TableCell className="text-xs max-w-[400px]">
                      {log.details}
                    </TableCell>
                  </TableRow>
                ))}
                {paginated.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-8 text-muted-foreground">
                      No system log entries found.
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          {/* Pagination */}
          {filtered.length > perPage && (
            <div className="flex flex-col sm:flex-row items-center justify-between mt-4 text-sm text-muted-foreground gap-2">
              <span>
                Showing {(page - 1) * perPage + 1}{"\u2013"}{Math.min(page * perPage, filtered.length)} of {filtered.length}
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
          )}
        </CardContent>
      </Card>
    </div>
  );
}