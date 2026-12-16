import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { RefreshCw, Router, Wifi, Wallet, Activity, AlertCircle, CheckCircle2, Search } from "lucide-react";
import { PageHeader, Panel, StatCard, EmptyState, StatusBadge } from "../components/ui";
import type { AppSettings, ScanResult, DeviceRecord, DataBalance } from "@shared/types";

export default function Dashboard({ settings }: { settings: AppSettings | null }) {
  const [scanning, setScanning] = useState(false);
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [devices, setDevices] = useState<DeviceRecord[]>([]);
  const [balance, setBalance] = useState<DataBalance | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    try {
      const [d, b] = await Promise.all([window.mifi.devices.list(), window.mifi.balance.getLatest()]);
      setDevices(d);
      setBalance(b);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  useEffect(() => {
    void load();
  }, []);

  useEffect(() => {
    if (settings?.autoScanOnStartup) {
      void runScan();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settings?.autoScanOnStartup]);

  const runScan = async () => {
    setScanning(true);
    setError(null);
    try {
      const result = await window.mifi.discovery.scan({
        manualGateway: settings?.manualGateway,
        timeoutMs: settings?.scanTimeoutMs ?? 2500
      });
      setScanResult(result);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setScanning(false);
    }
  };

  const candidateCount = scanResult?.candidates.length ?? 0;
  const identifiedCount = scanResult?.candidates.filter((c) => c.confidence >= 50).length ?? 0;
  const lastDevice = devices[0];

  return (
    <div>
      <PageHeader
        title="Dashboard"
        description="Scan your local network and USB interfaces for compatible MiFi devices. MiFi Connect only reports what it can actually detect."
        action={
          <button className="btn btn-primary" onClick={runScan} disabled={scanning}>
            <RefreshCw className={`w-4 h-4 ${scanning ? "animate-spin" : ""}`} />
            {scanning ? "Scanning..." : "Scan for devices"}
          </button>
        }
      />

      {error && (
        <div className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 text-red-800 text-sm flex items-start gap-2">
          <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
          <div>{error}</div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-6">
        <StatCard
          label="Detected candidates"
          value={scanResult ? String(candidateCount) : "—"}
          detail={scanResult ? `From ${scanResult.interfaces.length} active interface(s)` : "Run a scan to discover devices"}
          icon={<Search className="w-5 h-5" />}
        />
        <StatCard
          label="Likely MiFi devices"
          value={scanResult ? String(identifiedCount) : "—"}
          detail="Based on response fingerprint evidence"
          icon={<Router className="w-5 h-5" />}
          tone={identifiedCount > 0 ? "success" : "default"}
        />
        <StatCard
          label="Saved devices"
          value={String(devices.length)}
          detail={lastDevice ? `Last seen: ${new Date(lastDevice.lastSeenAt).toLocaleString()}` : "No devices saved yet"}
          icon={<Wifi className="w-5 h-5" />}
        />
        <StatCard
          label="Data balance"
          value={balance?.remainingText ?? (balance ? "Unavailable" : "—")}
          detail={balance ? `Source: ${balance.source} • ${new Date(balance.retrievedAt).toLocaleString()}` : "No balance record"}
          icon={<Wallet className="w-5 h-5" />}
          tone={balance?.remainingText ? "success" : "default"}
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <Panel className="xl:col-span-2 p-5">
          <div className="flex items-center justify-between gap-4 mb-4">
            <div>
              <h2 className="text-base font-semibold">Discovery results</h2>
              <p className="text-sm text-[var(--muted)]">Candidates found on local network gateways or USB. A response does not guarantee full control support.</p>
            </div>
            {scanResult && <StatusBadge status="info" label={`Scanned ${new Date(scanResult.finishedAt).toLocaleTimeString()}`} />}
          </div>

          {!scanResult && !scanning && (
            <EmptyState
              icon={<Search className="w-6 h-6" />}
              title="No scan yet"
              description="Run a scan to probe your active gateway and common MiFi addresses (192.168.8.1, 192.168.0.1, etc.) and to enumerate USB devices."
              action={<button className="btn btn-primary" onClick={runScan}><RefreshCw className="w-4 h-4" />Scan now</button>}
            />
          )}

          {scanning && (
            <div className="py-10 text-center text-sm text-[var(--muted)]">
              <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-3 text-[var(--accent)]" />
              Scanning active network interfaces, gateways, and USB devices...
            </div>
          )}

          {scanResult && !scanning && scanResult.candidates.length === 0 && (
            <EmptyState
              icon={<Router className="w-6 h-6" />}
              title="No device candidates found"
              description="Make sure your MiFi is powered on and connected via Wi-Fi or USB. You can also set a manual gateway IP in Settings and scan again."
              action={<Link to="/settings" className="btn">Open Settings</Link>}
            />
          )}

          {scanResult && !scanning && scanResult.candidates.length > 0 && (
            <div className="space-y-3">
              {scanResult.candidates.map((c) => (
                <div key={c.id} className="border border-[var(--border)] rounded-lg p-4 bg-[var(--surface)]">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-medium text-sm">{c.manufacturerHint ? `${c.manufacturerHint} device` : "Network device candidate"}</span>
                        <StatusBadge
                          status={c.confidence >= 50 ? "success" : c.confidence >= 25 ? "warning" : "info"}
                          label={`${c.confidence}% confidence`}
                        />
                        <span className="chip border-[var(--border)] text-[var(--muted)]">{c.connectionMethod.toUpperCase()}</span>
                        {c.requiresAuth && <span className="chip border-amber-200 bg-amber-50 text-amber-800 dark:bg-amber-950/30 dark:text-amber-300 dark:border-amber-900">Auth required</span>}
                      </div>
                      <div className="mt-1 text-sm text-[var(--muted)]">
                        {c.ip}{c.title ? ` • ${c.title}` : ""}{c.hostname ? ` • ${c.hostname}` : ""}
                      </div>
                      <ul className="mt-2 text-xs text-[var(--muted)] space-y-1 list-disc pl-4">
                        {c.evidence.slice(0, 4).map((e, i) => <li key={i}>{e}</li>)}
                      </ul>
                    </div>
                    <div className="shrink-0 text-right">
                      <div className="text-xs text-[var(--muted)] mb-2">Source: {c.source}</div>
                      <Link to="/devices" className="btn text-xs">View in Devices</Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {scanResult && scanResult.errors.length > 0 && (
            <div className="mt-4 p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs dark:bg-amber-950/20 dark:border-amber-900 dark:text-amber-200">
              <div className="font-medium mb-1">Scan notes</div>
              <ul className="list-disc pl-4 space-y-1">
                {scanResult.errors.map((e, i) => <li key={i}>{e}</li>)}
              </ul>
            </div>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel className="p-5">
            <h2 className="text-base font-semibold mb-3">Quick actions</h2>
            <div className="space-y-2">
              <Link to="/devices" className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-2)]">
                <span className="flex items-center gap-2 text-sm"><Router className="w-4 h-4 text-[var(--muted)]" />Manage devices</span>
                <span className="text-[var(--muted)]">→</span>
              </Link>
              <Link to="/ussd" className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-2)]">
                <span className="flex items-center gap-2 text-sm"><Activity className="w-4 h-4 text-[var(--muted)]" />Open USSD keypad</span>
                <span className="text-[var(--muted)]">→</span>
              </Link>
              <Link to="/balance" className="flex items-center justify-between p-3 rounded-lg border border-[var(--border)] hover:bg-[var(--surface-2)]">
                <span className="flex items-center gap-2 text-sm"><Wallet className="w-4 h-4 text-[var(--muted)]" />Check data balance</span>
                <span className="text-[var(--muted)]">→</span>
              </Link>
            </div>
          </Panel>

          <Panel className="p-5">
            <h2 className="text-base font-semibold mb-2">Status</h2>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 mt-0.5 text-emerald-600" />
                <div>
                  <div className="font-medium">Local-first mode</div>
                  <div className="text-[var(--muted)]">Device data stays on this computer.</div>
                </div>
              </div>
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 mt-0.5 text-amber-600" />
                <div>
                  <div className="font-medium">Hardware integration status</div>
                  <div className="text-[var(--muted)]">No real MiFi adapter is verified in this build. Discovery is real; USSD/balance actions require a supported device adapter.</div>
                </div>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}
