# Vela

Android companion launcher for Roblox configuration profiles and APK metadata inspection.

## Download the APK

1. Open the **Actions** tab on this repository.
2. Open the latest **Android APK** run (it starts on every push to `main`).
3. When the run is green, download the **vela-debug-apk** artifact.
4. Unzip it and install `app-debug.apk`.

The artifact is a debug build, not a Play Store release.

## Current capabilities

- Detects the official Roblox Android package and displays its installed version.
- Opens the installed official Roblox app through Android's normal launch intent.
- Keeps Vela-side configuration profiles in Vela's private app storage.
- Inspects user-selected APK files and split APK sets: package name, version, split name, and signing-certificate SHA-256 fingerprint.
- APK inspection uses a temporary cache copy and deletes it afterward. Imported APKs are not installed, modified, re-signed, or executed.

## Important limitations

Vela does not boot Roblox inside its own activity, create a second Roblox client, or claim that its saved FFlags have been applied. The APK Import screen is a metadata inspector, not an alternative-client installer. Roblox's Android client does not expose a supported third-party client-hosting interface.
