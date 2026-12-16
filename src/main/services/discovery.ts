import http from "http";
import { COMMON_GATEWAYS } from "../../shared/constants";
import type { DiscoveryCandidate, NetworkInterfaceInfo, ScanResult } from "../../shared/types";
import { listNetworkInterfaces } from "./network";
import { logEvent } from "./logging";
import { uid, nowIso } from "../db/database";
import { scanUsbCandidates } from "./usb";

export interface ScanOptions {
  manualGateway?: string;
  timeoutMs?: number;
  maxProbes?: number;
  includeUsb?: boolean;
}

interface ProbeResult {
  ip: string;
  ok: boolean;
  status?: number;
  title?: string;
  server?: string;
  wwwAuthenticate?: string;
  bodySnippet?: string;
  finalUrl?: string;
  requiresAuth: boolean;
}

const HUAWEI_MARKERS = ["huaweimobilewifi", "hilink", "huawei", "mobile wifi", "lte cpe", "e5573", "e5577", "e8372"];
const ZTE_MARKERS = ["zte", "webui", "zte corporation", "mf920", "mf927", "mf971"];
const TPLINK_MARKERS = ["tp-link", "tplink", "m7350", "m7450", "m7650", "m7200"];

function isPrivateIpv4(ip: string): boolean {
  const parts = ip.split(".").map((n) => Number(n));
  if (parts.length !== 4 || parts.some((n) => Number.isNaN(n) || n < 0 || n > 255)) return false;
  const [a, b] = parts;
  if (a === 10) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 127) return true;
  if (a === 169 && b === 254) return true;
  return false;
}

async function probeHttp(ip: string, timeoutMs: number): Promise<ProbeResult> {
  const url = `http://${ip}/`;
  return new Promise((resolve) => {
    const req = http.get(
      url,
      {
        timeout: timeoutMs,
        headers: {
          "User-Agent": "MiFi-Connect/0.1 (Discovery; Windows)",
          "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8"
        }
      },
      (res) => {
        const chunks: Buffer[] = [];
        let total = 0;
        res.on("data", (c: Buffer) => {
          total += c.length;
          if (total <= 64 * 1024) chunks.push(c);
          if (total > 64 * 1024) {
            try { res.destroy(); } catch { /* ignore */ }
          }
        });
        res.on("end", () => {
          const body = Buffer.concat(chunks).toString("utf8");
          const titleMatch = body.match(/<title[^>]*>([^<]{1,200})<\/title>/i);
          resolve({
            ip,
            ok: true,
            status: res.statusCode,
            title: titleMatch ? titleMatch[1].trim() : undefined,
            server: typeof res.headers["server"] === "string" ? res.headers["server"] : undefined,
            wwwAuthenticate: typeof res.headers["www-authenticate"] === "string" ? res.headers["www-authenticate"] : undefined,
            bodySnippet: body.slice(0, 2000),
            finalUrl: url,
            requiresAuth: res.statusCode === 401 || res.statusCode === 403
          });
        });
      }
    );

    req.on("timeout", () => {
      req.destroy();
      resolve({ ip, ok: false, requiresAuth: false });
    });
    req.on("error", () => {
      resolve({ ip, ok: false, requiresAuth: false });
    });
  });
}

function fingerprintProbe(probe: ProbeResult): { manufacturerHint?: string; confidence: number; evidence: string[] } {
  const evidence: string[] = [];
  let manufacturerHint: string | undefined;
  let score = 0;

  if (!probe.ok) return { confidence: 0, evidence };

  evidence.push(`HTTP ${probe.status ?? "response"} from ${probe.ip}`);
  if (probe.title) evidence.push(`title: ${probe.title}`);
  if (probe.server) evidence.push(`server: ${probe.server}`);
  if (probe.requiresAuth) evidence.push("requires authentication");

  const hay = `${probe.title ?? ""} ${probe.server ?? ""} ${probe.bodySnippet ?? ""}`.toLowerCase();

  const hasHuawei = HUAWEI_MARKERS.some((m) => hay.includes(m));
  const hasZte = ZTE_MARKERS.some((m) => hay.includes(m));
  const hasTplink = TPLINK_MARKERS.some((m) => hay.includes(m));

  if (hasHuawei) {
    manufacturerHint = "Huawei";
    score += 60;
    evidence.push("fingerprint: Huawei markers detected");
  } else if (hasZte) {
    manufacturerHint = "ZTE";
    score += 60;
    evidence.push("fingerprint: ZTE markers detected");
  } else if (hasTplink) {
    manufacturerHint = "TP-Link";
    score += 55;
    evidence.push("fingerprint: TP-Link markers detected");
  } else if (probe.title || probe.server) {
    score += 15;
    evidence.push("generic web admin detected (not confirmed as MiFi)");
  }

  if (probe.requiresAuth && score < 30) score = 30;

  return { manufacturerHint, confidence: Math.min(100, score), evidence };
}

