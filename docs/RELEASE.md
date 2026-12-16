# Release

## Build artifacts

```powershell
npm install
npm run dist
```

Produces (via electron-builder):
- NSIS installer (`MiFi Connect-<version>-x64.exe`)
- Portable executable

Output directory: `release/`

## Pre-release checklist

- [ ] `npm run typecheck` passes
- [ ] `npm run test` passes
- [ ] `npm run build` passes
- [ ] App launches on Windows 10 and Windows 11
- [ ] Wi-Fi discovery tested on real network
- [ ] USB enumeration tested with real device
- [ ] At least one real device adapter physically verified (or release marked as discovery-only)
- [ ] Diagnostics export reviewed for secret leakage
- [ ] Version bumped in `package.json`
- [ ] Release notes updated
- [ ] Code signing configured (if cert available) - do NOT claim signed if not

## Code signing

Configure electron-builder signing env vars/cert only when credentials are available. Unsigned builds must be labeled as unsigned.

## Updates

No automatic update server is configured in this build. Manual download/install is the safe default until a signed update channel is implemented.
