import { BookOpen, Shield, AlertTriangle, CheckCircle2, Router, Globe } from "lucide-react";
import { PageHeader, Panel, StatusBadge } from "../components/ui";

export default function Help() {
  return (
    <div>
      <PageHeader
        title="Help & Compatibility"
        description="How MiFi Connect works, what it can detect today, and the limits of real device/operator integrations."
      />

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <Panel className="p-5 space-y-3">
          <h2 className="text-base font-semibold flex items-center gap-2"><BookOpen className="w-4 h-4" />Getting started</h2>
          <ol className="list-decimal pl-5 text-sm text-[var(--muted)] space-y-2">
            <li>Connect your MiFi to this PC via <strong className="text-[var(--text)]">Wi-Fi</strong> (recommended for web-admin devices) or <strong className="text-[var(--text)]">USB</strong>.</li>
            <li>Open <strong className="text-[var(--text)]">Dashboard</strong> and click <strong className="text-[var(--text)]">Scan for devices</strong>.</li>
            <li>Review discovered candidates. MiFi Connect shows confidence and evidence for each candidate.</li>
            <li>Save a device from the <strong className="text-[var(--text)]">My Devices</strong> page.</li>
            <li>Use USSD/Balance features only when a supported device adapter is verified for your exact model and firmware.</li>
          </ol>
        </Panel>

        <Panel className="p-5 space-y-3">
          <h2 className="text-base font-semibold flex items-center gap-2"><Shield className="w-4 h-4" />Privacy & security</h2>
          <ul className="list-disc pl-5 text-sm text-[var(--muted)] space-y-2">
            <li><strong className="text-[var(--text)]">Local-first:</strong> device metadata and history are stored locally in a SQLite database on this PC.</li>
            <li><strong className="text-[var(--text)]">No automatic uploads:</strong> diagnostics are only exported when you choose to export them.</li>
            <li><strong className="text-[var(--text)]">Redaction:</strong> diagnostic logs redact common secret fields (password/token/cookie/authorization).</li>
            <li><strong className="text-[var(--text)]">Safe discovery:</strong> scans are bounded to active local interfaces, the default gateway, common private gateway addresses, and an optional manual private IP you provide.</li>
            <li><strong className="text-[var(--text)]">No fake actions:</strong> USSD and balance actions are not simulated as successful when no verified adapter exists.</li>
          </ul>
        </Panel>

        <Panel className="p-5 space-y-3">
          <h2 className="text-base font-semibold flex items-center gap-2"><Router className="w-4 h-4" />Device compatibility (this build)</h2>
          <p className="text-sm text-[var(--muted)]">This build includes real discovery and an adapter framework, but <strong className="text-[var(--text)]">no physical MiFi hardware has been verified in this environment</strong>. Capabilities are marked honestly.</p>
          <div className="overflow-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-[var(--muted)] border-b border-[var(--border)]">
                  <th className="py-2 pr-3 font-medium">Manufacturer</th>
                  <th className="py-2 pr-3 font-medium">Discovery</th>
                  <th className="py-2 pr-3 font-medium">Device info/USSD/Balance</th>
                  <th className="py-2 font-medium">Notes</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[var(--border)]">
                  <td className="py-2 pr-3">Huawei (HiLink-style)</td>
                  <td className="py-2 pr-3"><StatusBadge status="untested" label="Untested" /></td>
                  <td className="py-2 pr-3"><StatusBadge status="untested" label="Untested" /></td>
                  <td className="py-2 text-[var(--muted)]">Fingerprint markers included; real adapter needs physical model/firmware test.</td>
                </tr>
                <tr className="border-b border-[var(--border)]">
                  <td className="py-2 pr-3">ZTE</td>
                  <td className="py-2 pr-3"><StatusBadge status="untested" label="Untested" /></td>
                  <td className="py-2 pr-3"><StatusBadge status="untested" label="Untested" /></td>
                  <td className="py-2 text-[var(--muted)]">Fingerprint markers included; protocol differs by model/firmware.</td>
                </tr>
                <tr className="border-b border-[var(--border)]">
                  <td className="py-2 pr-3">TP-Link</td>
                  <td className="py-2 pr-3"><StatusBadge status="untested" label="Untested" /></td>
                  <td className="py-2 pr-3"><StatusBadge status="untested" label="Untested" /></td>
                  <td className="py-2 text-[var(--muted)]">Fingerprint markers included; real adapter needs physical test.</td>
                </tr>
                <tr>
                  <td className="py-2 pr-3">Generic USB modem/serial</td>
                  <td className="py-2 pr-3"><StatusBadge status="untested" label="Untested" /></td>
                  <td className="py-2 pr-3"><StatusBadge status="unsupported" label="Not implemented" /></td>
                  <td className="py-2 text-[var(--muted)]">USB COM/VID/PID enumeration is implemented; AT-command USSD adapter not yet verified.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel className="p-5 space-y-3">
          <h2 className="text-base font-semibold flex items-center gap-2"><Globe className="w-4 h-4" />Operator presets (Ghana)</h2>
          <p className="text-sm text-[var(--muted)]">Presets for MTN Ghana, Telecel Ghana, and AT Ghana are included as convenience shortcuts. They are <strong className="text-[var(--text)]">not verified</strong> automatically and may change. Always confirm with the operator.</p>
          <div className="flex flex-wrap gap-2">
            <StatusBadge status="untested" label="MTN Ghana presets: unverified" />
            <StatusBadge status="untested" label="Telecel Ghana presets: unverified" />
            <StatusBadge status="untested" label="AT Ghana presets: unverified" />
          </div>
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-sm dark:bg-amber-950/20 dark:border-amber-900 dark:text-amber-200 flex gap-2">
            <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <p>Automatic balance parsing requires a verified adapter that can send the USSD command and interpret the operator response. This build does not guess balances.</p>
          </div>
        </Panel>
      </div>

      <Panel className="p-5 mt-6">
        <h2 className="text-base font-semibold mb-3">Troubleshooting</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <div className="font-medium mb-1">No device found on Wi-Fi</div>
            <ul className="list-disc pl-5 text-[var(--muted)] space-y-1">
              <li>Confirm your PC is connected to the MiFi's Wi-Fi network.</li>
              <li>Try opening the MiFi admin page in a browser (common: 192.168.8.1 or 192.168.0.1).</li>
              <li>Set a manual gateway IP in Settings and scan again.</li>
              <li>Some MiFi models use non-standard gateways; check the device label or manual.</li>
            </ul>
          </div>
          <div>
            <div className="font-medium mb-1">USB device not detected</div>
            <ul className="list-disc pl-5 text-[var(--muted)] space-y-1">
              <li>Try a different USB cable/port (some cables are power-only).</li>
              <li>Install the manufacturer's Windows driver if required.</li>
              <li>Check Windows Device Manager for COM ports or modem devices.</li>
              <li>USB discovery uses Windows PowerShell/Device Manager data; run as a normal user first.</li>
            </ul>
          </div>
          <div>
            <div className="font-medium mb-1">USSD/balance not working</div>
            <ul className="list-disc pl-5 text-[var(--muted)] space-y-1">
              <li>This requires a verified device adapter for your exact model/firmware.</li>
              <li>The current build reports this honestly instead of simulating success.</li>
              <li>Use the operator's official app/USSD directly on your phone as a fallback.</li>
            </ul>
          </div>
          <div>
            <div className="font-medium mb-1">Need to report an issue</div>
            <ul className="list-disc pl-5 text-[var(--muted)] space-y-1">
              <li>Export diagnostics from Settings.</li>
              <li>Include device model, firmware, connection method, and Windows version.</li>
              <li>Do not share passwords or sensitive USSD responses publicly.</li>
            </ul>
          </div>
        </div>
        <div className="mt-4 flex items-center gap-2 text-xs text-[var(--muted)]">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>MiFi Connect labels capabilities as Supported / Unsupported / Untested / Requires configuration. It does not show fake connected states.</span>
        </div>
      </Panel>
    </div>
  );
}
