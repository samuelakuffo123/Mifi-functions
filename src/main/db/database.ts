import fs from "fs";
import path from "path";
import initSqlJs, { Database as SqlJsDatabase } from "sql.js";

let db: SqlJsDatabase | null = null;
let dbPath = "";

function getElectronApp(): typeof import("electron").app | null {
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const e = require("electron") as typeof import("electron");
    return e?.app ?? null;
  } catch {
    return null;
  }
}

function getDbPath(): string {
  if (dbPath) return dbPath;
  const electronApp = getElectronApp();
  if (electronApp && typeof electronApp.getPath === "function") {
    const dir = electronApp.getPath("userData");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    dbPath = path.join(dir, "mifi-connect.sqlite");
  } else {
    const dir = process.env.MIFI_DB_DIR || path.join(process.cwd(), ".mifi-data");
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    dbPath = path.join(dir, "mifi-connect.sqlite");
  }
  return dbPath;
}

function locateWasm(): string {
  const candidates = [
    path.join(process.cwd(), "node_modules", "sql.js", "dist", "sql-wasm.wasm"),
    path.join(__dirname, "../../../node_modules/sql.js/dist/sql-wasm.wasm"),
    path.join(process.resourcesPath || "", "resources", "sql-wasm.wasm")
  ];
  try {
    const electronApp = getElectronApp();
    if (electronApp) {
      candidates.push(path.join(electronApp.getAppPath(), "node_modules", "sql.js", "dist", "sql-wasm.wasm"));
    }
  } catch {
    // ignore
  }
  for (const c of candidates) {
    if (c && fs.existsSync(c)) return c;
  }
  return candidates[0];
}

export async function initDatabase(customPath?: string): Promise<SqlJsDatabase> {
  if (db) return db;
  if (customPath) dbPath = customPath;
  const SQL = await initSqlJs({
    locateFile: () => locateWasm()
  });

  const file = getDbPath();
  if (fs.existsSync(file)) {
    const buffer = fs.readFileSync(file);
    db = new SQL.Database(new Uint8Array(buffer));
  } else {
    db = new SQL.Database();
  }

  db.run("PRAGMA foreign_keys = ON;");
  migrate(db);
  persist();
  return db;
}

export function getDb(): SqlJsDatabase {
  if (!db) throw new Error("Database not initialized. Call initDatabase() first.");
  return db;
}

export function persist(): void {
  if (!db) return;
  const data = db.export();
  const file = getDbPath();
  const dir = path.dirname(file);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(file, Buffer.from(data));
}

export function closeDatabase(): void {
  if (db) {
    try {
      persist();
      db.close();
    } catch {
      // ignore
    }
    db = null;
  }
}

export function resetDatabaseForTests(): void {
  closeDatabase();
  if (dbPath && fs.existsSync(dbPath)) {
    try { fs.unlinkSync(dbPath); } catch { /* ignore */ }
  }
  dbPath = "";
}

function migrate(database: SqlJsDatabase): void {
  database.run(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL
    );
  `);

  const applied = new Set<string>();
  const stmt = database.prepare("SELECT name FROM schema_migrations");
  while (stmt.step()) {
    const row = stmt.getAsObject() as { name: string };
    applied.add(row.name);
  }
  stmt.free();

  const migrations: Array<{ name: string; sql: string }> = [
    {
      name: "001_init",
      sql: `
        CREATE TABLE IF NOT EXISTS devices (
          id TEXT PRIMARY KEY,
          display_name TEXT NOT NULL,
          manufacturer TEXT,
          model TEXT,
          firmware_version TEXT,
          hardware_revision TEXT,
          imei TEXT,
          serial TEXT,
          ip_address TEXT,
          mac_address TEXT,
          connection_method TEXT NOT NULL DEFAULT 'unknown',
          usb_vendor_id TEXT,
          usb_product_id TEXT,
          adapter_id TEXT,
          confidence INTEGER NOT NULL DEFAULT 0,
          capabilities_json TEXT NOT NULL DEFAULT '[]',
          first_seen_at TEXT NOT NULL,
          last_seen_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS device_connections (
          id TEXT PRIMARY KEY,
          device_id TEXT,
          connection_method TEXT NOT NULL,
          ip_address TEXT,
          gateway TEXT,
          interface_name TEXT,
          status TEXT NOT NULL,
          details TEXT,
          created_at TEXT NOT NULL,
          FOREIGN KEY(device_id) REFERENCES devices(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS ussd_history (
          id TEXT PRIMARY KEY,
          device_id TEXT,
          code TEXT NOT NULL,
          response TEXT,
          status TEXT NOT NULL,
          raw_response TEXT,
          created_at TEXT NOT NULL,
          FOREIGN KEY(device_id) REFERENCES devices(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS saved_commands (
          id TEXT PRIMARY KEY,
          label TEXT NOT NULL,
          code TEXT NOT NULL,
          operator_id TEXT,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS balance_history (
          id TEXT PRIMARY KEY,
          device_id TEXT,
          amount REAL,
          unit TEXT,
          remaining_text TEXT,
          expiry_date TEXT,
          bundle_name TEXT,
          operator_name TEXT,
          source TEXT NOT NULL,
          confidence TEXT NOT NULL,
          raw_response TEXT,
          note TEXT,
          retrieved_at TEXT NOT NULL,
          FOREIGN KEY(device_id) REFERENCES devices(id) ON DELETE SET NULL
        );

        CREATE TABLE IF NOT EXISTS app_settings (
          key TEXT PRIMARY KEY,
          value TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS diagnostic_events (
          id TEXT PRIMARY KEY,
          level TEXT NOT NULL,
          source TEXT NOT NULL,
          message TEXT NOT NULL,
          details TEXT,
          created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_devices_last_seen ON devices(last_seen_at DESC);
        CREATE INDEX IF NOT EXISTS idx_ussd_history_created ON ussd_history(created_at DESC);
        CREATE INDEX IF NOT EXISTS idx_balance_history_retrieved ON balance_history(retrieved_at DESC);
        CREATE INDEX IF NOT EXISTS idx_diagnostics_created ON diagnostic_events(created_at DESC);
      `
    }
  ];

  for (const m of migrations) {
    if (applied.has(m.name)) continue;
    database.run("BEGIN TRANSACTION;");
    try {
      database.run(m.sql);
      const stmt = database.prepare(
        "INSERT INTO schema_migrations (name, applied_at) VALUES (?, ?)"
      );
      stmt.run([m.name, new Date().toISOString()]);
      stmt.free();
      database.run("COMMIT;");
    } catch (e) {
      database.run("ROLLBACK;");
      throw e;
    }
  }
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function uid(prefix: string): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
}
