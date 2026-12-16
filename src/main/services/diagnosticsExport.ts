import fs from "fs";
import path from "path";
import { app } from "electron";
import { listDiagnostics } from "./logging";
import { listDevices } from "./devices";
import { getSettings } from "./settings";
import { nowIso } from "../db/database";

export async function exportDiagnostics(): Promise<{ path: string }> {
  const settings = getSettings();
  const diag = settings.diagnosticsEnabled ? listDiagnostics(500) : [];
  const devices = listDevices().map((d) => ({
    id: d.id,
    displayName: d.displayName,
    manufacturer: d.manufacturer,
    model: d.model,
    connectionMethod: d.connectionMethod,
    ipAddress: d.ipAddress,
    confidence: d.confidence,
    capabilities: d.capabilities,
    lastSeenAt: d.lastSeenAt
  }));

  const report = {
    exportedAt: nowIso(),
    app: {
      name: "MiFi Connect",
      version: app.getVersion(),
      platform: process.platform,
      arch: process.arch,
      electron: process.versions.electron,
      node: process.versions.node
    },
    settings: {
      ...settings
      // no secrets stored in settings currently
    },
    devices,
    diagnostics: diag
  };

  const dir = path.join(app.getPath("documents"), "MiFi Connect");
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const file = path.join(dir, `mifi-connect-diagnostics-${Date.now()}.json`);
  fs.writeFileSync(file, JSON.stringify(report, null, 2), "utf8");
  return { path: file };
}
