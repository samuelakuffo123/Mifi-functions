import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Router,
  Wallet,
  Hash,
  MessageSquare,
  Wifi,
  BarChart3,
  Settings,
  HelpCircle,
  Radio
} from "lucide-react";
import type { ReactNode } from "react";
import type { AppSettings } from "@shared/types";

const navItems = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/devices", label: "My Devices", icon: Router },
  { to: "/balance", label: "Data Balance", icon: Wallet },
  { to: "/ussd", label: "USSD Keypad", icon: Hash },
  { to: "/sms", label: "SMS", icon: MessageSquare },
  { to: "/network", label: "Network Info", icon: Wifi },
  { to: "/usage", label: "Usage", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
  { to: "/help", label: "Help & Compatibility", icon: HelpCircle }
];

export default function Layout({
  children,
  settings,
  onSettingsChange
}: {
  children: ReactNode;
  settings: AppSettings | null;
  onSettingsChange: (patch: Partial<AppSettings>) => Promise<AppSettings>;
}) {
  return (
    <div className="h-full flex bg-[var(--bg)] text-[var(--text)]">
      <aside className="w-64 shrink-0 bg-brand-900 text-white flex flex-col border-r border-brand-800">
        <div className="px-5 py-5 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center">
              <Radio className="w-5 h-5 text-sky-200" />
            </div>
            <div>
              <div className="font-semibold tracking-tight text-[15px]">MiFi Connect</div>
              <div className="text-xs text-sky-200/80">Universal MiFi manager</div>
            </div>
          </div>
        </div>

        <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                    isActive
                      ? "bg-white/12 text-white font-medium"
                      : "text-sky-100/80 hover:bg-white/6 hover:text-white"
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="px-4 py-4 border-t border-white/10 text-xs text-sky-100/70 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span>Theme</span>
            <select
              className="bg-white/10 border border-white/15 rounded px-2 py-1 text-xs text-white"
              value={settings?.theme ?? "system"}
              onChange={(e) => onSettingsChange({ theme: e.target.value as AppSettings["theme"] })}
              aria-label="Theme"
            >
              <option value="system" className="text-black">System</option>
              <option value="light" className="text-black">Light</option>
              <option value="dark" className="text-black">Dark</option>
            </select>
          </div>
          <p className="leading-relaxed text-sky-100/60">
            Local-first. No fake device data. Capabilities shown only when verified.
          </p>
        </div>
      </aside>

      <div className="flex-1 min-w-0 flex flex-col">
        <header className="h-14 shrink-0 border-b border-[var(--border)] bg-[var(--surface)] px-6 flex items-center justify-between">
          <div className="text-sm text-[var(--muted)]">
            Connect a MiFi over Wi-Fi or USB to begin.
          </div>
          <div className="text-xs text-[var(--muted)]">Windows desktop • v0.1.0</div>
        </header>
        <main className="flex-1 min-h-0 overflow-auto p-6">{children}</main>
      </div>
    </div>
  );
}
