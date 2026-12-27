# 🌌 VELA v0.2.0
### Your Roblox companion. Your profiles. Your creative toolkit.

Vela is an Android companion for managing Roblox configuration profiles, preparing creator assets, launching the official Roblox app, and inspecting APK metadata — wrapped in a customizable interface.

This release carries forward the original Vela feature set and adds the mobile side-navigation redesign, expanded credits and attribution, licensing files, and clearer Roblox moderation/account-responsibility notices.

---

## 🆕 WHAT'S NEW IN v0.2.0

### 🧭 Mobile side navigation
- Replaced the fixed bottom tab bar on mobile with a **three-line hamburger menu** in the top app bar.
- Tap the menu to open a left-side navigation drawer containing Launch, Roblox Editor, Customize, and APK Import.
- Selecting a destination automatically closes the drawer.
- Added a close control and backdrop dismissal.
- Desktop navigation remains a persistent sidebar.

### 💌 Startup credits & acknowledgements
- Added a post-startup Credits dialog after the cinematic intro.
- Added a five-second countdown before the “Let's go!” button becomes available.
- Credits acknowledge **LeviLauncher for Android** as the inspiration that encouraged the creator to start making Android apps.
- Includes FastStrap workflow inspiration, the creator's GitHub profile, and ChatGPT development assistance.

### 🛡️ Roblox moderation & account-responsibility notice
- Added an explicit warning that Vela cannot guarantee protection from Roblox warnings, suspensions, bans, or other moderation actions.
- Explains that Roblox independently controls moderation and enforcement.
- States that users are responsible for their chosen settings and for complying with Roblox's rules.
- Clarifies that Vela's developers are not responsible for Roblox account restrictions or loss of access arising from use of Vela or settings users choose to apply, to the fullest extent permitted by applicable law.
- This notice does not guarantee any legal outcome or override applicable consumer-protection law.

### 📜 Open-source licence & attribution
- Added the **Apache License 2.0** as the project's open-source licence.
- Added a `NOTICE` file identifying Vela, its repository, licence, and project independence.
- Redistributors must follow the licence's requirements, including retaining applicable notices and providing the licence text.
- Apache 2.0 does not itself require a specific in-app credit screen in every derivative.

---

## 🎮 ROBLOX EDITOR
- ⭐ **Featured FFlags** — curated, categorized flag suggestions with descriptions, value types, and quick add-to-profile actions.
- 🧩 **FFlag profiles** — create, edit, remove, import, and export Boolean, number, and string values.
- 🔗 **Shizuku integration (experimental)** — permission flow, validated config staging, Roblox restart request, and staged-file clearing.
- 🧪 **Experimental config staging** — stages `ClientAppSettings.json` under `/data/local/tmp/`; Roblox may ignore it and successful application is not guaranteed.
- 🌑 **Dark Texture Lab** — create seamless 256×256 PNG texture tiles with speckle, grid, or diagonal patterns and custom base colours.
- 🖼️ **Image darkener** — import an image and export a darker PNG replacement for creator use.
- 🌤️ **Skybox Studio** — panorama preview and six editable cube-face slots.
- 📐 **Screen Stretch / Display Preview** — 16:9, 20:9, 21:9, and custom width × height preview controls.
- ⚙️ **Android shortcuts** — open Roblox app settings and device display settings.

## 🚀 LAUNCHER & PROFILES
- 📱 Detect the official Roblox Android package and display its installed version.
- ▶️ Launch the official Roblox app using Android's normal launch intent.
- 🗂️ Local launcher instances with per-instance settings and data-folder isolation controls.
- 🎛️ Instance preferences for account association, frame cap, graphics, auto-join selection, and fresh-cache behavior.
- ⏱️ Track instance boots, play duration, and last-played time.
- ❤️ Manage experience favourites, recents, and a searchable experience directory in Vela's simulated client session.
- 🧭 Simulated boot, joining, and place-session screens, with start, stop, cancel, and leave controls.

## 🎨 PERSONALIZATION
- 🌙 **Themes:** Midnight, AMOLED, and Dusk.
- 🎨 **Accent colours:** Ember, Violet, and Cyan.
- ✨ **Backgrounds:** Clean, Grid, Grain, and Aurora.
- ♿ **Reduce Motion** preference.
- 👀 Live appearance preview.

## 📦 APK IMPORT & INSPECTOR
- 📂 Select APK files and split APK archives for inspection.
- 🔍 Read package name, version name/code, and split name.
- 🔐 View signing-certificate SHA-256 fingerprints when available.
- 🤖 Identify APKs belonging to the official `com.roblox.client` package.
- 🧹 Inspect through a temporary private cache copy that is deleted after inspection.
- 🛡️ Imported APKs are not installed, executed, patched, modified, or re-signed.

## 💫 INTERFACE & EXPERIENCE
- 📱 Responsive desktop sidebar and mobile hamburger navigation with a slide-out side drawer.
- 🪄 Refined navigation states, editor tabs, focus feedback, and page transitions.
- 🎬 Cinematic startup artwork.
- 💌 Post-startup credits dialog with a five-second countdown and project acknowledgements.

---

## ⚠️ IMPORTANT NOTES & LIMITATIONS
- Vela launches the **official Roblox Android app**; it does not host Roblox in its own activity or provide an alternate Roblox runtime.
- FFlag staging is experimental. `/data/local/tmp/ClientAppSettings.json` is **not Roblox's private configuration directory**, and Roblox may ignore it.
- Featured flags are suggestions, not confirmation that Roblox currently allowlists or supports them on Android.
- Texture and skybox tools export creator assets. They do not replace protected Roblox client textures or automatically modify live experiences.
- Screen Stretch and resolution controls are previews. Android provides no supported Vela API to change only Roblox's in-experience render resolution.
- The in-app boot, join, and place-session experience is simulated Vela UI, not a second Roblox runtime.
- Shizuku capabilities depend on the Android version, Shizuku setup, and granted privilege level. It does not automatically grant access to Roblox's private app data.

## 🙌 CREDITS
Vela was developed with assistance from ChatGPT. **LeviLauncher for Android inspired Electrocharge to start creating apps for Android**, and played an important part in the journey that led to Vela. FastStrap is credited as inspiration for the FFlag workflow; Vela is a separate project.

- 📱 **LeviLauncher for Android** — inspiration to begin Android app development.
- 🔗 **FastStrap** — https://github.com/chardxDev/FastStrap
- 👤 **Creator GitHub profile** — https://github.com/Electrocharge
- 🤖 **ChatGPT** — development assistance.

---

**Thanks for checking out Vela v0.2.0!** 💜
