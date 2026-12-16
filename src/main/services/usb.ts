import { execFile } from "child_process";
import { promisify } from "util";
import type { DiscoveryCandidate } from "../../shared/types";
import { uid, nowIso } from "../db/database";
import { logEvent } from "./logging";

const execFileAsync = promisify(execFile);

export interface UsbDeviceInfo {
  name: string;
  deviceId: string;
  manufacturer?: string;
  description?: string;
  status?: string;
  vid?: string;
  pid?: string;
  comPort?: string;
  kind: "serial" | "modem" | "usb-device" | "network";
}

const MIFI_VENDORS: Record<string, string> = {
  "12D1": "Huawei",
  "19D2": "ZTE",
  "2357": "TP-Link",
  "0E8D": "MediaTek (common in hotspots)",
  "2C7C": "Quectel (modem module)"
};

function parseVidPid(deviceId: string): { vid?: string; pid?: string } {
  const vid = deviceId.match(/VID_([0-9A-F]{4})/i)?.[1]?.toUpperCase();
  const pid = deviceId.match(/PID_([0-9A-F]{4})/i)?.[1]?.toUpperCase();
  return { vid, pid };
}

function parseComPort(name: string): string | undefined {
  const m = name.match(/\((COM\d+)\)/i);
  return m?.[1]?.toUpperCase();
}

async function runPowerShell(script: string): Promise<string> {
  if (process.platform !== "win32") return "";
  const { stdout } = await execFileAsync(
    "powershell.exe",
    ["-NoProfile", "-NonInteractive", "-ExecutionPolicy", "Bypass", "-Command", script],
    { timeout: 8000, windowsHide: true, maxBuffer: 1024 * 1024 }
  );
  return stdout || "";
}

export async function listUsbDevices(): Promise<UsbDeviceInfo[]> {
  if (process.platform !== "win32") {
    return [];
  }

  const devices: UsbDeviceInfo[] = [];

  // 1) PnP devices that look like modems/ports/network adapters with USB IDs
  try {
    const script = `
      $items = Get-CimInstance Win32_PnPEntity | Where-Object {
        $_.PNPDeviceID -like 'USB*VID_*' -and (
          $_.Name -match 'modem|serial|com|mobile|wireless|ndis|remote|huawei|zte|tp-link|wwan|mbim' -or
          $_.Service -match 'usbser|modem|ndis'
        )
      } | Select-Object -First 60 Name, DeviceID, Manufacturer, Description, Status, Service;
      $items | ConvertTo-Json -Compress -Depth 4
    `;
    const out = await runPowerShell(script);
    const parsed = parseJsonArray(out);
    for (const item of parsed) {
      const deviceId = String(item.DeviceID ?? item.PNPDeviceID ?? "");
      const name = String(item.Name ?? item.Description ?? "USB device");
      const { vid, pid } = parseVidPid(deviceId);
      const comPort = parseComPort(name);
      const lower = `${name} ${item.Description ?? ""} ${item.Service ?? ""}`.toLowerCase();
      const kind: UsbDeviceInfo["kind"] =
        comPort ? "serial" : lower.includes("modem") ? "modem" : lower.includes("ndis") || lower.includes("network") || lower.includes("wwan") ? "network" : "usb-device";
      devices.push({
        name,
        deviceId,
        manufacturer: item.Manufacturer ? String(item.Manufacturer) : (vid ? MIFI_VENDORS[vid] : undefined),
        description: item.Description ? String(item.Description) : undefined,
        status: item.Status ? String(item.Status) : undefined,
        vid,
        pid,
        comPort,
        kind
      });
    }
  } catch (e) {
    logEvent("warn", "usb", "USB PnP enumeration failed", { message: e instanceof Error ? e.message : String(e) });
  }

  // 2) Serial ports (COM) - catches USB serial modems
  try {
    const script = `[System.IO.Ports.SerialPort]::GetPortNames() | ConvertTo-Json -Compress`;
    const out = await runPowerShell(script);
    const ports = parseJsonArray(out).map(String).filter((p) => /^COM\d+$/i.test(p));
    for (const port of ports) {
      if (devices.some((d) => d.comPort === port.toUpperCase())) continue;
      devices.push({
        name: `Serial Port (${port.toUpperCase()})`,
        deviceId: `SERIAL_${port.toUpperCase()}`,
        comPort: port.toUpperCase(),
        kind: "serial",
        status: "Unknown"
      });
    }
  } catch (e) {
    logEvent("warn", "usb", "Serial port enumeration failed", { message: e instanceof Error ? e.message : String(e) });
  }

  // Deduplicate by deviceId
  const seen = new Set<string>();
  return devices.filter((d) => {
    const key = d.deviceId || `${d.name}:${d.comPort ?? ""}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export async function scanUsbCandidates(): Promise<DiscoveryCandidate[]> {
  const devices = await listUsbDevices();
  const candidates: DiscoveryCandidate[] = [];

  for (const d of devices) {
    const evidence: string[] = [`USB/serial device detected: ${d.name}`];
    if (d.vid || d.pid) evidence.push(`VID:PID ${d.vid ?? "????"}:${d.pid ?? "????"}`);
    if (d.comPort) evidence.push(`COM port: ${d.comPort}`);
    if (d.manufacturer) evidence.push(`Manufacturer: ${d.manufacturer}`);
    if (d.status) evidence.push(`Status: ${d.status}`);
    if (d.description && d.description !== d.name) evidence.push(`Description: ${d.description}`);

    const vendorName = d.vid ? MIFI_VENDORS[d.vid] : undefined;
    const manufacturerHint = vendorName ?? d.manufacturer;

    // Confidence: known MiFi vendor + modem/serial interface is interesting but not confirmed controllable.
    let confidence = 10;
    if (vendorName) confidence = 55;
    if (d.comPort) confidence += 10;
    if (d.kind === "modem") confidence += 10;
    if (/huawei|zte|tp-link|mifi|mobile wifi|wwan/i.test(`${d.name} ${d.description ?? ""}`)) confidence += 10;
    confidence = Math.min(confidence, 85); // never 100 without protocol confirmation

    // Only surface plausible candidates (skip generic unrelated USB entries)
    const plausible = Boolean(vendorName || d.comPort || d.kind === "modem" || /modem|mifi|mobile|wwan|rndis|ndis/i.test(`${d.name} ${d.description ?? ""}`));
    if (!plausible) continue;

    candidates.push({
      id: uid("usb"),
      ip: d.comPort ? `COM:${d.comPort}` : "usb://device",
      source: "usb",
      connectionMethod: "usb",
      manufacturerHint,
      modelHint: d.name,
      hostname: d.comPort,
      title: d.name,
      responseFingerprint: d.deviceId,
      confidence,
      evidence,
      requiresAuth: false,
      reachable: d.status ? d.status.toLowerCase() === "ok" : true,
      probedAt: nowIso()
    });
  }

  logEvent("info", "usb", "USB scan completed", { deviceCount: devices.length, candidateCount: candidates.length });
  return candidates;
}

function parseJsonArray(out: string): any[] {
  const trimmed = (out || "").trim();
  if (!trimmed) return [];
  try {
    const parsed = JSON.parse(trimmed);
    if (Array.isArray(parsed)) return parsed;
    if (parsed && typeof parsed === "object") return [parsed];
    return [];
  } catch {
    return [];
  }
}
