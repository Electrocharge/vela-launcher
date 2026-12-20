# Vela v0.1.0

An Android companion for Roblox configuration profiles, visual-asset preparation, and APK metadata inspection.

## Features

### Roblox Editor
- **Featured FFlags catalogue** with grouped suggestions, descriptions, value types, and add-to-profile actions.
- Create and manage local FFlag configuration profiles.
- Add, edit, remove, import, and export supported Boolean, number, and string flag values.
- Experimental Shizuku connection with explicit permission flow.
- Stage a validated `ClientAppSettings.json` to `/data/local/tmp/` and request an official Roblox restart.
- Clear Vela's staged FFlag file.
- Clear warnings that staging is experimental and Roblox may ignore the file; Vela does not claim that flags were applied.
- **Dark Texture Lab** for generating seamless 256×256 PNG texture tiles with speckle, grid, and diagonal patterns and a selectable base colour.
- Import an existing image and export a darker PNG replacement for creator use.
- **Skybox Studio** with panorama preview and six cube-face image slots (front, back, left, right, top, bottom).
- **Screen Stretch / Display preview** with 16:9, 20:9, 21:9 and custom width × height previews, plus stretch preview controls.
- Shortcuts to Android's Roblox app settings and device display settings; Android settings are device-level and may affect other apps.

### Launcher and profiles
- Detect the installed official Roblox Android package and show its installed version.
- Launch the official Roblox app through Android's normal launch intent.
- Shizuku-assisted experimental FFlag staging and restart from the launch screen.
- Local launcher instances with per-instance settings and data-folder isolation controls.
- Instance configuration for account association, frame-cap preference, graphics preference, auto-join selection, and fresh-cache behavior.
- Track instance boots, play duration, and last-played time.
- Manage experience favorites, recents, and a searchable experience directory within the app's simulated client session.
- Simulated client boot, joining, and place-session UI; these screens are Vela-side previews and do not create a second Roblox runtime.
- Start, stop, cancel, and leave the Vela client-session flow.

### Vela appearance
- Midnight, AMOLED, and Dusk interface themes.
- Ember, Violet, and Cyan accent colours.
- Clean, Grid, Grain, and Aurora Vela background textures.
- Reduce Motion preference.
- Live interface preview.

### APK Import / Inspector
- Select APK files and split APK archives for metadata inspection.
- Read package name, version name/code, split name, and signing-certificate SHA-256 fingerprint when available.
- Identify files belonging to the official `com.roblox.client` package.
- Inspect using a temporary private cache copy that is deleted after inspection.
- Does not install, execute, patch, modify, or re-sign imported APKs.

### Interface
- Responsive desktop sidebar and mobile bottom navigation.
- Animated page transitions and interactive editor tabs.
- Cinematic startup artwork and a post-startup credits dialog.
- Credits link to FastStrap and the creator's GitHub profile and acknowledge ChatGPT assistance.

## Important limitations
- Vela does not host Roblox inside its own activity or create an alternate Roblox client.
- FFlag staging to `/data/local/tmp/ClientAppSettings.json` is experimental; this is not Roblox's private configuration directory, and Roblox may ignore the file.
- Featured flags are suggestions, not a guarantee that Roblox currently allowlists or supports them on Android.
- Dark textures and skybox tools export creator assets; they do not replace Roblox's protected client textures or automatically change live experiences.
- Screen Stretch and resolution controls are previews. Android does not provide Vela with a supported API to change only Roblox's in-experience render resolution.
- The in-app client boot, join, and place screens are simulated Vela UI, not a Roblox runtime.

## Build
The normal push workflow creates a debug APK artifact. A signed release APK requires a release keystore configured as GitHub Actions repository secrets; see the release workflow instructions before creating a release tag.
