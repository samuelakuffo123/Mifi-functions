import { BarChart3, Info } from "lucide-react";
import { PageHeader, Panel, EmptyState, StatusBadge } from "../components/ui";

export default function Usage() {
  return (
    <div>
      <PageHeader
        title="Usage Statistics"
        description="Track data usage from device counters or local measurements. MiFi Connect clearly labels the source of every usage number."
      />

      <Panel className="p-5 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <StatusBadge status="unsupported" label="No usage source connected" />
        </div>
        <EmptyState
          icon={<BarChart3 className="w-6 h-6" />}
          title="No usage data yet"
          description="Usage statistics require either a supported MiFi device that exposes traffic counters, or a local measurement session. No data source is active."
        />
      </Panel>

      <Panel className="p-5">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 mt-0.5 text-[var(--muted)]" />
          <div className="text-sm text-[var(--muted)] space-y-2">
            <p><strong className="text-[var(--text)]">Important distinction.</strong> <em>Device traffic counters</em> measure data passing through the MiFi. <em>Computer-measured traffic</em> measures traffic on this PC's network interface and may include non-MiFi traffic. <em>Operator balance</em> is the remaining allowance reported by your mobile operator. These are not the same.</p>
            <p>MiFi Connect will always label the source and will not present computer-measured traffic as operator balance.</p>
          </div>
        </div>
      </Panel>
    </div>
  );
}
