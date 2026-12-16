import { getDb, persist, nowIso, uid } from "../db/database";
import type { DiagnosticEvent } from "../../shared/types";

const MAX_EVENTS = 1000;

export function logEvent(
  level: DiagnosticEvent["level"],
  source: string,
  message: string,
  details?: unknown
): void {
  try {
    const db = getDb();
    const id = uid("diag");
    const detailStr =
      details === undefined
        ? null
        : typeof details === "string"
          ? redact(details)
          : redact(JSON.stringify(details));
    const stmt = db.prepare(
      "INSERT INTO diagnostic_events (id, level, source, message, details, created_at) VALUES (?, ?, ?, ?, ?, ?)"
    );
    stmt.run([id, level, source, redact(message), detailStr, nowIso()]);
    stmt.free();
    // cap size
    db.run(
      `DELETE FROM diagnostic_events WHERE id NOT IN (
        SELECT id FROM diagnostic_events ORDER BY created_at DESC LIMIT ${MAX_EVENTS}
      );`
    );
    persist();
  } catch (e) {
    // last resort: avoid crashing app on logging failure
    console.error("[logEvent failed]", e);
  }
}

export function listDiagnostics(limit = 200): DiagnosticEvent[] {
  const db = getDb();
  const stmt = db.prepare(
    "SELECT id, level, source, message, details, created_at as createdAt FROM diagnostic_events ORDER BY created_at DESC LIMIT ?"
  );
  stmt.bind([limit]);
  const rows: DiagnosticEvent[] = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject() as unknown as DiagnosticEvent);
  }
  stmt.free();
  return rows;
}

export function clearDiagnostics(): void {
  const db = getDb();
  db.run("DELETE FROM diagnostic_events;");
  persist();
}

export function redact(input: string): string {
  if (!input) return input;
  return input
    .replace(/(password|pass|pwd|token|secret|authorization|cookie)=([^\s&;]+)/gi, "$1=[REDACTED]")
    .replace(/("password"\s*:\s*")[^"]+(")/gi, "$1[REDACTED]$2")
    .replace(/("token"\s*:\s*")[^"]+(")/gi, "$1[REDACTED]$2")
    .replace(/(Bearer\s+)[A-Za-z0-9\-._~+/]+=*/g, "$1[REDACTED]");
}
