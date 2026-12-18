# Running h4ckCodePlug on macOS

h4ckCodePlug ships as a **universal** app: it runs natively on Apple Silicon and Intel Macs.

Until the project has an Apple Developer certificate, the app is not notarized, and macOS may block the first launch with "cannot be opened" or "is damaged".

## Allowing the first launch

1. Open the `.dmg` and drag **h4ckCodePlug** to **Applications**.
2. Right-click the app and choose **Open**, then confirm.
3. If it is still blocked, go to **System Settings > Privacy & Security**, scroll down and click **Open Anyway**.

If macOS says the app "is damaged", run this in Terminal:

```sh
xattr -dr com.apple.quarantine /Applications/h4ckCodePlug.app
```

## Programming cable

Most cables use USB-serial chips (FTDI, Prolific PL2303, CH340). Recent macOS versions recognize many of them. The **Radio & cable** tab lists the ports found (on macOS, pick the `/dev/cu.*` one). If your cable does not show up, install the driver from the chip maker.

## Official signing (for the maintainer)

The `release.yml` workflow is ready to sign and notarize. Add the `APPLE_CERTIFICATE`, `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY`, `APPLE_ID`, `APPLE_PASSWORD` and `APPLE_TEAM_ID` secrets to the repository (requires an Apple Developer account).
