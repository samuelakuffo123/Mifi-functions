import { MessageSquare, Info } from "lucide-react";
import { PageHeader, Panel, EmptyState, StatusBadge } from "../components/ui";

export default function Sms() {
  return (
    <div>
      <PageHeader
        title="SMS"
        description="Read and send SMS messages through a connected MiFi device when the device adapter supports SMS capabilities."
      />

      <Panel className="p-5 mb-6">
        <div className="flex items-center gap-2 mb-4">
          <StatusBadge status="unsupported" label="No SMS-capable adapter connected" />
        </div>
        <EmptyState
          icon={<MessageSquare className="w-6 h-6" />}
          title="SMS is not available yet"
          description="SMS access requires a verified device adapter that exposes SMS read/send capabilities (for example, a Huawei HiLink device with SMS endpoints). No such adapter is connected and verified in this session."
        />
      </Panel>

      <Panel className="p-5">
        <div className="flex items-start gap-2">
          <Info className="w-4 h-4 mt-0.5 text-[var(--muted)]" />
          <div className="text-sm text-[var(--muted)] space-y-2">
            <p><strong className="text-[var(--text)]">What this feature needs.</strong> Many MiFi devices store SIM SMS messages and expose them through a local web API or USB modem interface. Support depends on the manufacturer, model, firmware, and whether the device requires authentication.</p>
            <p>When a supported device is connected, this page will show inbox messages, allow sending SMS, and clearly label any limitations. Until then, MiFi Connect does not show fake messages.</p>
          </div>
        </div>
      </Panel>
    </div>
  );
}
