# Device Adapters

## Purpose

Device adapters isolate manufacturer/model/firmware-specific protocols from the rest of the app.

## Contract (conceptual)

An adapter should declare:
- `id`, `manufacturer`, `supportedModels`
- `detect(context)` - can this adapter handle the candidate?
- `identify(context)` - return device identity
- `getCapabilities(context)` - return supported/unsupported/untested capabilities
- optional capability methods: `getDeviceStatus`, `getSignalStrength`, `getNetworkInfo`, `getDataBalance`, `sendUSSD`, etc.

See `src/shared/types.ts` for capability/status types.

## Rules

- Never claim support without physical verification.
- All network/serial calls must have timeouts and structured errors.
- Do not bypass authentication.
- Parse responses defensively; handle firmware differences.
- Map adapter errors to user-safe messages (no secrets).

## Adding an adapter

1. Create `src/main/adapters/<vendor>.ts`.
2. Implement the contract.
3. Register in a registry/factory.
4. Add tests with recorded fixtures (sanitized).
5. Physically test and update `docs/DEVICE_COMPATIBILITY.md`.

## Current state

No vendor adapter is verified in this build. Discovery fingerprints exist for Huawei/ZTE/TP-Link as hints only.
