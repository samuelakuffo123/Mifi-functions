# Networking

## Wi-Fi discovery

MiFi Connect uses a bounded, local-only strategy:

1. List active IPv4 interfaces (Windows).
2. Parse the default gateway from `route print -4`.
3. Probe (HTTP GET `/`, short timeout, 64KB cap):
   - user-provided manual gateway (private IPv4 only)
   - default gateways of active interfaces
   - common MiFi gateways: `192.168.8.1`, `192.168.0.1`, `192.168.1.1`, `192.168.10.1`, `192.168.100.1`, `10.0.0.1`
4. Fingerprint responses using title/server/body markers (Huawei/ZTE/TP-Link hints).
5. Report candidates with **confidence + evidence**. A generic web admin is not labeled as a confirmed MiFi.

### Safety limits
- Private/link-local IPv4 only for probing targets.
- Bounded probe count (default max 8).
- Short timeouts (default 2500ms, configurable).
- No aggressive subnet sweeps.

## USB discovery

- Enumerates PnP USB entities and COM ports via PowerShell.
- Extracts VID/PID/COM port.
- Surfaces plausible modem/serial/network candidates with evidence.
- Does not attempt AT commands without an explicit verified adapter.

## Known limitations

- Some MiFi admin UIs require authentication before revealing model info.
- Some devices expose management only on specific ports/paths.
- USB control may require manufacturer drivers and may not expose AT/diagnostic interfaces.
- VPNs/virtual adapters can add confusing gateways; the UI allows manual gateway selection.
