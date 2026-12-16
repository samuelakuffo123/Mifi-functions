# Testing

## Automated tests

Run:

```powershell
npm run test
```

### What is covered

- USSD code validation (`tests/ussd.test.ts`)
- SQLite persistence for devices and saved USSD commands (`tests/db.test.ts`)
- Diagnostic redaction (`tests/logging.test.ts`)

## Manual / hardware validation (required before claiming support)

Because MiFi protocols vary by manufacturer/model/firmware, physical testing is required.

### Test matrix template

| Date | Manufacturer | Model | Firmware | Connection | Windows | Driver | Capability | Result | Evidence |
|---|---|---|---|---|---|---|---|---|---|
|  |  |  |  | Wi-Fi/USB |  |  | Discovery/Identify/USSD/Balance/SMS | Pass/Fail | logs/screenshots |

## What was NOT verified in this environment

- No real MiFi hardware connected.
- No real USSD send/receive against a live operator/device.
- No real operator balance retrieval.
- No Windows installer execution on a clean machine (build config provided; needs CI/Windows machine to produce artifacts).

## Safety checks performed by design

- USSD send returns explicit "no verified adapter" error (no fake success).
- Balance refresh returns explicit unverified/unavailable record (no fake balance).
- Discovery probes only private/local targets with bounded timeouts.
