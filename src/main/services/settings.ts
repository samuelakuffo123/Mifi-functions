import { getDb, persist } from "../db/database";
import { DEFAULT_SETTINGS } from "../../shared/constants";
import type { AppSettings } from "../../shared/types";

const KEY = "app_settings";

export function getSettings(): AppSettings {
  const db = getDb();
  const stmt = db.prepare("SELECT value FROM app_settings WHERE key = ?");
  stmt.bind([KEY]);
  let raw: string | null = null;
  if (stmt.step()) {
    const row = stmt.getAsObject() as { value: string };
    raw = row.value;
  }
  stmt.free();
  if (!raw) {
    saveSettings(DEFAULT_SETTINGS);
    return { ...DEFAULT_SETTINGS };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return { ...DEFAULT_SETTINGS, ...parsed };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function saveSettings(settings: AppSettings): AppSettings {
  const db = getDb();
  const stmt = db.prepare(
    "INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value"
  );
  stmt.run([KEY, JSON.stringify(settings)]);
  stmt.free();
  persist();
  return settings;
}

export function updateSettings(patch: Partial<AppSettings>): AppSettings {
  const current = getSettings();
  const next: AppSettings = { ...current, ...patch };
  // basic validation/sanitization
  if (next.scanTimeoutMs < 500) next.scanTimeoutMs = 500;
  if (next.scanTimeoutMs > 15000) next.scanTimeoutMs = 15000;
  if (next.manualGateway && !isValidIpv4(next.manualGateway)) {
    delete next.manualGateway;
  }
  return saveSettings(next);
}

function isValidIpv4(ip: string): boolean {
  const parts = ip.trim().split(".");
  if (parts.length !== 4) return false;
  return parts.every((p) => {
    if (!/^\d+$/.test(p)) return false;
    const n = Number(p);
    return n >= 0 && n <= 255;
  });
}
