import { useEffect, useState } from "react";
import { RefreshCw, Router, Save, Trash2, AlertCircle, Usb, Wifi } from "lucide-react";
import { PageHeader, Panel, EmptyState, StatusBadge } from "../components/ui";
import type { DiscoveryCandidate, DeviceRecord, ScanResult } from "@shared/types";

function candidateToDevice(c: DiscoveryCandidate): DeviceRecord {
  const now = new Date().toISOString();
  const name = c.manufacturerHint ? `${c.manufacturerHint} MiFi (${c.ip})` : `Device (${c.ip})`;
  return {
    id: `dev_${c.ip.replace(/[^a-zA-Z0-9]/g, "_")}`,
    displayName: name,
    manufacturer: c.manufacturerHint ?? "Unknown",
    model: c.modelHint ?? "Unknown",
    ipAddress: c.ip.startsWith("COM:") ? undefined : c.ip,
    connectionMethod: c.connectionMethod,
    confidence: c.confidence,
    capabilities: [],
    firstSeenAt: now,
    lastSeenAt: now
  };
}

export default function Devices() {
  const [devices, setDevices] = useState<DeviceRecord[]>([]);
  const [scan, setScan] = useState<ScanResult | null>(null);
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);

  const load = async () => {
    try {
      setDevices(await window.mifi.devices.list());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  useEffect(() => { void load(); }, []);

  const runScan = async () => {
    setScanning(true); setError(null);
    try {
      const r = await window.mifi.discovery.scan({});
      setScan(r);
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setScanning(false); }
  };

  const saveCandidate = async (c: DiscoveryCandidate) => {
    setSavingId(c.id);
    try {
      await window.mifi.devices.upsert(candidateToDevice(c));
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : String(e)); }
    finally { setSavingId(null); }
  };

  const remove = async (id: string) => {
    if (!confirm("Remove this saved device from MiFi Connect? This does not affect the physical device.")) return;
    await window.mifi.devices.remove(id);
    await load();
  };

  return (
    <div>
      <PageHeader
        title="My Devices"
        description="Discover candidate devices and save confirmed ones. Saved devices store identification metadata only; credentials are never stored in plain text."
        action={<button className="btn btn-primary" onClick={runScan} disabled={scanning}><RefreshCw className={`w-4 h-4 ${scanning ? "animate-spin" : ""}`} />{scanning ? "Scanning..." : "Scan"}</button>}
      />

      {error && <div className="mb-4 p-3 rounded-lg border border-red-200 bg-red-50 text-red-800 text-sm flex gap-2"><AlertCircle className="w-4 h-4 mt-0.5" />{error}</div>}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel className="p-5">
          <h2 className="text-base font-semibold mb-1">Discovered candidates</h2>
          <p className="text-sm text-[var(--muted)] mb-4">Results from the latest scan. Confidence is based on fingerprint evidence, not assumptions.</p>
          {!scan && <EmptyState icon={<Router className="w-6 h-6" />} title="No scan results" description="Scan to find MiFi devices on Wi-Fi gateways or USB." action={<button className="btn" onClick={runScan}>Scan now</button>} />}
          {scan && scan.candidates.length === 0 && <EmptyState icon={<Router className="w-6 h-6" />} title="No candidates found" description="Check that the MiFi is on and connected. Try setting a manual gateway in Settings." />}
          <div className="space-y-3">
            {scan?.candidates.map((c) => (
              <div key={c.id} className="border border-[var(--border)] rounded-lg p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      {c.connectionMethod === "usb" ? <Usb className="w-4 h-4 text-[var(--muted)]" /> : <Wifi className="w-4 h-4 text-[var(--muted)]" />}
                      <span className="font-medium text-sm">{c.manufacturerHint ?? "Unknown manufacturer"}</span>
                      <StatusBadge status={c.confidence >= 50 ? "warning" : "info"} label={`${c.confidence}% confidence`} />
                    </div>
                    <div className="text-sm text-[var(--muted)] mt-1">{c.ip}{c.title ? ` • ${c.title}` : ""}</div>
                    <div className="text-xs text-[var(--muted)] mt-1">{c.evidence[0]}</div>
                  </div>
                  <button className="btn text-xs" onClick={() => saveCandidate(c)} disabled={savingId === c.id}>
                    <Save className="w-3.5 h-3.5" />{savingId === c.id ? "Saving..." : "Save"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel className="p-5">
          <h2 className="text-base font-semibold mb-1">Saved devices</h2>
          <p className="text-sm text-[var(--muted)] mb-4">Devices you have saved locally. Capabilities are shown as untested until a real adapter verifies them.</p>
          {devices.length === 0 && <EmptyState icon={<Router className="w-6 h-6" />} title="No saved devices" description="When you scan and find a device, save it here to keep its details." />}
          <div className="space-y-3">
            {devices.map((d) => (
              <div key={d.id} className="border border-[var(--border)] rounded-lg p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-medium text-sm">{d.displayName}</span>
                      <span className="chip border-[var(--border)] text-[var(--muted)]">{d.connectionMethod.toUpperCase()}</span>
                    </div>
                    <div className="text-sm text-[var(--muted)] mt-1">
                      {d.manufacturer} {d.model !== "Unknown" ? d.model : ""} {d.ipAddress ? `• ${d.ipAddress}` : ""}
                    </div>
                    <div className="text-xs text-[var(--muted)] mt-1">Last seen: {new Date(d.lastSeenAt).toLocaleString()}</div>
                    <div className="mt-2 flex gap-2 flex-wrap">
                      {(["device-info","signal","network-info","data-balance","ussd","sms-read","sms-send","usage-counters"] as const).map((cap) => (
                        <span key={cap} className="chip border-slate-200 bg-slate-50 text-slate-600 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300" title="Untested - no verified adapter">
                          {cap}: untested
                        </span>
                      ))}
                    </div>
                  </div>
                  <button className="btn btn-danger text-xs" onClick={() => remove(d.id)} aria-label={`Remove ${d.displayName}`}><Trash2 className="w-3.5 h-3.5" /></button>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
