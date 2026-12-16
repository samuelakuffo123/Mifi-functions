import type { IpcMain, IpcMainInvokeEvent } from "electron";
import { app, shell } from "electron";
import { z } from "zod";
import { IPC_CHANNELS } from "../../shared/ipc";
import { getSettings, updateSettings } from "../services/settings";
import { scanForDevices, getInterfaces } from "../services/discovery";
import { listDevices, getDevice, upsertDevice, removeDevice } from "../services/devices";
import { listDiagnostics, clearDiagnostics, logEvent } from "../services/logging";
import { listOperatorProfiles } from "../services/operators";
import { sendUssd, getUssdHistory, saveCommand, listSavedCommands, deleteSavedCommand } from "../services/ussd";
import { getLatestBalance, getBalanceHistory, refreshBalance } from "../services/balance";
import { exportDiagnostics } from "../services/diagnosticsExport";

function wrap<TArgs extends unknown[], TResult>(
  channel: string,
  schema: z.ZodType<TArgs> | null,
  handler: (...args: TArgs) => Promise<TResult> | TResult
) {
  return async (_event: IpcMainInvokeEvent, ...args: unknown[]) => {
    try {
      const parsed = schema ? schema.parse(args) : ([] as unknown as TArgs);
      return await handler(...(parsed as TArgs));
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      logEvent("error", "ipc", `IPC error on ${channel}`, { message });
      throw new Error(message);
    }
  };
}

const emptyArgs = z.tuple([]);

