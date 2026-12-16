import type {
  AppSettings,
  DataBalance,
  DeviceRecord,
  DiagnosticEvent,
  DiscoveryCandidate,
  NetworkInterfaceInfo,
  OperatorProfile,
  SavedCommand,
  ScanResult,
  USSDResponse
} from "./types";

export const IPC_CHANNELS = {
  app: {
    getVersion: "app:getVersion",
    getPlatform: "app:getPlatform",
    openExternal: "app:openExternal"
  },
  settings: {
    get: "settings:get",
    update: "settings:update"
  },
  discovery: {
    scan: "discovery:scan",
    getInterfaces: "discovery:getInterfaces"
  },
  devices: {
    list: "devices:list",
    get: "devices:get",
    upsert: "devices:upsert",
    remove: "devices:remove"
  },
  ussd: {
    send: "ussd:send",
    history: "ussd:history",
    saveCommand: "ussd:saveCommand",
    listSaved: "ussd:listSaved",
    deleteSaved: "ussd:deleteSaved"
  },
  balance: {
    getLatest: "balance:getLatest",
    history: "balance:history",
    refresh: "balance:refresh"
  },
  operators: {
    list: "operators:list"
  },
  diagnostics: {
    list: "diagnostics:list",
    clear: "diagnostics:clear",
    export: "diagnostics:export"
  }
} as const;

export interface MiFiApi {
  app: {
    getVersion(): Promise<string>;
    getPlatform(): Promise<NodeJS.Platform>;
    openExternal(url: string): Promise<void>;
  };
  settings: {
    get(): Promise<AppSettings>;
    update(patch: Partial<AppSettings>): Promise<AppSettings>;
  };
  discovery: {
    scan(options?: { manualGateway?: string; timeoutMs?: number }): Promise<ScanResult>;
    getInterfaces(): Promise<NetworkInterfaceInfo[]>;
  };
  devices: {
    list(): Promise<DeviceRecord[]>;
    get(id: string): Promise<DeviceRecord | null>;
    upsert(device: DeviceRecord): Promise<DeviceRecord>;
    remove(id: string): Promise<void>;
  };
  ussd: {
    send(payload: { deviceId?: string; code: string }): Promise<USSDResponse>;
    history(limit?: number): Promise<Array<{ id: string; code: string; response: string; createdAt: string; deviceId?: string }>>;
    saveCommand(cmd: { label: string; code: string; operatorId?: string }): Promise<SavedCommand>;
    listSaved(): Promise<SavedCommand[]>;
    deleteSaved(id: string): Promise<void>;
  };
  balance: {
    getLatest(deviceId?: string): Promise<DataBalance | null>;
    history(deviceId?: string, limit?: number): Promise<DataBalance[]>;
    refresh(deviceId?: string): Promise<DataBalance>;
  };
  operators: {
    list(): Promise<OperatorProfile[]>;
  };
  diagnostics: {
    list(limit?: number): Promise<DiagnosticEvent[]>;
    clear(): Promise<void>;
    export(): Promise<{ path: string }>;
  };
}

export type IpcChannel = typeof IPC_CHANNELS;
