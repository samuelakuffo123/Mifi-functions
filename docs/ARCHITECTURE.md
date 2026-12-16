# Architecture

## Overview

MiFi Connect is a Windows-first Electron desktop app with a strict process boundary:

- **Renderer (React)**: UI only. No Node.js access. Calls a typed API exposed via preload.
- **Preload**: minimal, explicit API (`window.mifi`) using `contextBridge`. No arbitrary IPC.
- **Main process (Node/TypeScript)**: discovery, USB enumeration, adapters, persistence, validation, logging.

## Layers

1. **Presentation** (`src/renderer`): pages, components, design system.
2. **Shared contracts** (`src/shared`): types, IPC channel names, constants. Used by both sides.
3. **IPC/validation** (`src/main/ipc`): Zod-validated handlers; maps IPC to services.
4. **Services** (`src/main/services`): discovery, USB, settings, devices, USSD, balance, operators, diagnostics.
5. **Adapters** (`src/main/adapters`): manufacturer-specific integrations (contract defined; real adapters require hardware verification).
6. **Persistence** (`src/main/db`): SQLite (sql.js) + migrations.

## Discovery flow (Wi-Fi)

1. Enumerate active IPv4 interfaces (`os.networkInterfaces`).
2. Determine default gateways from Windows route table (`route print -4`).
3. Probe candidate gateways (bounded, private IPv4 only): manual gateway (optional) + interface gateways + common MiFi gateways.
4. Fetch `http://<ip>/` with a short timeout and small response cap.
5. Fingerprint response (title/server/body markers) to produce **candidates with confidence + evidence**.
6. Never claim a confirmed MiFi without adapter-level identification.

## Discovery flow (USB)

1. Enumerate PnP USB devices and serial ports via PowerShell (`Get-CimInstance Win32_PnPEntity`, `[IO.Ports.SerialPort]::GetPortNames()`).
2. Extract VID/PID/COM port hints.
3. Emit candidates with confidence/evidence (plausible only). No control is attempted without a verified adapter.

## USSD/Balance honesty model

- `ussd.send` validates the code and **refuses to simulate** operator responses when no verified adapter is connected.
- `balance.refresh` records an "unavailable/unverified" result with an explanatory note; it does not fabricate balances.
- Real USSD/balance requires a device adapter that can authenticate (if needed) and execute the vendor protocol (HTTP API or AT commands) on a physically tested device.

## Security model

- `contextIsolation: true`, `nodeIntegration: false`, navigation restricted, external links https-only via main.
- IPC inputs validated with Zod schemas.
- No secrets stored in renderer; diagnostics redact secret-like patterns.
- Local-only data storage (SQLite in Electron userData).

## Extending

- Add a manufacturer adapter implementing the adapter contract in `src/main/adapters/`.
- Register it in an adapter registry and select based on identification evidence.
- Add operator profiles/presets in `src/main/services/operators.ts` (data-driven).
- Add migrations in `src/main/db/database.ts` (append-only).
