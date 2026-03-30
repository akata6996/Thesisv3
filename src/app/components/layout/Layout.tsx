import React, { useState } from "react";
import { Outlet, NavLink } from "react-router";
import {
  LayoutDashboard,
  FileText,
  GitBranch,
  UserPlus,
  RotateCcw,
  Download,
  Shield,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  Clock,
  Wifi,
  Database,
  Server,
  Layers,
  ChevronDown,
  ChevronRight,
  ScrollText,
} from "lucide-react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "../ui/select";
import { useTheme } from "../../context/theme-context";
import { useApp, type TimeRange } from "../../context/app-context";
import { mockHealth } from "../../data/mock-data";

const readOnlyLinks = [
  { to: "/", label: "Dashboard Overview", icon: LayoutDashboard },
  { to: "/logs", label: "Verification Log", icon: FileText },
  { to: "/merkle", label: "Merkle & Anchoring", icon: GitBranch },
  { to: "/workspace", label: "Merkle Workspace", icon: Shield },
  { to: "/system-logs", label: "System Logs", icon: ScrollText },
];

const operatorLinks = [
  { to: "/enrollment", label: "Node Enrollment", icon: UserPlus },
  { to: "/sessions", label: "Session Reset", icon: RotateCcw },
  { to: "/exports", label: "Export Center", icon: Download },
];

function StatusDot({ ok }: { ok: boolean }) {
  return (
    <span
      className={`inline-block w-2 h-2 rounded-full ${
        ok ? "bg-emerald-400" : "bg-red-400"
      }`}
    />
  );
}

export function Layout() {
  const { theme, toggleTheme } = useTheme();
  const { timeRange, setTimeRange, globalSearch, setGlobalSearch } = useApp();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [verificationOpen, setVerificationOpen] = useState(true);
  const [operatorOpen, setOperatorOpen] = useState(true);

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors ${
      isActive
        ? "bg-accent text-accent-foreground"
        : "text-muted-foreground hover:text-foreground hover:bg-accent/50"
    }`;

  return (
    <div className="flex h-screen overflow-hidden font-[Inter,sans-serif]">
      {/* Sidebar overlay on mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 flex flex-col bg-sidebar border-r border-sidebar-border transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 py-4 border-b border-sidebar-border">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <Layers className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <div className="text-sm text-sidebar-foreground" style={{ fontWeight: 600 }}>IoT Gateway</div>
            <div className="text-xs text-muted-foreground font-[JetBrains_Mono,monospace]">v1.4.2</div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="ml-auto lg:hidden"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {/* Verification section */}
          <button
            onClick={() => setVerificationOpen(!verificationOpen)}
            className="flex items-center gap-2 w-full px-3 py-1.5 text-xs text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors"
          >
            {verificationOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            <span>Verification (Read-only)</span>
            <Badge variant="secondary" className="ml-auto text-[10px] px-1.5 py-0 bg-emerald-500/15 text-emerald-400 border-0">
              READ
            </Badge>
          </button>
          {verificationOpen && (
            <div className="space-y-0.5 ml-1">
              {readOnlyLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={navLinkClass}
                  onClick={() => setSidebarOpen(false)}
                  end={link.to === "/"}
                >
                  <link.icon className="w-4 h-4 shrink-0" />
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </div>
          )}

          <div className="h-px bg-sidebar-border my-3" />

          {/* Operator section */}
          <button
            onClick={() => setOperatorOpen(!operatorOpen)}
            className="flex items-center gap-2 w-full px-3 py-1.5 text-xs text-muted-foreground uppercase tracking-wider hover:text-foreground transition-colors"
          >
            {operatorOpen ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
            <span>Operator Tools</span>
            <Badge variant="secondary" className="ml-auto text-[10px] px-1.5 py-0 bg-amber-500/15 text-amber-400 border-0">
              WRITE
            </Badge>
          </button>
          {operatorOpen && (
            <div className="space-y-0.5 ml-1">
              {operatorLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={navLinkClass}
                  onClick={() => setSidebarOpen(false)}
                >
                  <link.icon className="w-4 h-4 shrink-0" />
                  <span>{link.label}</span>
                </NavLink>
              ))}
            </div>
          )}
        </nav>

        {/* Sidebar footer */}
        <div className="px-4 py-3 border-t border-sidebar-border">
          <div className="text-xs text-muted-foreground space-y-1">
            <div className="flex items-center gap-2">
              <StatusDot ok={mockHealth.gateway_online} />
              <span>Gateway</span>
            </div>
            <div className="flex items-center gap-2">
              <StatusDot ok={mockHealth.broker_online} />
              <span>MQTT Broker</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-2 sm:gap-3 px-3 sm:px-4 lg:px-6 py-3 border-b border-border bg-card/50 backdrop-blur-sm shrink-0">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden shrink-0"
            onClick={() => setSidebarOpen(true)}
          >
            <Menu className="w-5 h-5" />
          </Button>

          {/* System status badges */}
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <StatusBadge label="Gateway" ok={mockHealth.gateway_online} icon={<Server className="w-3 h-3" />} />
            <StatusBadge label="Broker" ok={mockHealth.broker_online} icon={<Wifi className="w-3 h-3" />} />
            <StatusBadge label="Storage" ok={mockHealth.storage_ok} icon={<Database className="w-3 h-3" />} />
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-secondary text-xs text-secondary-foreground">
              <Layers className="w-3 h-3" />
              <span>Queue: {mockHealth.anchoring_queue_size}</span>
            </div>
          </div>

          {/* Search */}
          <div className="flex-1 max-w-md ml-auto relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search node_id or session_id..."
              className="pl-9 h-8 text-sm"
            />
          </div>

          {/* Time range */}
          <div className="hidden sm:block shrink-0">
            <Select value={timeRange} onValueChange={(v) => setTimeRange(v as TimeRange)}>
              <SelectTrigger size="sm" className="w-28">
                <Clock className="w-3 h-3 mr-1" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1h">Last 1h</SelectItem>
                <SelectItem value="24h">Last 24h</SelectItem>
                <SelectItem value="7d">Last 7d</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Theme toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={toggleTheme}
            className="shrink-0"
          >
            {theme === "dark" ? (
              <Sun className="w-4 h-4" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </Button>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-3 sm:p-4 lg:p-6">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="shrink-0 px-3 sm:px-4 lg:px-6 py-2.5 border-t border-border bg-card/30">
          <p className="text-xs text-muted-foreground text-center">
            <Shield className="inline w-3 h-3 mr-1 -mt-0.5" />
            <span style={{ fontWeight: 500 }}>Trust Model Notice:</span>{" "}
            UI does not modify admitted records; enforcement occurs at gateway before persistence; blockchain anchoring is preservation-only.
          </p>
        </footer>
      </div>
    </div>
  );
}

function StatusBadge({
  label,
  ok,
  icon,
}: {
  label: string;
  ok: boolean;
  icon: React.ReactNode;
}) {
  return (
    <div
      className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs ${
        ok
          ? "bg-emerald-500/10 text-emerald-400"
          : "bg-red-500/10 text-red-400"
      }`}
    >
      {icon}
      <span>{label}</span>
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          ok ? "bg-emerald-400" : "bg-red-400"
        }`}
      />
    </div>
  );
}
