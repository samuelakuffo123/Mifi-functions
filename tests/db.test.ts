import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "fs";
import path from "path";
import os from "os";
import { initDatabase, closeDatabase, resetDatabaseForTests } from "../src/main/db/database";
import { upsertDevice, listDevices, removeDevice } from "../src/main/services/devices";
import { saveCommand, listSavedCommands, deleteSavedCommand } from "../src/main/services/ussd";

const tmpDb = path.join(os.tmpdir(), `mifi-test-${Date.now()}.sqlite`);

describe("database-backed services", () => {
  beforeAll(async () => {
    process.env.MIFI_DB_DIR = path.dirname(tmpDb);
    resetDatabaseForTests();
    await initDatabase(tmpDb);
  });

  afterAll(() => {
    closeDatabase();
    try { fs.unlinkSync(tmpDb); } catch { /* ignore */ }
  });

  it("saves and lists devices", async () => {
    const dev = await upsertDevice({
      id: "dev_test",
      displayName: "Test MiFi",
      manufacturer: "Huawei",
      model: "E5573",
      connectionMethod: "wifi",
      ipAddress: "192.168.8.1",
      confidence: 60,
      capabilities: [],
      firstSeenAt: new Date().toISOString(),
      lastSeenAt: new Date().toISOString()
    });
    expect(dev.id).toBe("dev_test");
    const list = listDevices();
    expect(list.some((d) => d.id === "dev_test")).toBe(true);
    removeDevice("dev_test");
    expect(listDevices().some((d) => d.id === "dev_test")).toBe(false);
  });

  it("saves and deletes USSD commands", () => {
    const cmd = saveCommand({ label: "Balance", code: "*138#" });
    expect(cmd.code).toBe("*138#");
    const all = listSavedCommands();
    expect(all.find((c) => c.id === cmd.id)).toBeTruthy();
    deleteSavedCommand(cmd.id);
    expect(listSavedCommands().find((c) => c.id === cmd.id)).toBeFalsy();
  });
});
