import { contextBridge, ipcRenderer } from "electron";
import { IPC_CHANNELS, type MiFiApi } from "../shared/ipc";

const api: MiFiApi = {
  app: {
    getVersion: () => ipcRenderer.invoke(IPC_CHANNELS.app.getVersion),
    getPlatform: () => ipcRenderer.invoke(IPC_CHANNELS.app.getPlatform),
    openExternal: (url: string) => ipcRenderer.invoke(IPC_CHANNELS.app.openExternal, url)
  },
  settings: {
    get: () => ipcRenderer.invoke(IPC_CHANNELS.settings.get),
    update: (patch) => ipcRenderer.invoke(IPC_CHANNELS.settings.update, patch)
  },
  discovery: {
    scan: (options) => ipcRenderer.invoke(IPC_CHANNELS.discovery.scan, options),
    getInterfaces: () => ipcRenderer.invoke(IPC_CHANNELS.discovery.getInterfaces)
  },
  devices: {
    list: () => ipcRenderer.invoke(IPC_CHANNELS.devices.list),
    get: (id) => ipcRenderer.invoke(IPC_CHANNELS.devices.get, id),
    upsert: (device) => ipcRenderer.invoke(IPC_CHANNELS.devices.upsert, device),
    remove: (id) => ipcRenderer.invoke(IPC_CHANNELS.devices.remove, id)
  },
  ussd: {
    send: (payload) => ipcRenderer.invoke(IPC_CHANNELS.ussd.send, payload),
    history: (limit) => ipcRenderer.invoke(IPC_CHANNELS.ussd.history, limit),
    saveCommand: (cmd) => ipcRenderer.invoke(IPC_CHANNELS.ussd.saveCommand, cmd),
    listSaved: () => ipcRenderer.invoke(IPC_CHANNELS.ussd.listSaved),
    deleteSaved: (id) => ipcRenderer.invoke(IPC_CHANNELS.ussd.deleteSaved, id)
  },
  balance: {
    getLatest: (deviceId) => ipcRenderer.invoke(IPC_CHANNELS.balance.getLatest, deviceId),
    history: (deviceId, limit) => ipcRenderer.invoke(IPC_CHANNELS.balance.history, deviceId, limit),
    refresh: (deviceId) => ipcRenderer.invoke(IPC_CHANNELS.balance.refresh, deviceId)
  },
  operators: {
    list: () => ipcRenderer.invoke(IPC_CHANNELS.operators.list)
  },
  diagnostics: {
    list: (limit) => ipcRenderer.invoke(IPC_CHANNELS.diagnostics.list, limit),
    clear: () => ipcRenderer.invoke(IPC_CHANNELS.diagnostics.clear),
    export: () => ipcRenderer.invoke(IPC_CHANNELS.diagnostics.export)
  }
};

contextBridge.exposeInMainWorld("mifi", api);

export type { MiFiApi };
