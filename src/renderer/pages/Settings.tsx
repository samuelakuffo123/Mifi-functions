import { useEffect, useState } from "react";
import { Save, Trash2, Download, Shield, Info } from "lucide-react";
import { PageHeader, Panel } from "../components/ui";
import type { AppSettings } from "@shared/types";

export default function SettingsPage({
  settings,
  onChange
}: {
  settings: AppSettings | null;
  onChange: (patch: Partial<AppSettings>) => Promise<AppSettings>;
}) {
  const [local, setLocal] = useState<AppSettings | null>(settings);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [diagPath, setDiagPath] = useState<string | null>(null);

  useEffect(() => { setLocal(settings); }, [settings]);

  if (!local) return <div className="text-sm text-[var(--muted)]">Loading settings...</div>;

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      await onChange(local);
      setMessage("Settings saved.");
    } catch (e) {
      setMessage(e instanceof Error ? e.message : String(e));
    } finally {
      setSaving(false);
    }
  };

  const clearDiagnostics = async () => {
    if (!confirm("Clear local diagnostic logs?")) return;
    await window.mifi.diagnostics.clear();
    setMessage("Diagnostic logs cleared.");
  };

  const exportDiagnostics = async () => {
    const res = await window.mifi.diagnostics.export();
    setDiagPath(res.path);
    setMessage(`Diagnostics exported to: ${res.path}`);
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Configure how MiFi Connect discovers devices and stores local data. All settings are stored locally on this computer."
        action={<button className="btn btn-primary" onClick={save} disabled={saving}><Save className="w-4 h-4" />{saving ? "Saving..." : "Save settings"}</button>}
      />

      {message && <div className="mb-4 p-3 rounded-lg border border-blue-200 bg-blue-50 text-blue-900 text-sm dark:bg-blue-950/20 dark:border-blue-900 dark:text-blue-200">{message}</div>}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel className="p-5 space-y-4">
          <h2 className="text-base font-semibold">Discovery</h2>

          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" checked={local.autoScanOnStartup} onChange={(e) => setLocal({ ...local, autoScanOnStartup: e.target.checked })} />
            <div>
              <div className="text-sm font-medium">Scan automatically on startup</div>
              <div className="text-xs text-[var(--muted)]">Runs a bounded local scan of gateways and USB devices when the app opens.</div>
            </div>
          </label>

          <div>
            <label className="label" htmlFor="timeout">Scan timeout (ms)</label>
            <input id="timeout" className="input max-w-xs" type="number" min={500} max={15000} value={local.scanTimeoutMs} onChange={(e) => setLocal({ ...local, scanTimeoutMs: Number(e.target.value) })} />
            <p className="text-xs text-[var(--muted)] mt-1">How long to wait for each local gateway probe (500–15000 ms).</p>
          </div>

          <div>
            <label className="label" htmlFor="gateway">Manual gateway IP (optional)</label>
            <input id="gateway" className="input max-w-xs font-mono" placeholder="e.g. 192.168.8.1" value={local.manualGateway ?? ""} onChange={(e) => setLocal({ ...local, manualGateway: e.target.value })} />
            <p className="text-xs text-[var(--muted)] mt-1">Use this if your MiFi uses a non-standard gateway address. Private IPv4 addresses only.</p>
          </div>
        </Panel>

        <Panel className="p-5 space-y-4">
          <h2 className="text-base font-semibold">Appearance</h2>
          <div>
            <label className="label" htmlFor="theme">Theme</label>
            <select id="theme" className="input max-w-xs" value={local.theme} onChange={(e) => setLocal({ ...local, theme: e.target.value as AppSettings["theme"] })}>
              <option value="system">System</option>
              <option value="light">Light</option>
              <option value="dark">Dark</option>
            </select>
          </div>

          <h2 className="text-base font-semibold pt-2">Privacy & data</h2>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" checked={local.saveUssdHistory} onChange={(e) => setLocal({ ...local, saveUssdHistory: e.target.checked })} />
            <div>
              <div className="text-sm font-medium">Save USSD history locally</div>
              <div className="text-xs text-[var(--muted)]">Stores codes and responses on this computer for convenience.</div>
            </div>
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" checked={local.saveBalanceHistory} onChange={(e) => setLocal({ ...local, saveBalanceHistory: e.target.checked })} />
            <div>
              <div className="text-sm font-medium">Save balance history locally</div>
              <div className="text-xs text-[var(--muted)]">Stores balance check results on this computer.</div>
            </div>
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" checked={local.diagnosticsEnabled} onChange={(e) => setLocal({ ...local, diagnosticsEnabled: e.target.checked })} />
            <div>
              <div className="text-sm font-medium">Enable local diagnostics</div>
              <div className="text-xs text-[var(--muted)]">Keeps a local log of app events for troubleshooting. Sensitive values are redacted.</div>
            </div>
          </label>
        </Panel>

        <Panel className="p-5 space-y-4">
          <h2 className="text-base font-semibold flex items-center gap-2"><Shield className="w-4 h-4" />Diagnostics & privacy</h2>
          <p className="text-sm text-[var(--muted)]">Diagnostics are stored locally and can be exported to a file for support. No data is uploaded automatically.</p>
          <div className="flex gap-2 flex-wrap">
            <button className="btn" onClick={exportDiagnostics}><Download className="w-4 h-4" />Export diagnostics</button>
            <button className="btn btn-danger" onClick={clearDiagnostics}><Trash2 className="w-4 h-4" />Clear diagnostics</button>
          </div>
          {diagPath && <p className="text-xs text-[var(--muted)] break-all">Last export: {diagPath}</p>}
        </Panel>

        <Panel className="p-5 space-y-3">
          <h2 className="text-base font-semibold flex items-center gap-2"><Info className="w-4 h-4" />About</h2>
          <div className="text-sm text-[var(--muted)] space-y-2">
            <p><strong className="text-[var(--text)]">MiFi Connect</strong> v0.1.0</p>
            <p>A local-first Windows desktop app for discovering and managing compatible MiFi devices over Wi-Fi and USB.</p>
            <p>This build includes real local network/USB discovery, a device adapter framework, and honest capability reporting. Hardware-specific USSD/balance integrations require a verified device adapter and physical device testing.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
