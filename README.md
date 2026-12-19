# Vela

Android build of the Vela instance launcher. GitHub Actions produces a debug APK you can install on a phone.

## Download the APK

1. Open the **Actions** tab on this repository.
2. Open the latest **Android APK** run (it starts on every push to `main`).
3. When the run is green, download the **vela-debug-apk** artifact at the bottom of the run page.
4. Unzip it and install `app-debug.apk`. Android will ask you to allow installs from your browser or files app.

The artifact is a debug build, so it is not signed for the Play Store.

## What this app is

Vela boots isolated client sessions: each instance has its own build channel, profile, pins, and data folder. The APK is that launcher, packaged with a WebView.

It does not include, download, or modify the official Roblox app, and it does not inject code into it.
