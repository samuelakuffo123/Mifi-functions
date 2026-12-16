# MiFi Connect

MiFi Connect is a local-first Windows desktop application for discovering and managing compatible MiFi/mobile hotspot devices over **Wi-Fi** and **USB**.

This repository contains a production-oriented foundation (Electron + React + TypeScript + SQLite) with:

- Real local network discovery (active interface gateways + bounded common gateway probing)
- Real Windows USB/COM enumeration (PowerShell/Windows device interfaces)
- A modular device adapter framework and typed IPC boundary
- Honest capability reporting (no fake balances / no simulated USSD success)
- Ghana operator presets (MTN, Telecel, AT) marked as unverified convenience presets
- Local diagnostics export (redacted) and local SQLite persistence

## Status (important)

**No physical MiFi hardware was available in this development environment.**  
The app performs real local discovery and USB enumeration, but device-specific USSD/balance/SMS/network-control integrations are **untested** until validated against real devices/firmware. The UI and services intentionally refuse to fabricate results.

## Tech stack

- Electron (secure IPC, contextIsolation enabled)
- React + TypeScript + Vite
- Tailwind CSS + Lucide icons
- SQLite (`sql.js`, persisted locally) with migrations
- Vitest for unit/integration tests

## Quick start (development)

```powershell
npm install
npm run dev
```

## Build

```powershell
npm run build
npm run dist
```

`npm run dist` produces Windows NSIS + portable artifacts via `electron-builder`.

## Project structure

See `docs/ARCHITECTURE.md`.

## Safety / honesty guarantees

- No fake "connected" state without evidence
- No fabricated operator balance values
- USSD send requires a verified device adapter (returns a clear "not available" error otherwise)
- Scans are bounded to private/local targets (active gateways, common private gateways, optional manual private IP)
- Diagnostics are local-only and secrets are redacted

## Documentation

- `docs/ARCHITECTURE.md`
- `docs/DEVELOPMENT.md`
- `docs/DEVICE_COMPATIBILITY.md`
- `docs/NETWORKING.md`
- `docs/SECURITY.md`
- `docs/TESTING.md`
- `docs/RELEASE.md`

## License

MIT (see `LICENSE` if added).
