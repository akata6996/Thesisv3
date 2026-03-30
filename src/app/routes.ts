import { createBrowserRouter } from "react-router";
import { Layout } from "./components/layout/Layout";
import DashboardOverview from "./pages/DashboardOverview";
import VerificationLogViewer from "./pages/VerificationLogViewer";
import MerkleAnchoring from "./pages/MerkleAnchoring";
import NodeEnrollment from "./pages/NodeEnrollment";
import SessionReset from "./pages/SessionReset";
import ExportCenter from "./pages/ExportCenter";
import MerkleWorkspace from "./pages/MerkleWorkspace";
import SystemLogs from "./pages/SystemLogs";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: DashboardOverview },
      { path: "logs", Component: VerificationLogViewer },
      { path: "merkle", Component: MerkleAnchoring },
      { path: "enrollment", Component: NodeEnrollment },
      { path: "sessions", Component: SessionReset },
      { path: "exports", Component: ExportCenter },
      { path: "workspace", Component: MerkleWorkspace },
      { path: "system-logs", Component: SystemLogs },
    ],
  },
]);
