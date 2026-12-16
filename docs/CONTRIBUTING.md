# Contributing

## Principles

- Preserve working behavior; prefer incremental vertical slices.
- Do not add fake device/operator data.
- Mark capabilities as Supported/Unsupported/Untested/Requires configuration based on evidence.
- Add/adjust tests for behavior changes.
- Keep Electron security boundaries intact.

## Dev workflow

1. Create a branch.
2. Make a focused change.
3. Run `npm run typecheck` and `npm run test`.
4. Update docs (especially compatibility) when behavior/capabilities change.
5. Open a PR with test evidence and hardware test notes (if applicable).

## Hardware-dependent changes

Any claim of device support must include:
- exact model + firmware
- connection method
- Windows version
- what was tested
- logs/screenshots (redacted)
