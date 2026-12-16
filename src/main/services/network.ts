import os from "os";
import type { NetworkInterfaceInfo } from "../../shared/types";

function classifyInterface(name: string): NetworkInterfaceInfo["type"] {
  const n = name.toLowerCase();
  if (n.includes("wi-fi") || n.includes("wifi") || n.includes("wlan") || n.includes("wireless")) return "wifi";
  if (n.includes("usb") || n.includes("ndis") || n.includes("mobile") || n.includes("remote")) return "usb";
  if (n.includes("ethernet") || n.includes("eth") || n.includes("lan")) return "ethernet";
  return "other";
}

function getDefaultGateways(): Map<string, string> {
  // Parse `route print` output on Windows to map interface IP -> gateway.
  const map = new Map<string, string>();
  if (process.platform !== "win32") return map;
  try {
    // Lazy require to avoid issues in non-electron contexts
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { execSync } = require("child_process") as typeof import("child_process");
    const out = execSync("route print -4", { encoding: "utf8", timeout: 3000 });
    const lines = out.split(/\r?\n/);
    for (const line of lines) {
      // Active routes: Destination Netmask Gateway Interface Metric
      // Default route has destination 0.0.0.0
      const m = line.trim().match(/^0\.0\.0\.0\s+0\.0\.0\.0\s+(\S+)\s+(\S+)\s+(\d+)/);
      if (m) {
        const gateway = m[1];
        const iface = m[2];
        if (gateway && gateway !== "On-link" && iface) {
          // Only keep first (lowest metric appears first in table generally)
          if (!map.has(iface)) map.set(iface, gateway);
        }
      }
    }
  } catch {
    // Best-effort; absence of gateway info is handled upstream.
  }
  return map;
}

export function listNetworkInterfaces(): NetworkInterfaceInfo[] {
  const nets = os.networkInterfaces();
  const gateways = getDefaultGateways();
  const result: NetworkInterfaceInfo[] = [];

  for (const [name, addrs] of Object.entries(nets)) {
    if (!addrs) continue;
    for (const addr of addrs) {
      if (addr.family !== "IPv4" || addr.internal) continue;
      const gateway = gateways.get(addr.address);
      result.push({
        name,
        friendlyName: name,
        address: addr.address,
        netmask: addr.netmask,
        mac: addr.mac,
        gateway,
        type: classifyInterface(name),
        active: true
      });
    }
  }

  // Sort: wifi first, then usb, then others; prefer those with gateways
  result.sort((a, b) => {
    const score = (x: NetworkInterfaceInfo) =>
      (x.gateway ? 10 : 0) +
      (x.type === "wifi" ? 5 : x.type === "usb" ? 4 : x.type === "ethernet" ? 2 : 0);
    return score(b) - score(a);
  });

  return result;
}

export function getPrimaryGateway(): string | undefined {
  const ifaces = listNetworkInterfaces();
  const withGateway = ifaces.find((i) => i.gateway && (i.type === "wifi" || i.type === "usb" || i.type === "ethernet"));
  return withGateway?.gateway;
}
