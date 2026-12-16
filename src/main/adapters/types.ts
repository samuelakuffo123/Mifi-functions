import type { Capability, DeviceIdentity, SignalInfo, NetworkInfo, DataBalance, USSDResponse, DiscoveryCandidate } from "../../shared/types";

export interface DeviceContext {
  ip?: string;
  candidate?: DiscoveryCandidate;
  timeoutMs?: number;
}

export interface DetectionResult {
  matches: boolean;
  confidence: number;
  evidence: string[];
}

export interface DeviceStatus {
  reachable: boolean;
  authenticated?: boolean;
  connectionStatus?: "connected" | "disconnected" | "connecting" | "unknown";
  raw?: Record<string, unknown>;
}

export interface MiFiAdapter {
  id: string;
  manufacturer: string;
  supportedModels: string[];
  detect(context: DeviceContext): Promise<DetectionResult>;
  identify(context: DeviceContext): Promise<DeviceIdentity>;
  getCapabilities(context: DeviceContext): Promise<Capability[]>;
  getDeviceStatus?(context: DeviceContext): Promise<DeviceStatus>;
  getSignalStrength?(context: DeviceContext): Promise<SignalInfo>;
  getNetworkInfo?(context: DeviceContext): Promise<NetworkInfo>;
  getDataBalance?(context: DeviceContext): Promise<DataBalance>;
  sendUSSD?(context: DeviceContext, code: string): Promise<USSDResponse>;
}

export function capabilityMap(capabilities: Capability[]) {
  const all: Capability[] = [
    "device-info","signal","network-info","data-balance","ussd","sms-read","sms-send","usage-counters","wifi-settings","connected-clients"
  ];
  return all.map((c) => ({ capability: c, status: capabilities.includes(c) ? "supported" : "unsupported" as const }));
}
