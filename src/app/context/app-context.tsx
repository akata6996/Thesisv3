import React, { createContext, useContext, useState, type ReactNode } from "react";
import {
  type ActionReceipt,
  type SystemLogEntry,
  type NodeRecord,
  initialSystemLogs,
  mockNodes as initialNodes,
} from "../data/mock-data";

export type TimeRange = "1h" | "24h" | "7d" | "custom";

interface AppContextType {
  timeRange: TimeRange;
  setTimeRange: (r: TimeRange) => void;
  globalSearch: string;
  setGlobalSearch: (s: string) => void;
  receipts: ActionReceipt[];
  addReceipt: (r: ActionReceipt) => void;
  latestReceipt: ActionReceipt | null;
  clearLatestReceipt: () => void;
  systemLogs: SystemLogEntry[];
  addSystemLog: (log: SystemLogEntry) => void;
  nodes: NodeRecord[];
  setNodes: React.Dispatch<React.SetStateAction<NodeRecord[]>>;
}

const AppContext = createContext<AppContextType>({
  timeRange: "24h",
  setTimeRange: () => {},
  globalSearch: "",
  setGlobalSearch: () => {},
  receipts: [],
  addReceipt: () => {},
  latestReceipt: null,
  clearLatestReceipt: () => {},
  systemLogs: [],
  addSystemLog: () => {},
  nodes: [],
  setNodes: () => {},
});

export function AppProvider({ children }: { children: ReactNode }) {
  const [timeRange, setTimeRange] = useState<TimeRange>("24h");
  const [globalSearch, setGlobalSearch] = useState("");
  const [receipts, setReceipts] = useState<ActionReceipt[]>([]);
  const [latestReceipt, setLatestReceipt] = useState<ActionReceipt | null>(null);
  const [systemLogs, setSystemLogs] = useState<SystemLogEntry[]>([...initialSystemLogs]);
  const [nodes, setNodes] = useState<NodeRecord[]>([...initialNodes]);

  const addReceipt = (r: ActionReceipt) => {
    setReceipts((prev) => [r, ...prev]);
    setLatestReceipt(r);
  };

  const clearLatestReceipt = () => setLatestReceipt(null);

  const addSystemLog = (log: SystemLogEntry) => {
    setSystemLogs((prev) => [log, ...prev]);
  };

  return (
    <AppContext.Provider
      value={{
        timeRange,
        setTimeRange,
        globalSearch,
        setGlobalSearch,
        receipts,
        addReceipt,
        latestReceipt,
        clearLatestReceipt,
        systemLogs,
        addSystemLog,
        nodes,
        setNodes,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
