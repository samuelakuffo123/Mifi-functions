import { getDb, persist, nowIso, uid } from "../db/database";
import type { DataBalance } from "../../shared/types";
import { getSettings } from "./settings";
import { logEvent } from "./logging";

export function getLatestBalance(deviceId?: string): DataBalance | null {
  const db = getDb();
  const sql = deviceId
    ? `SELECT amount, unit, remaining_text as remainingText, expiry_date as expiryDate, bundle_name as bundleName,
              operator_name as operatorName, source, confidence, raw_response as rawResponse, note, retrieved_at as retrievedAt
       FROM balance_history WHERE device_id = ? ORDER BY retrieved_at DESC LIMIT 1`
    : `SELECT amount, unit, remaining_text as remainingText, expiry_date as expiryDate, bundle_name as bundleName,
              operator_name as operatorName, source, confidence, raw_response as rawResponse, note, retrieved_at as retrievedAt
       FROM balance_history ORDER BY retrieved_at DESC LIMIT 1`;
  const stmt = db.prepare(sql);
  if (deviceId) stmt.bind([deviceId]);
  let row: DataBalance | null = null;
  if (stmt.step()) row = stmt.getAsObject() as unknown as DataBalance;
  stmt.free();
  return row;
}

export function getBalanceHistory(deviceId?: string, limit = 100): DataBalance[] {
  const db = getDb();
  const sql = deviceId
    ? `SELECT amount, unit, remaining_text as remainingText, expiry_date as expiryDate, bundle_name as bundleName,
              operator_name as operatorName, source, confidence, raw_response as rawResponse, note, retrieved_at as retrievedAt
       FROM balance_history WHERE device_id = ? ORDER BY retrieved_at DESC LIMIT ?`
    : `SELECT amount, unit, remaining_text as remainingText, expiry_date as expiryDate, bundle_name as bundleName,
              operator_name as operatorName, source, confidence, raw_response as rawResponse, note, retrieved_at as retrievedAt
       FROM balance_history ORDER BY retrieved_at DESC LIMIT ?`;
  const stmt = db.prepare(sql);
  stmt.bind(deviceId ? [deviceId, limit] : [limit]);
  const rows: DataBalance[] = [];
  while (stmt.step()) rows.push(stmt.getAsObject() as unknown as DataBalance);
  stmt.free();
  return rows;
}

export async function refreshBalance(deviceId?: string): Promise<DataBalance> {
  // Honest behavior: no verified operator/device balance API is wired up yet.
  // We do not fabricate balances. We return a structured "unavailable" result and record it.
  const result: DataBalance = {
    source: "manual",
    confidence: "unverified",
    retrievedAt: nowIso(),
    note:
      "Automatic balance retrieval is not available. No verified device/operator balance integration is connected. " +
      "Use the USSD Keypad with a supported device adapter to request your balance from your operator, or enter a manual record."
  };

  const settings = getSettings();
  if (settings.saveBalanceHistory) {
    const db = getDb();
    const stmt = db.prepare(
      `INSERT INTO balance_history (id, device_id, amount, unit, remaining_text, expiry_date, bundle_name, operator_name, source, confidence, raw_response, note, retrieved_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    stmt.run([
      uid("bal"),
      deviceId ?? null,
      null,
      null,
      null,
      null,
      null,
      null,
      result.source,
      result.confidence,
      null,
      result.note ?? null,
      result.retrievedAt
    ]);
    stmt.free();
    persist();
  }

  logEvent("info", "balance", "Balance refresh requested but no verified adapter available", { deviceId: deviceId ?? null });
  return result;
}
