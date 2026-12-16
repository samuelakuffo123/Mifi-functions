import { getDb, persist, nowIso, uid } from "../db/database";
import type { DeviceRecord } from "../../shared/types";

export function listDevices(): DeviceRecord[] {
  const db = getDb();
  const stmt = db.prepare(
    `SELECT id, display_name as displayName, manufacturer, model, firmware_version as firmwareVersion,
            hardware_revision as hardwareRevision, imei, serial, ip_address as ipAddress,
            mac_address as macAddress, connection_method as connectionMethod, usb_vendor_id as usbVendorId,
            usb_product_id as usbProductId, adapter_id as adapterId, confidence, capabilities_json as capabilitiesJson,
            first_seen_at as firstSeenAt, last_seen_at as lastSeenAt
     FROM devices ORDER BY last_seen_at DESC`
  );
  const rows: DeviceRecord[] = [];
  while (stmt.step()) {
    const r = stmt.getAsObject() as any;
    rows.push({
      ...r,
      capabilities: safeParseJson(r.capabilitiesJson, []),
      manufacturer: r.manufacturer || "Unknown",
      model: r.model || "Unknown",
      connectionMethod: r.connectionMethod || "unknown"
    });
  }
  stmt.free();
  return rows;
}

export function getDevice(id: string): DeviceRecord | null {
  return listDevices().find((d) => d.id === id) ?? null;
}

export function upsertDevice(device: DeviceRecord): DeviceRecord {
  const db = getDb();
  const now = nowIso();
  const existing = getDevice(device.id);
  const record: DeviceRecord = {
    ...device,
    firstSeenAt: existing?.firstSeenAt ?? device.firstSeenAt ?? now,
    lastSeenAt: now
  };
  const stmt = db.prepare(`
    INSERT INTO devices (
      id, display_name, manufacturer, model, firmware_version, hardware_revision, imei, serial,
      ip_address, mac_address, connection_method, usb_vendor_id, usb_product_id, adapter_id,
      confidence, capabilities_json, first_seen_at, last_seen_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      display_name=excluded.display_name,
      manufacturer=excluded.manufacturer,
      model=excluded.model,
      firmware_version=excluded.firmware_version,
      hardware_revision=excluded.hardware_revision,
      imei=excluded.imei,
      serial=excluded.serial,
      ip_address=excluded.ip_address,
      mac_address=excluded.mac_address,
      connection_method=excluded.connection_method,
      usb_vendor_id=excluded.usb_vendor_id,
      usb_product_id=excluded.usb_product_id,
      adapter_id=excluded.adapter_id,
      confidence=excluded.confidence,
      capabilities_json=excluded.capabilities_json,
      last_seen_at=excluded.last_seen_at
  `);
  stmt.run([
    record.id,
    record.displayName,
    record.manufacturer,
    record.model,
    record.firmwareVersion ?? null,
    record.hardwareRevision ?? null,
    record.imei ?? null,
    record.serial ?? null,
    record.ipAddress ?? null,
    record.macAddress ?? null,
    record.connectionMethod,
    record.usbVendorId ?? null,
    record.usbProductId ?? null,
    record.adapterId ?? null,
    record.confidence ?? 0,
    JSON.stringify(record.capabilities ?? []),
    record.firstSeenAt,
    record.lastSeenAt
  ]);
  stmt.free();
  persist();
  return record;
}

export function removeDevice(id: string): void {
  const db = getDb();
  const stmt = db.prepare("DELETE FROM devices WHERE id = ?");
  stmt.run([id]);
  stmt.free();
  persist();
}

function safeParseJson<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try { return JSON.parse(value) as T; } catch { return fallback; }
}
