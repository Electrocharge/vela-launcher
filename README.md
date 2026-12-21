# 🌌 Vela v0.1.0
### Your Roblox companion. Your profiles. Your creative toolkit.

Vela is an Android companion for Roblox configuration profiles, creator-asset preparation, official-app launching, and APK metadata inspection.

> **✨ What's inside:** Roblox Editor · Featured FFlags · Shizuku staging · Dark Texture Lab · Skybox Studio · Screen Stretch previews · Launcher profiles · Appearance themes · APK Inspector

## 🎮 Roblox Editor
- ⭐ **Featured FFlags catalogue** — grouped suggestions, descriptions, value types, and quick add actions.
- 🧩 **FFlag profiles** — create, edit, remove, import, and export Boolean, number, and string values.
- 🔗 **Shizuku integration (experimental)** — permission flow, validated config staging, restart request, and staged-file clearing.
- 🌑 **Dark Texture Lab** — seamless 256×256 PNG tiles with speckle, grid, and diagonal patterns plus selectable colours.
- 🖼️ **Image darkener** — import an image and export a darker PNG replacement for creator use.
- 🌤️ **Skybox Studio** — panorama preview and six cube-face image slots.
- 📐 **Screen Stretch / Display Preview** — 16:9, 20:9, 21:9, and custom width × height previews.
- ⚙️ Shortcuts to Android's Roblox app settings and device display settings.

## 🚀 Launcher & Profiles
- 📱 Detect the official Roblox Android package and show its installed version.
- ▶️ Launch Roblox through Android's normal launch intent.
- 🗂️ Local launcher instances with per-instance settings and data-folder isolation controls.
- 🎛️ Instance preferences for account association, frame-cap preference, graphics preference, auto-join selection, and fresh-cache behaviour.
- ⏱️ Track instance boots, play duration, and last-played time.
- ❤️ Manage experience favourites, recents, and a searchable experience directory within Vela's simulated client session.
- 🧭 Simulated boot, joining, and place-session UI, with start, stop, cancel, and leave controls.

## 🎨 Vela Appearance
- 🌙 **Themes:** Midnight, AMOLED, and Dusk.
- 🎨 **Accent colours:** Ember, Violet, and Cyan.
- ✨ **Backgrounds:** Clean, Grid, Grain, and Aurora.
- ♿ Reduce Motion preference and live appearance preview.

## 📦 APK Import & Inspector
- 📂 Select APK files and split APK archives for metadata inspection.
- 🔍 Read package name, version name/code, and split name.
- 🔐 Read signing-certificate SHA-256 fingerprints when available.
- 🤖 Identify APKs belonging to the official `com.roblox.client` package.
- 🧹 Inspect through a temporary private cache copy deleted after inspection.
- 🛡️ Imported APKs are not installed, executed, patched, modified, or re-signed.

## 💫 Interface
- 📱 Responsive desktop sidebar and mobile bottom navigation.
- 🪄 Refined navigation, editor tabs, focus feedback, and animated page transitions.
- 🎬 Cinematic startup artwork and post-startup credits dialog.
- 💌 Credits acknowledge the projects and people that helped inspire and shape Vela.

## 🛡️ Roblox moderation & account responsibility

Roblox controls its own moderation and account-enforcement decisions. Vela cannot predict, prevent, reverse, or guarantee protection from warnings, suspensions, bans, or other moderation actions. Using Vela, editing or staging FFlags, or changing related settings is at your own risk. You are responsible for the settings you choose to use and for complying with Roblox's Terms of Use and Community Standards. To the fullest extent permitted by applicable law, Vela's developers are not responsible for Roblox account restrictions or loss of access arising from your use of Vela or settings you choose to apply.

## ⚠️ Important Limitations
- Vela launches the **official Roblox Android app**; it does not host Roblox or create an alternate Roblox runtime.
- Shizuku staging is experimental. `/data/local/tmp/ClientAppSettings.json` is **not Roblox's private configuration directory**, and Roblox may ignore it.
- Featured flags are suggestions, not proof that Roblox currently allowlists or supports them on Android.
- Texture and skybox tools export creator assets; they do not replace protected Roblox client textures or automatically change live experiences.
- Screen Stretch and resolution controls are previews. Android provides no supported Vela API to change only Roblox's in-experience render resolution.
- Boot, join, and place-session screens are simulated Vela UI, not a Roblox runtime.

## 🙌 Credits
Vela was developed with assistance from ChatGPT. **LeviLauncher for Android inspired Electrocharge to start creating apps for Android**, and played an important part in the journey that led to Vela. FastStrap is credited as inspiration for the FFlag workflow; Vela is a separate project.

- 📱 **LeviLauncher for Android** — inspiration to begin Android app development.
- 🔗 [FastStrap](https://github.com/chardxDev/FastStrap) — inspiration for the FFlag workflow.
- 👤 [Creator GitHub profile](https://github.com/Electrocharge)
- 🤖 **ChatGPT** — development assistance.
