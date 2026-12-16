# Network / Operator Integrations

## Separation of concerns

- **Device adapter**: talks to the MiFi device (HTTP/USB/serial) to execute actions like USSD send or read device counters.
- **Operator profile**: country/operator metadata and USSD presets (e.g., MTN Ghana balance code).

A device may support USSD transport but the operator menu/response format may differ.

## Ghana (initial market)

Profiles included (presets unverified, convenience only):
- MTN Ghana (`*138#` balance, `*124#` airtime, `*170#` self-care)
- Telecel Ghana (`*126#` balance, `*110#` self-care)
- AT Ghana (`*701#` balance, `*100#` self-care)

**These must be verified against official operator sources before being marked verified.** Menus change.

## Adding an operator

Add an entry in `src/main/services/operators.ts` with:
- id, name, country, mcc/mnc (if known)
- presets: label, code, kind, verified, lastVerifiedAt, notes

Do not hardcode operator logic into UI components.
