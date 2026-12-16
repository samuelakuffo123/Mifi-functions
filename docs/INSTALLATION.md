# Installation (Windows)

## End users (when a release is published)

1. Download the latest `MiFi Connect` installer (`.exe`) or portable build from the release page.
2. Run the installer (unsigned builds may show a SmartScreen warning; only install builds you trust).
3. Launch **MiFi Connect** from Start Menu/Desktop.
4. Connect your MiFi via Wi-Fi or USB and click **Scan for devices**.

## Portable build

Run the portable `.exe` directly. App data (SQLite DB, settings) is stored in your Windows user profile (`%APPDATA%\MiFi Connect`).

## Uninstall

Use Windows "Apps & features" (installed version) or delete the portable executable. To remove local data, also delete `%APPDATA%\MiFi Connect` (this removes saved devices/history).

## Troubleshooting

- If no device is found, confirm the MiFi admin page opens in a browser and set the manual gateway in Settings.
- For USB devices, install the manufacturer driver if needed and confirm a COM/modem device appears in Device Manager.
- Export diagnostics from Settings when reporting issues (review/redact before sharing).
