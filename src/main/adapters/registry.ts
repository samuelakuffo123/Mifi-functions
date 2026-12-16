import type { MiFiAdapter } from "./types";

/**
 * Adapter registry.
 *
 * IMPORTANT: No real manufacturer adapter is registered as verified in this build.
 * Adapters must be added only after protocol evidence and physical device testing.
 * This prevents the app from claiming unsupported control capabilities.
 */
const adapters: MiFiAdapter[] = [];

export function registerAdapter(adapter: MiFiAdapter): void {
  if (!adapters.some((a) => a.id === adapter.id)) adapters.push(adapter);
}

export function listAdapters(): MiFiAdapter[] {
  return [...adapters];
}

export function getAdapterById(id: string): MiFiAdapter | undefined {
  return adapters.find((a) => a.id === id);
}

export async function detectAdapter(context: { ip?: string; candidate?: any; timeoutMs?: number }): Promise<MiFiAdapter | null> {
  let best: { adapter: MiFiAdapter; confidence: number } | null = null;
  for (const adapter of adapters) {
    try {
      const result = await adapter.detect(context);
      if (result.matches && (!best || result.confidence > best.confidence)) {
        best = { adapter, confidence: result.confidence };
      }
    } catch {
      // ignore adapter detection errors
    }
  }
  return best?.adapter ?? null;
}
