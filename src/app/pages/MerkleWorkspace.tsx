import React, { useState } from "react";
import { Shield, Upload, CheckCircle2, XCircle, AlertTriangle, Info, FileWarning, SearchX } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "../components/ui/card";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { mockBatches } from "../data/mock-data";

type ResultStatus = "MATCH" | "MISMATCH" | "BATCH_NOT_FOUND" | "TX_NOT_FOUND" | "FILE_INCOMPATIBLE" | "FILE_MISMATCH";

type VerificationResult = {
  status: ResultStatus;
  computed_root?: string;
  recorded_root?: string;
  message: string;
};

const knownBatchIds = mockBatches.map((b) => b.batch_id);
const knownTxIds = mockBatches.filter((b) => b.solana_tx_id).map((b) => b.solana_tx_id!);

export default function MerkleWorkspace() {
  const [batchId, setBatchId] = useState("");
  const [solanaTxId, setSolanaTxId] = useState("");
  const [logFile, setLogFile] = useState<File | null>(null);
  const [proofsFile, setProofsFile] = useState<File | null>(null);
  const [result, setResult] = useState<VerificationResult | null>(null);
  const [verifying, setVerifying] = useState(false);

  const handleVerify = () => {
    setVerifying(true);
    setResult(null);

    setTimeout(() => {
      // Check batch_id
      if (batchId && !knownBatchIds.includes(batchId)) {
        setResult({
          status: "BATCH_NOT_FOUND",
          message: `Batch ID "${batchId}" does not exist in local records. Verify the batch ID and try again.`,
        });
        setVerifying(false);
        return;
      }

      // Check solana tx_id
      if (solanaTxId && !knownTxIds.some((tx) => solanaTxId.includes(tx!.split("...")[0]))) {
        setResult({
          status: "TX_NOT_FOUND",
          message: `Solana transaction "${solanaTxId}" could not be located on Solana Devnet. Ensure the transaction ID is correct.`,
        });
        setVerifying(false);
        return;
      }

      // Check file incompatibility
      if (logFile && !logFile.name.match(/\.(csv|json)$/i)) {
        setResult({
          status: "FILE_INCOMPATIBLE",
          message: `File "${logFile.name}" does not match the expected format. Only CSV and JSON files are supported.`,
        });
        setVerifying(false);
        return;
      }

      if (proofsFile && !proofsFile.name.match(/\.json$/i)) {
        setResult({
          status: "FILE_INCOMPATIBLE",
          message: `File "${proofsFile.name}" does not match the expected format. Proof bundles must be JSON files.`,
        });
        setVerifying(false);
        return;
      }

      // Simulate file mismatch if a file is uploaded but name doesn't contain expected patterns
      if (logFile && !logFile.name.includes("audit") && !logFile.name.includes("log") && !logFile.name.includes("export")) {
        setResult({
          status: "FILE_MISMATCH",
          message: `File "${logFile.name}" is readable but its contents do not correspond to any known batch or log record in the system.`,
        });
        setVerifying(false);
        return;
      }

      // Success — find matching batch
      const matchBatch = batchId
        ? mockBatches.find((b) => b.batch_id === batchId)
        : mockBatches.find((b) => b.solana_tx_id && solanaTxId.includes(b.solana_tx_id.split("...")[0]));

      if (matchBatch) {
        setResult({
          status: "MATCH",
          computed_root: matchBatch.merkle_root,
          recorded_root: matchBatch.merkle_root,
          message: "Computed Merkle root matches the recorded value.",
        });
      }
      setVerifying(false);
    }, 1200);
  };

  const handleSimulateMismatch = () => {
    setVerifying(true);
    setResult(null);
    setTimeout(() => {
      setResult({
        status: "MISMATCH",
        computed_root: "1bc5d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0b1c2",
        recorded_root: "9fa3b1c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a8b9c0d1e2f3a4b5c6d7e8f9a0",
        message: "Computed Merkle root does NOT match the recorded value. Possible tampering detected.",
      });
      setVerifying(false);
    }, 1200);
  };

  const handleSimulateError = (type: "BATCH_NOT_FOUND" | "TX_NOT_FOUND" | "FILE_INCOMPATIBLE" | "FILE_MISMATCH") => {
    setResult(null);
    setVerifying(true);
    setTimeout(() => {
      const messages: Record<string, VerificationResult> = {
        BATCH_NOT_FOUND: {
          status: "BATCH_NOT_FOUND",
          message: 'Batch ID "batch-9999" does not exist in local records. Verify the batch ID and try again.',
        },
        TX_NOT_FOUND: {
          status: "TX_NOT_FOUND",
          message: 'Solana transaction "7zQm4...bR9kW" could not be located on Solana Devnet. Ensure the transaction ID is correct.',
        },
        FILE_INCOMPATIBLE: {
          status: "FILE_INCOMPATIBLE",
          message: 'File "data.xlsx" does not match the expected format or schema. Only CSV and JSON files are supported.',
        },
        FILE_MISMATCH: {
          status: "FILE_MISMATCH",
          message: 'File "unknown_export.json" is readable but its contents do not correspond to any known batch or log record in the system.',
        },
      };
      setResult(messages[type]);
      setVerifying(false);
    }, 800);
  };

  const isError = result && !["MATCH", "MISMATCH"].includes(result.status);
  const isMatch = result?.status === "MATCH";
  const isMismatch = result?.status === "MISMATCH";

  const getResultIcon = () => {
    if (isMatch) return <CheckCircle2 className="w-5 h-5 text-emerald-400" />;
    if (isMismatch) return <XCircle className="w-5 h-5 text-red-400" />;
    if (result?.status === "BATCH_NOT_FOUND" || result?.status === "TX_NOT_FOUND") return <SearchX className="w-5 h-5 text-amber-400" />;
    return <FileWarning className="w-5 h-5 text-amber-400" />;
  };

  const getResultBorderClass = () => {
    if (isMatch) return "border-emerald-500/30 bg-emerald-500/5";
    if (isMismatch) return "border-red-500/30 bg-red-500/5";
    return "border-amber-500/30 bg-amber-500/5";
  };

  const getResultBadgeClass = () => {
    if (isMatch) return "bg-emerald-500/15 text-emerald-400 border-emerald-500/30";
    if (isMismatch) return "bg-red-500/15 text-red-400 border-red-500/30";
    return "bg-amber-500/15 text-amber-400 border-amber-500/30";
  };

  const getStatusLabel = () => {
    switch (result?.status) {
      case "MATCH": return "MATCH";
      case "MISMATCH": return "MISMATCH";
      case "BATCH_NOT_FOUND": return "BATCH NOT FOUND";
      case "TX_NOT_FOUND": return "TX NOT FOUND";
      case "FILE_INCOMPATIBLE": return "FILE INCOMPATIBLE";
      case "FILE_MISMATCH": return "FILE MISMATCH";
      default: return "";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="text-[10px] px-1.5 py-0 bg-emerald-500/15 text-emerald-400 border-0">
          READ-ONLY
        </Badge>
        <h1>Merkle Verification Workspace</h1>
      </div>
      <p className="text-sm text-muted-foreground -mt-4">
        Verify the integrity of admitted records and correctness of Merkle anchoring references.
      </p>

      {/* Caution notice */}
      <div className="flex items-start gap-2 p-3 rounded-lg bg-amber-500/5 border border-amber-500/20 text-sm text-muted-foreground">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <span>
          This workspace validates the integrity of admitted records and the correctness of Merkle anchoring references.
          It does not prove sensor hardware authenticity or the physical accuracy of sensor readings.
        </span>
      </div>

      {/* Verification form */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5" />
            Verification Form
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <Label className="text-xs">batch_id</Label>
              <Input
                value={batchId}
                onChange={(e) => setBatchId(e.target.value)}
                placeholder="e.g., batch-0042"
                className="mt-1 h-9 text-sm font-[JetBrains_Mono,monospace]"
              />
            </div>
            <div>
              <Label className="text-xs">solana_tx_id (alternative)</Label>
              <Input
                value={solanaTxId}
                onChange={(e) => setSolanaTxId(e.target.value)}
                placeholder="e.g., 4vJ9N...xK3mP"
                className="mt-1 h-9 text-sm font-[JetBrains_Mono,monospace]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <Label className="text-xs">Upload Log/Export File</Label>
              <div className="mt-1 border border-dashed border-border rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors cursor-pointer">
                <input
                  type="file"
                  className="hidden"
                  id="log-file"
                  accept=".csv,.json"
                  onChange={(e) => setLogFile(e.target.files?.[0] || null)}
                />
                <label htmlFor="log-file" className="cursor-pointer">
                  <Upload className="w-6 h-6 mx-auto text-muted-foreground mb-2" />
                  <div className="text-sm text-muted-foreground">
                    {logFile ? (
                      <span className="text-foreground">{logFile.name}</span>
                    ) : (
                      "Drop log/export file or click to browse"
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    CSV or JSON
                  </div>
                </label>
              </div>
            </div>
            <div>
              <Label className="text-xs">Upload Proofs Bundle</Label>
              <div className="mt-1 border border-dashed border-border rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors cursor-pointer">
                <input
                  type="file"
                  className="hidden"
                  id="proofs-file"
                  accept=".json"
                  onChange={(e) => setProofsFile(e.target.files?.[0] || null)}
                />
                <label htmlFor="proofs-file" className="cursor-pointer">
                  <Upload className="w-6 h-6 mx-auto text-muted-foreground mb-2" />
                  <div className="text-sm text-muted-foreground">
                    {proofsFile ? (
                      <span className="text-foreground">{proofsFile.name}</span>
                    ) : (
                      "Drop inclusion proofs bundle or click to browse"
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    JSON
                  </div>
                </label>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              className="gap-1.5"
              size="sm"
              disabled={(!batchId && !solanaTxId) || verifying}
              onClick={handleVerify}
            >
              <Shield className="w-3.5 h-3.5" />
              {verifying ? "Verifying..." : "Verify Integrity"}
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs"
              disabled={verifying}
              onClick={handleSimulateMismatch}
            >
              Simulate Mismatch
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs"
              disabled={verifying}
              onClick={() => handleSimulateError("BATCH_NOT_FOUND")}
            >
              Sim: Batch Not Found
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs"
              disabled={verifying}
              onClick={() => handleSimulateError("TX_NOT_FOUND")}
            >
              Sim: TX Not Found
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs"
              disabled={verifying}
              onClick={() => handleSimulateError("FILE_INCOMPATIBLE")}
            >
              Sim: File Incompatible
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-1.5 text-xs"
              disabled={verifying}
              onClick={() => handleSimulateError("FILE_MISMATCH")}
            >
              Sim: File Mismatch
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Verification result */}
      {result && (
        <Card>
          <CardHeader className="pb-0">
            <CardTitle className="flex items-center gap-2">
              {getResultIcon()}
              Verification Result
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`p-4 rounded-lg border ${getResultBorderClass()}`}>
              <div className="flex items-center gap-2 mb-4">
                <Badge
                  variant="outline"
                  className={`font-[JetBrains_Mono,monospace] text-sm px-3 py-1 ${getResultBadgeClass()}`}
                >
                  {getStatusLabel()}
                </Badge>
                <span className="text-sm text-muted-foreground">
                  {result.message}
                </span>
              </div>

              {(isMatch || isMismatch) && result.computed_root && result.recorded_root && (
                <div className="space-y-3 text-sm">
                  <div>
                    <span className="text-xs text-muted-foreground">Computed Merkle Root:</span>
                    <div className="font-[JetBrains_Mono,monospace] text-xs mt-1 p-2 bg-background rounded border border-border break-all">
                      {result.computed_root}
                    </div>
                  </div>
                  <div>
                    <span className="text-xs text-muted-foreground">Recorded Merkle Root:</span>
                    <div className="font-[JetBrains_Mono,monospace] text-xs mt-1 p-2 bg-background rounded border border-border break-all">
                      {result.recorded_root}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* CLI instructions */}
      <Card>
        <CardHeader className="pb-0">
          <CardTitle className="flex items-center gap-2">
            <Info className="w-5 h-5" />
            CLI Verification (Alternative)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-sm text-muted-foreground space-y-3">
            <p>For offline or scripted verification, use the provided verification script:</p>
            <div className="bg-background rounded-lg border border-border p-4 font-[JetBrains_Mono,monospace] text-xs space-y-2 overflow-x-auto">
              <div className="text-muted-foreground"># 1. Download the verification script from Export Center</div>
              <div>$ chmod +x verify_merkle.sh</div>
              <div className="text-muted-foreground mt-2"># 2. Run against a batch export</div>
              <div>$ ./verify_merkle.sh --batch-id batch-0042 \</div>
              <div className="pl-6">--log-file audit_log_2026-02-24.csv \</div>
              <div className="pl-6">--proofs inclusion_proofs_batch-0042.json</div>
              <div className="text-muted-foreground mt-2"># 3. Or verify against Solana tx directly</div>
              <div>$ ./verify_merkle.sh --solana-tx 4vJ9N...xK3mP \</div>
              <div className="pl-6">--log-file audit_log_2026-02-24.csv</div>
              <div className="text-muted-foreground mt-2"># Output: MATCH or MISMATCH with computed vs recorded roots</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