function buildCandidate(
  probe: ProbeResult,
  source: DiscoveryCandidate["source"],
  connectionMethod: DiscoveryCandidate["connectionMethod"]
): DiscoveryCandidate {
  const fp = fingerprintProbe(probe);
  return {
    id: uid("cand"),
    ip: probe.ip,
    source,
    connectionMethod,
    manufacturerHint: fp.manufacturerHint,
    title: probe.title,
    responseFingerprint: probe.server,
    confidence: fp.confidence,
    evidence: fp.evidence,
    requiresAuth: probe.requiresAuth,
    reachable: probe.ok,
    probedAt: nowIso()
  };
}

function uniqueIps(values: string[]): string[] {
  return Array.from(new Set(values.filter(Boolean)));
}

export async function scanForDevices(options: ScanOptions = {}): Promise<ScanResult> {
  const startedAt = nowIso();
  const timeoutMs = Math.max(500, Math.min(options.timeoutMs ?? 2500, 10000));
  const includeUsb = options.includeUsb !== false;
  const interfaces = listNetworkInterfaces();
  const errors: string[] = [];

  const ips: Array<{ ip: string; source: DiscoveryCandidate["source"]; method: DiscoveryCandidate["connectionMethod"] }> = [];

  if (options.manualGateway) {
    const ip = options.manualGateway.trim();
    if (isPrivateIpv4(ip)) {
      ips.push({ ip, source: "manual", method: "wifi" });
    } else {
      errors.push(`Manual gateway ${ip} is not a private IPv4 address; ignored for safety.`);
    }
  }

  for (const iface of interfaces) {
    if (iface.gateway && isPrivateIpv4(iface.gateway)) {
      const method = iface.type === "usb" ? "usb" : "wifi";
      ips.push({ ip: iface.gateway, source: "gateway-probe", method });
    }
  }

  for (const ip of COMMON_GATEWAYS) {
    ips.push({ ip, source: "gateway-probe", method: "wifi" });
  }

  const deduped = uniqueIps(ips.map((x) => x.ip)).slice(0, options.maxProbes ?? 8);
  const lookup = new Map(ips.map((x) => [x.ip, x]));

  logEvent("info", "discovery", "Starting network scan", {
    interfaceCount: interfaces.length,
    targets: deduped,
    timeoutMs,
    includeUsb
  });

  const probes = await Promise.all(
    deduped.map(async (ip) => {
      try {
        return await probeHttp(ip, timeoutMs);
      } catch (e) {
        errors.push(`Probe failed for ${ip}: ${e instanceof Error ? e.message : String(e)}`);
        return { ip, ok: false, requiresAuth: false } as ProbeResult;
      }
    })
  );

  const candidates: DiscoveryCandidate[] = [];
  for (const probe of probes) {
    if (!probe.ok) continue;
    const meta = lookup.get(probe.ip);
    const candidate = buildCandidate(probe, meta?.source ?? "gateway-probe", meta?.method ?? "wifi");
    candidates.push(candidate);
  }

  if (includeUsb) {
    try {
      const usbCandidates = await scanUsbCandidates();
      candidates.push(...usbCandidates);
    } catch (e) {
      errors.push(`USB scan failed: ${e instanceof Error ? e.message : String(e)}`);
      logEvent("warn", "discovery", "USB scan failed", { message: e instanceof Error ? e.message : String(e) });
    }
  }

  candidates.sort((a, b) => b.confidence - a.confidence);

  const result: ScanResult = {
    startedAt,
    finishedAt: nowIso(),
    interfaces,
    candidates,
    errors
  };

  logEvent("info", "discovery", "Scan completed", {
    candidateCount: candidates.length,
    errorCount: errors.length
  });

  return result;
}

export function getInterfaces(): NetworkInterfaceInfo[] {
  return listNetworkInterfaces();
}
