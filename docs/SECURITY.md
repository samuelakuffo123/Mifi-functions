# Security & Privacy

## Security controls

- Electron hardening: `contextIsolation: true`, `nodeIntegration: false`, `webSecurity: true`, navigation restricted to app origin.
- Minimal preload API via `contextBridge` (no raw ipcRenderer exposure).
- IPC handlers validate all inputs with Zod schemas.
- External links: https-only, opened via main process after validation.
- Discovery probes restricted to private/link-local IPv4 targets; bounded concurrency/timeouts.
- No shell command execution exposed to renderer.
- Diagnostics redact common secret patterns (password/token/cookie/authorization).

## Data stored locally

SQLite DB in Electron `userData`:
- device metadata (model/ip/ids/capabilities)
- USSD history (if enabled)
- balance history (if enabled)
- saved commands
- settings
- diagnostic events (if enabled)

## Data NOT collected / not sent

- No telemetry, no automatic uploads.
- No cloud sync by default.
- No credential storage in plaintext (and no credential capture in this build).

## User controls

- Toggle USSD history, balance history, diagnostics.
- Clear diagnostics.
- Export diagnostics manually (local file).

## Reporting issues

Review exported diagnostics before sharing. Remove any remaining sensitive information.
