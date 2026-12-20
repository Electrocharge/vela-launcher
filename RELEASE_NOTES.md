# 🌌 VELA v0.1.0
### Your Roblox companion. Your profiles. Your creative toolkit.

Vela is an Android companion for managing Roblox configuration profiles, preparing creator assets, launching the official Roblox app, and inspecting APK metadata — wrapped in a customizable interface.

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
- 📱 Responsive mobile bottom navigation and desktop sidebar.
- 🪄 Refined navigation states, editor tabs, focus feedback, and page transitions.
- 🎬 Cinematic startup artwork.
- 💌 Post-startup credits dialog with links to FastStrap and the creator's GitHub profile, plus acknowledgement of ChatGPT assistance.

---

## ⚠️ IMPORTANT NOTES
- Vela launches the **official Roblox Android app**; it does not host Roblox in its own activity or provide an alternate Roblox runtime.
- FFlag staging is experimental. `/data/local/tmp/ClientAppSettings.json` is **not Roblox's private configuration directory**, and Roblox may ignore it.
- Featured flags are suggestions, not confirmation that Roblox currently allowlists or supports them on Android.
- Texture and skybox tools export creator assets. They do not replace protected Roblox client textures or automatically modify live experiences.
- Screen Stretch and resolution controls are previews. Android provides no supported Vela API to change only Roblox's in-experience render resolution.
- The in-app boot, join, and place-session experience is simulated Vela UI, not a second Roblox runtime.

### 🙌 Credits
Vela was developed with assistance from ChatGPT. The FastStrap project is credited as inspiration for the FFlag workflow; Vela is a separate project.

- 🔗 FastStrap: https://github.com/chardxDev/FastStrap
- 👤 Creator: https://github.com/Electrocharge

**Thanks for checking out Vela v0.1.0!** 💜

## 📲 Installation & compatibility
- **Platform:** Android.
- **Minimum Android version:** Android 7.0 (API 24) or later, based on the current build configuration.
- **Roblox package:** the launcher detects and opens the official Android package, `com.roblox.client`, when it is installed.
- **Installation:** download the signed APK attached to this release, allow installation from the source you used if Android asks, and install it normally.
- **Updates:** install newer Vela releases over the existing app where Android permits. Keep the same signing identity for future releases; a differently signed build may not update the installed copy.

## 🧭 What the tools actually change
- **Profiles and FFlags:** Vela edits profile data and can prepare a JSON configuration file. That does not guarantee Roblox reads or applies the values.
- **Creator assets:** Dark Texture Lab, Image Darkener, and Skybox Studio produce image assets that can be used in creator workflows. They do not inject assets into the Roblox app.
- **Display preview:** aspect-ratio and dimension controls are visual planning tools; they do not alter Roblox's internal render resolution.
- **APK Inspector:** reads package metadata and certificate information from selected APK files. It does not install or run them.
- **Launcher sessions:** instance, boot, joining, and place-session views are Vela-side management/interface features; they are not independent Roblox processes.

## 🔐 Release integrity
- This release is built by the repository's GitHub Actions workflow.
- The release workflow signs the Android APK using the project's configured Android release keystore and verifies the APK signature before publishing.
- Keep the release keystore and its passwords backed up securely. Future updates intended to install over this release must use the same signing key.

## 📝 First-release notes
Vela **v0.1.0** is an initial release. Some Roblox-facing configuration features are experimental or preview-only, as identified above. Roblox client updates, Android version differences, device permissions, and Roblox-side configuration allowlists can affect whether experimental settings have any effect. Please treat the stated limitations as part of the feature description, not as guarantees of Roblox compatibility.
