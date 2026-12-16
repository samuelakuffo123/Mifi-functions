# Development

## Prerequisites

- Windows 10/11 (target platform)
- Node.js 20+ (tested with Node 24)
- npm

## Install

```powershell
npm install
```

## Run (dev)

```powershell
npm run dev
```

This starts Vite (renderer) and compiles/runs Electron (main/preload).

## Tests

```powershell
npm run test
npm run typecheck
```

## Build

```powershell
npm run build
```

## Package (Windows)

```powershell
npm run dist
```

Outputs to `release/`.

## Notes

- USB enumeration uses PowerShell (`powershell.exe`). If PowerShell execution is restricted by policy, USB discovery may return limited results; Wi-Fi gateway probing will still work.
- The SQLite DB is stored in Electron `userData` (e.g. `%APPDATA%/MiFi Connect/mifi-connect.sqlite`).
