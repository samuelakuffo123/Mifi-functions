import { getDb, persist, nowIso, uid } from "../db/database";
import type { USSDResponse, SavedCommand } from "../../shared/types";
import { logEvent } from "./logging";
import { getSettings } from "./settings";

const USSD_ALLOWED = /^[0-9*#]{1,64}$/;

export function validateUssdCode(code: string): { ok: boolean; reason?: string } {
  const trimmed = code.trim();
  if (!trimmed) return { ok: false, reason: "USSD code is empty." };
  if (trimmed.length > 64) return { ok: false, reason: "USSD code is too long." };
  if (!USSD_ALLOWED.test(trimmed)) {
    return { ok: false, reason: "USSD code may only contain digits, * and #." };
  }
  // Basic structure check: most USSD codes start with * or # and end with #
  if (!/^[*#]/.test(trimmed)) {
    return { ok: false, reason: "USSD codes usually start with * or #. Please check the code." };
  }
  return { ok: true };
}

export async function sendUssd(payload: { deviceId?: string; code: string }): Promise<USSDResponse> {
  const code = payload.code.trim();
  const validation = validateUssdCode(code);
  if (!validation.ok) {
    return {
      success: false,
      sessionActive: false,
      message: validation.reason ?? "Invalid USSD code.",
      errorCode: "INVALID_CODE"
    };
  }

  const settings = getSettings();

  // IMPORTANT: We do NOT simulate a successful USSD response.
  // Real USSD sending requires a verified device adapter that supports USSD transport
  // (e.g. Huawei HiLink /api/ussd/send, or a USB AT-command modem interface).
  // Until a compatible adapter is connected and verified, we return a clear, honest status.
  const response: USSDResponse = {
    success: false,
    sessionActive: false,
    message:
      "No verified USSD-capable device adapter is connected. " +
      "MiFi Connect can only send USSD through a supported device integration. " +
      "Connect a supported MiFi device, confirm it is identified, and ensure its adapter reports USSD as Supported.",
    errorCode: "NO_USSD_ADAPTER",
    raw: undefined
  };

  if (settings.saveUssdHistory) {
    recordUssdHistory({
      deviceId: payload.deviceId,
      code,
      response: response.message,
      status: "not_sent_no_adapter",
      raw: undefined
    });
  }

  logEvent("warn", "ussd", "USSD send attempted without a verified USSD adapter", {
    deviceId: payload.deviceId ?? null,
    codeMasked: maskUssd(code)
  });

  return response;
}

function maskUssd(code: string): string {
  // keep structure but mask middle digits for logs
  if (code.length <= 4) return code;
  return code.slice(0, 2) + "*".repeat(Math.max(0, code.length - 4)) + code.slice(-2);
}

function recordUssdHistory(entry: {
  deviceId?: string;
  code: string;
  response: string;
  status: string;
  raw?: string;
}): void {
  const db = getDb();
  const stmt = db.prepare(
    `INSERT INTO ussd_history (id, device_id, code, response, status, raw_response, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  );
  stmt.run([uid("ussd"), entry.deviceId ?? null, entry.code, entry.response, entry.status, entry.raw ?? null, nowIso()]);
  stmt.free();
  persist();
}

export function getUssdHistory(limit = 100): Array<{ id: string; code: string; response: string; createdAt: string; deviceId?: string; status?: string }> {
  const db = getDb();
  const stmt = db.prepare(
    `SELECT id, code, response, created_at as createdAt, device_id as deviceId, status
     FROM ussd_history ORDER BY created_at DESC LIMIT ?`
  );
  stmt.bind([limit]);
  const rows: any[] = [];
  while (stmt.step()) rows.push(stmt.getAsObject());
  stmt.free();
  return rows;
}

export function saveCommand(cmd: { label: string; code: string; operatorId?: string }): SavedCommand {
  const validation = validateUssdCode(cmd.code);
  if (!validation.ok) throw new Error(validation.reason);
  const db = getDb();
  const record: SavedCommand = {
    id: uid("cmd"),
    label: cmd.label.trim(),
    code: cmd.code.trim(),
    operatorId: cmd.operatorId,
    createdAt: nowIso()
  };
  const stmt = db.prepare(
    `INSERT INTO saved_commands (id, label, code, operator_id, created_at) VALUES (?, ?, ?, ?, ?)`
  );
  stmt.run([record.id, record.label, record.code, record.operatorId ?? null, record.createdAt]);
  stmt.free();
  persist();
  return record;
}

export function listSavedCommands(): SavedCommand[] {
  const db = getDb();
  const stmt = db.prepare(
    `SELECT id, label, code, operator_id as operatorId, created_at as createdAt FROM saved_commands ORDER BY created_at DESC`
  );
  const rows: SavedCommand[] = [];
  while (stmt.step()) rows.push(stmt.getAsObject() as unknown as SavedCommand);
  stmt.free();
  return rows;
}

export function deleteSavedCommand(id: string): void {
  const db = getDb();
  const stmt = db.prepare("DELETE FROM saved_commands WHERE id = ?");
  stmt.run([id]);
  stmt.free();
  persist();
}
