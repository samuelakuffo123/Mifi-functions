import { Navigate, Route, Routes } from "react-router-dom";
import { useEffect, useState } from "react";
import Layout from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Devices from "./pages/Devices";
import Balance from "./pages/Balance";
import Ussd from "./pages/Ussd";
import Sms from "./pages/Sms";
import NetworkPage from "./pages/Network";
import Usage from "./pages/Usage";
import SettingsPage from "./pages/Settings";
import Help from "./pages/Help";
import type { AppSettings } from "@shared/types";

export default function App() {
  const [settings, setSettings] = useState<AppSettings | null>(null);

  useEffect(() => {
    window.mifi.settings.get().then(setSettings).catch(() => {
      setSettings({
        theme: "system",
        autoScanOnStartup: true,
        scanTimeoutMs: 2500,
        diagnosticsEnabled: true,
        saveUssdHistory: true,
        saveBalanceHistory: true
      });
    });
  }, []);

  useEffect(() => {
    if (!settings) return;
    const root = document.documentElement;
    const apply = (dark: boolean) => {
      root.classList.toggle("dark", dark);
    };
    if (settings.theme === "dark") apply(true);
    else if (settings.theme === "light") apply(false);
    else {
      const mq = window.matchMedia("(prefers-color-scheme: dark)");
      apply(mq.matches);
      const handler = (e: MediaQueryListEvent) => apply(e.matches);
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  }, [settings]);

  const updateSettings = async (patch: Partial<AppSettings>) => {
    const next = await window.mifi.settings.update(patch);
    setSettings(next);
    return next;
  };

  return (
    <Layout settings={settings} onSettingsChange={updateSettings}>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard settings={settings} />} />
        <Route path="/devices" element={<Devices />} />
        <Route path="/balance" element={<Balance />} />
        <Route path="/ussd" element={<Ussd />} />
        <Route path="/sms" element={<Sms />} />
        <Route path="/network" element={<NetworkPage />} />
        <Route path="/usage" element={<Usage />} />
        <Route path="/settings" element={<SettingsPage settings={settings} onChange={updateSettings} />} />
        <Route path="/help" element={<Help />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Layout>
  );
}
