import type { AppSettings } from "./types";

export const DEFAULT_SETTINGS: AppSettings = {
  theme: "system",
  autoScanOnStartup: true,
  scanTimeoutMs: 2500,
  diagnosticsEnabled: true,
  saveUssdHistory: true,
  saveBalanceHistory: true
};

export const APP_NAME = "MiFi Connect";

export const COMMON_GATEWAYS = [
  "192.168.8.1",  // Huawei common
  "192.168.0.1",  // TP-Link / ZTE common
  "192.168.1.1",  // Generic router/hotspot
  "192.168.10.1",
  "192.168.100.1",
  "10.0.0.1"
];

export const GHANA_OPERATORS = {
  mtn: { id: "mtn-gh", name: "MTN Ghana", mcc: "620", mnc: "01" },
  telecel: { id: "telecel-gh", name: "Telecel Ghana", mcc: "620", mnc: "03" },
  at: { id: "at-gh", name: "AT Ghana", mcc: "620", mnc: "07" }
} as const;