export function registerIpcHandlers(ipcMain: IpcMain): void {
  ipcMain.handle(IPC_CHANNELS.app.getVersion, wrap(IPC_CHANNELS.app.getVersion, emptyArgs, () => app.getVersion()));
  ipcMain.handle(IPC_CHANNELS.app.getPlatform, wrap(IPC_CHANNELS.app.getPlatform, emptyArgs, () => process.platform));
  ipcMain.handle(
    IPC_CHANNELS.app.openExternal,
    wrap(IPC_CHANNELS.app.openExternal, z.tuple([z.string().url()]), async (url: string) => {
      const parsed = new URL(url);
      if (parsed.protocol !== "https:") throw new Error("Only https links are allowed.");
      await shell.openExternal(url);
    })
  );

  ipcMain.handle(IPC_CHANNELS.settings.get, wrap(IPC_CHANNELS.settings.get, emptyArgs, () => getSettings()));
  ipcMain.handle(
    IPC_CHANNELS.settings.update,
    wrap(
      IPC_CHANNELS.settings.update,
      z.tuple([
        z.object({
          theme: z.enum(["light", "dark", "system"]).optional(),
          autoScanOnStartup: z.boolean().optional(),
          scanTimeoutMs: z.number().int().min(500).max(15000).optional(),
          manualGateway: z.string().optional(),
          diagnosticsEnabled: z.boolean().optional(),
          saveUssdHistory: z.boolean().optional(),
          saveBalanceHistory: z.boolean().optional(),
          selectedOperatorId: z.string().optional(),
          lastSelectedInterface: z.string().optional()
        })
      ]),
      (patch) => updateSettings(patch)
    )
  );

  ipcMain.handle(
    IPC_CHANNELS.discovery.scan,
    wrap(
      IPC_CHANNELS.discovery.scan,
      z.tuple([
        z
          .object({
            manualGateway: z.string().optional(),
            timeoutMs: z.number().int().min(500).max(10000).optional()
          })
          .optional()
      ]),
      (options) => scanForDevices(options ?? {})
    )
  );
  ipcMain.handle(IPC_CHANNELS.discovery.getInterfaces, wrap(IPC_CHANNELS.discovery.getInterfaces, emptyArgs, () => getInterfaces()));

  ipcMain.handle(IPC_CHANNELS.devices.list, wrap(IPC_CHANNELS.devices.list, emptyArgs, () => listDevices()));
  const deviceSchema = z.object({
    id: z.string().min(1),
    displayName: z.string().min(1).max(200),
    manufacturer: z.string().min(1).max(100),
    model: z.string().min(1).max(100),
    firmwareVersion: z.string().max(100).optional(),
    hardwareRevision: z.string().max(100).optional(),
    imei: z.string().max(40).optional(),
    serial: z.string().max(100).optional(),
    ipAddress: z.string().max(64).optional(),
    macAddress: z.string().max(64).optional(),
    connectionMethod: z.enum(["wifi", "usb", "unknown"]),
    usbVendorId: z.string().max(10).optional(),
    usbProductId: z.string().max(10).optional(),
    adapterId: z.string().max(100).optional(),
    confidence: z.number().int().min(0).max(100),
    capabilities: z.array(z.object({
      capability: z.enum(["device-info","signal","network-info","data-balance","ussd","sms-read","sms-send","usage-counters","wifi-settings","connected-clients"]),
      status: z.enum(["supported","unsupported","untested","requires-configuration"]),
      note: z.string().max(500).optional()
    })),
    firstSeenAt: z.string(),
    lastSeenAt: z.string()
  });

  ipcMain.handle(IPC_CHANNELS.devices.get, wrap(IPC_CHANNELS.devices.get, z.tuple([z.string().min(1)]), (id) => getDevice(id)));
  ipcMain.handle(IPC_CHANNELS.devices.upsert, wrap(IPC_CHANNELS.devices.upsert, z.tuple([deviceSchema]), (device) => upsertDevice(device as any)));
  ipcMain.handle(IPC_CHANNELS.devices.remove, wrap(IPC_CHANNELS.devices.remove, z.tuple([z.string().min(1)]), (id) => removeDevice(id)));

  ipcMain.handle(
    IPC_CHANNELS.ussd.send,
    wrap(
      IPC_CHANNELS.ussd.send,
      z.tuple([z.object({ deviceId: z.string().optional(), code: z.string().min(1).max(64) })]),
      (payload) => sendUssd(payload)
    )
  );
  ipcMain.handle(IPC_CHANNELS.ussd.history, wrap(IPC_CHANNELS.ussd.history, z.tuple([z.number().int().min(1).max(500).optional()]), (limit) => getUssdHistory(limit ?? 100)));
  ipcMain.handle(
    IPC_CHANNELS.ussd.saveCommand,
    wrap(
      IPC_CHANNELS.ussd.saveCommand,
      z.tuple([z.object({ label: z.string().min(1).max(80), code: z.string().min(1).max(64), operatorId: z.string().optional() })]),
      (cmd) => saveCommand(cmd)
    )
  );
  ipcMain.handle(IPC_CHANNELS.ussd.listSaved, wrap(IPC_CHANNELS.ussd.listSaved, emptyArgs, () => listSavedCommands()));
  ipcMain.handle(IPC_CHANNELS.ussd.deleteSaved, wrap(IPC_CHANNELS.ussd.deleteSaved, z.tuple([z.string().min(1)]), (id) => deleteSavedCommand(id)));

  ipcMain.handle(IPC_CHANNELS.balance.getLatest, wrap(IPC_CHANNELS.balance.getLatest, z.tuple([z.string().optional()]), (deviceId) => getLatestBalance(deviceId)));
  ipcMain.handle(
    IPC_CHANNELS.balance.history,
    wrap(IPC_CHANNELS.balance.history, z.tuple([z.string().optional(), z.number().int().min(1).max(500).optional()]), (deviceId, limit) => getBalanceHistory(deviceId, limit ?? 100))
  );
  ipcMain.handle(IPC_CHANNELS.balance.refresh, wrap(IPC_CHANNELS.balance.refresh, z.tuple([z.string().optional()]), (deviceId) => refreshBalance(deviceId)));

  ipcMain.handle(IPC_CHANNELS.operators.list, wrap(IPC_CHANNELS.operators.list, emptyArgs, () => listOperatorProfiles()));

  ipcMain.handle(IPC_CHANNELS.diagnostics.list, wrap(IPC_CHANNELS.diagnostics.list, z.tuple([z.number().int().min(1).max(1000).optional()]), (limit) => listDiagnostics(limit ?? 200)));
  ipcMain.handle(IPC_CHANNELS.diagnostics.clear, wrap(IPC_CHANNELS.diagnostics.clear, emptyArgs, () => clearDiagnostics()));
  ipcMain.handle(IPC_CHANNELS.diagnostics.export, wrap(IPC_CHANNELS.diagnostics.export, emptyArgs, () => exportDiagnostics()));
}
