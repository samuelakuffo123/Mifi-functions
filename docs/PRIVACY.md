# Privacy

MiFi Connect is local-first.

## What stays on your device
- Saved device metadata (manufacturer/model/IP/identifiers you choose to save)
- USSD history and saved commands (if enabled)
- Balance history (if enabled)
- App settings
- Diagnostic logs (if enabled)

Stored in: `%APPDATA%\MiFi Connect\mifi-connect.sqlite` (Windows).

## What is not collected
- No analytics/telemetry.
- No automatic upload of device data, SMS, USSD responses, or credentials.
- No third-party tracking.

## Diagnostics
Diagnostics can be exported manually as a JSON file. The app redacts common secret patterns, but you should review the file before sharing.

## Clearing data
- Use Settings to clear diagnostics.
- Disable history saving in Settings.
- Delete `%APPDATA%\MiFi Connect` to remove all local app data.
