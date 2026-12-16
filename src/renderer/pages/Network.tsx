import { Wifi, Info } from "lucide-react";
import { PageHeader, Panel, EmptyState, StatusBadge } from "../components/ui";

export default function NetworkPage() {
  return (
    <div>
      <PageHeader
        title="Network Information"
        description="View operator, signal, and connection details reported by a connected MiFi device."
      />

      <Panel className="p-5 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <StatusBadge status="unsupported" label="No device adapter connected" />
        </div>
        <EmptyState
          icon={<Wifi className="w-6 h-6" />}
          title="No network information available"
          description="Connect a supported MiFi device and ensure its adapter can read network/signal status. MiFi Connect will only display values reported by the device."
        />
      </Panel>

      <Panel className="p-5">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 mt-0.5 text-[var(--muted)]" />
          <div className="text-sm text-[var(--muted)] space-y-2">
            <p><strong className="text-[var(--text)]">Planned data points (when supported by the device).</strong> Operator name (MCC/MNC), network type (LTE/4G/5G), signal strength (RSSI/RSRP/RSRQ/SINR), roaming status, connection state, IP address, and connected band.</p>
            <p>Signal values are reported by the device firmware; different models expose different metrics. The UI will label which metrics are actually available.</p>
          </div>
        </div>
      </Panel>
    </div>
  );
}
