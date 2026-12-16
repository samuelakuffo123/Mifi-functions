export type ConnectionMethod = "wifi" | "usb" | "unknown";

export type Capability =
  | "device-info"
  | "signal"
  | "network-info"
  | "data-balance"
  | "ussd"
  | "sms-read"
  | "sms-send"
  | "usage-counters"
  | "wifi-settings"
  | "connected-clients";

export type CapabilityStatus = "supported" | "unsupported" | "untested" | "requires-configuration";

export type DiscoveryState =
  | "idle"
  | "scanning"
  | "candidate-found"
  | "identified"
  | "connected"
  | "unsupported"
  | "error";

export interface NetworkInterfaceInfo {
  name: string;
  friendlyName: string;
  address: string;
  netmask: string;
  mac?: string;
  gateway?: string;
  type: "wifi" | "ethernet" | "usb" | "other";
  active: boolean;
}

export interface DiscoveryCandidate {
  id: string;
  ip: string;
  source: "gateway-probe" | "usb" | "manual";
  connectionMethod: ConnectionMethod;
  manufacturerHint?: string;
  modelHint?: string;
  hostname?: string;
  title?: string;
  responseFingerprint?: string;
  confidence: number; // 0-100
  evidence: string[];
  requiresAuth?: boolean;
  reachable: boolean;
  probedAt: string;
}

export interface DeviceIdentity {
  manufacturer: string;
  model: string;
  firmwareVersion?: string;
  hardwareRevision?: string;
  imei?: string;
  serial?: string;
  ipAddress?: string;
  macAddress?: string;
  connectionMethod: ConnectionMethod;
  usbVendorId?: string;
  usbProductId?: string;
}

export interface DeviceCapabilityInfo {
  capability: Capability;
  status: CapabilityStatus;
  note?: string;
}

export interface DeviceRecord extends DeviceIdentity {
  id: string;
  displayName: string;
  adapterId?: string;
  lastSeenAt: string;
  firstSeenAt: string;
  confidence: number;
  capabilities: DeviceCapabilityInfo[];
}

export interface SignalInfo {
  rssi?: number; // dBm
  rsrp?: number;
  rsrq?: number;
  sinr?: number;
  signalPercent?: number;
  bars?: number; // 0-5
  networkType?: string; // LTE, 4G, 5G, etc.
  band?: string;
  registered?: boolean;
  roaming?: boolean;
}

export interface NetworkInfo {
  operatorName?: string;
  operatorCountry?: string;
  mcc?: string;
  mnc?: string;
  connectionStatus?: "connected" | "disconnected" | "connecting" | "unknown";
  ipAddress?: string;
  wanIpAddress?: string;
  dnsServers?: string[];
  ipv6Address?: string;
}

export interface DataBalance {
  amount?: number;
  unit?: "MB" | "GB" | "TB";
  remainingText?: string;
  expiryDate?: string;
  bundleName?: string;
  operatorName?: string;
  source: "operator-ussd" | "operator-api" | "device-counter" | "manual";
  confidence: "verified" | "unverified";
  retrievedAt: string;
  rawResponse?: string;
  note?: string;
}

export interface UsageSample {
  timestamp: string;
  rxBytes?: number;
  txBytes?: number;
  totalBytes?: number;
  source: "device-counter" | "windows-counter" | "app-estimate";
}

export interface UssdRequest {
  code: string;
  sessionId?: string;
  deviceId?: string;
}

export interface USSDResponse {
  success: boolean;
  sessionActive: boolean;
  message: string;
  raw?: string;
  errorCode?: string;
}

export interface UssdSession {
  id: string;
  deviceId?: string;
  startedAt: string;
  endedAt?: string;
  lastCode?: string;
  status: "idle" | "pending" | "active" | "completed" | "failed" | "cancelled";
  lastResponse?: string;
}

export interface SavedCommand {
  id: string;
  label: string;
  code: string;
  operatorId?: string;
  createdAt: string;
}

export interface OperatorProfile {
  id: string;
  name: string;
  country: string;
  mcc?: string;
  mnc?: string;
  presets: OperatorPreset[];
}

export interface OperatorPreset {
  id: string;
  label: string;
  code: string;
  kind: "balance" | "data-bundle" | "airtime" | "self-care" | "other";
  verified: boolean;
  lastVerifiedAt?: string;
  notes?: string;
}

export interface ScanResult {
  startedAt: string;
  finishedAt: string;
  interfaces: NetworkInterfaceInfo[];
  candidates: DiscoveryCandidate[];
  errors: string[];
}

export interface AppSettings {
  theme: "light" | "dark" | "system";
  autoScanOnStartup: boolean;
  scanTimeoutMs: number;
  manualGateway?: string;
  diagnosticsEnabled: boolean;
  saveUssdHistory: boolean;
  saveBalanceHistory: boolean;
  selectedOperatorId?: string;
  lastSelectedInterface?: string;
}

export interface DiagnosticEvent {
  id: string;
  level: "info" | "warn" | "error";
  source: string;
  message: string;
  details?: string;
  createdAt: string;
}
