import type { MiFiApi } from "../shared/ipc";

declare global {
  interface Window {
    mifi: MiFiApi;
  }
}

export {};
