# Device Compatibility

This file tracks **evidence-based** compatibility. No entry here means "supported" unless physically tested.

## Status legend

- **Supported**: verified on a real device/firmware (evidence recorded)
- **Untested**: implementation may exist but not validated on real hardware
- **Unsupported**: known not supported by device/protocol
- **Requires configuration**: may work but needs user setup (credentials/driver/etc.)

## Current build (no physical hardware tested)

| Manufacturer | Model | Firmware | Connection | Discovery | Identify | USSD | Balance | SMS | Notes |
|---|---|---|---:|---:|---:|---:|---:|---:|---|
| Huawei | (unknown) | (unknown) | Wi-Fi/USB | Untested | Untested | Untested | Untested | Untested | Fingerprint markers only; needs real HiLink test |
| ZTE | (unknown) | (unknown) | Wi-Fi/USB | Untested | Untested | Untested | Untested | Untested | Model/firmware protocol varies |
| TP-Link | (unknown) | (unknown) | Wi-Fi | Untested | Untested | Untested | Untested | Untested | Needs real device test |
| Generic USB modem | (unknown) | (unknown) | USB/COM | Untested | Untested | Not implemented | Not implemented | Not implemented | USB enumeration implemented; AT adapter not verified |

## How to add a verified device

1. Test on a real device (record exact model, firmware, Windows version).
2. Capture adapter logs/diagnostics (redacted).
3. Update this table with evidence and date.
4. Only then mark capabilities as Supported.
