# Imobiro — Native App (Capacitor) Setup & Submit Guide

> Wraps the existing **mobile web pages** (`mobile_*.html`, `ImobiroSearchMobile…`,
> `ImobiroListPropertyMobile…`) into a real iOS + Android app for the App Store and
> Google Play. No rewrite — Capacitor loads your HTML/JS/CSS inside a native shell.
>
> **What's already scaffolded in the repo:**
> `capacitor.config.json` · `package.json` · `index.html` (app entry) ·
> `build-www.sh` (assembles the `www/` bundle) · `.gitignore`.
>
> **The native build runs on your Mac** (Node + Xcode/Android Studio). This
> sandbox has no Node, so the steps below are run by you locally.

---

## How it fits together

```
mobile_*.html  ──(build-www.sh)──►  www/  ──(npx cap sync)──►  ios/ + android/  ──►  App Store / Play
   your pages        the bundle        webDir          native projects (Xcode/Studio)
```

- `index.html` is the app's entry — it redirects to `mobile_homepage_v2.html`.
- `build-www.sh` copies the mobile pages + shared `*.js` + `data/` into `www/` (the only thing bundled — desktop pages and node_modules are left out).
- `npx cap sync` copies `www/` into the native projects and installs plugins.

---

## 1. Prerequisites (one time)

- **Node.js 18+** and npm — https://nodejs.org
- **iOS:** macOS + **Xcode** (App Store) + **CocoaPods** (`sudo gem install cocoapods`) + an **Apple Developer account** ($99/yr)
- **Android:** **Android Studio** + a **JDK 17** + a **Google Play Developer account** ($25 once)

## 2. Install + add platforms (one time)

```bash
cd /Users/user/Downloads/imobiro
npm install                 # installs Capacitor + plugins from package.json
npm run build:www           # creates www/ from the mobile pages
npx cap add ios             # creates the ios/ Xcode project   (macOS only)
npx cap add android         # creates the android/ Studio project
```

## 3. Everyday dev loop

After editing any mobile page:

```bash
npm run sync                # = build:www + cap sync (pushes changes into native)
npm run open:ios            # opens Xcode      → press ▶ to run on a simulator/device
npm run open:android        # opens Android Studio → press ▶
```

> Tip: for fast iteration without rebuilding native each time, you can run a local
> server (`python3 -m http.server 8123 --directory .`) and set
> `server.url` in `capacitor.config.json` to your Mac's LAN IP, then `cap sync`.
> **Remove `server.url` before building for the stores** (the store build must
> bundle assets, not load a URL).

## 4. App icon & splash screen

Put a 1024×1024 `icon.png` (and optional `splash.png` 2732×2732) in an `assets/`
folder, then:

```bash
npm run assets              # generates every iOS/Android icon + splash size
```

(Uses `@capacitor/assets`; brand blue `#2563EB`, black splash — already set in the script.)

## 5. Native polish (recommended before launch)

These make it feel like an app, not a website in a box:

- **Safe areas (notch / home indicator):** the entry already has `viewport-fit=cover`.
  Add safe-area padding to your fixed top nav / bottom tab bars, e.g.
  `padding-top: env(safe-area-inset-top)` and `padding-bottom: env(safe-area-inset-bottom)`.
  (This is CSS on the mobile pages — your call on exact spacing.)
- **Status bar follows theme:** call the StatusBar plugin when the user toggles
  dark/light so the clock/battery stay legible:
  ```js
  import { StatusBar, Style } from '@capacitor/status-bar';
  StatusBar.setStyle({ style: isDark ? Style.Dark : Style.Light });
  ```
- **Android hardware back button:** with `@capacitor/app`, intercept back so it
  navigates within the app (and exits only on the home screen):
  ```js
  import { App } from '@capacitor/app';
  App.addListener('backButton', ({ canGoBack }) => canGoBack ? history.back() : App.exitApp());
  ```
- **External links** (Google Maps, tel:, mailto:) should open in the system, not
  the webview — use `@capacitor/browser` / the `App` plugin, or `target="_system"`.

## 6. Build & submit

**iOS** (in Xcode): set Signing team + a unique bundle id (`ro.imobiro.app`), bump
version/build, **Product ▸ Archive**, then **Distribute App → App Store Connect**.
Fill out the listing in App Store Connect and submit for review.

**Android** (in Android Studio): **Build ▸ Generate Signed Bundle (AAB)**, create/keep
a keystore (back it up — losing it blocks future updates), upload the `.aab` to the
Play Console, complete the listing + data-safety form, roll out.

## 7. Gotchas / before-you-ship checklist

- [ ] **Tailwind is loaded from the CDN** (Play-CDN JIT). It works in-app but is
      slower and needs network. For production, compile Tailwind to a static
      `app.css` and drop the CDN `<script>` (perf + offline-friendliness + avoids
      "loads remote code" review questions).
- [ ] **Network/data:** the app needs internet (maps, fonts, listing data). Once the
      backend exists (see `GO_LIVE_BLUEPRINT.md`), point the data layer at your API.
      iOS ATS wants HTTPS — make sure all endpoints are TLS.
- [ ] **Permissions:** only request what you use (location for the map). Add usage
      strings (`NSLocationWhenInUseUsageDescription`, Android `ACCESS_FINE_LOCATION`).
- [ ] **Remove `server.url`** from `capacitor.config.json` for store builds.
- [ ] **Privacy / GDPR:** link your existing `mobile_privacy` / `mobile_gdpr` pages;
      fill App Privacy (iOS) + Data Safety (Android).
- [ ] **Deep links** (optional): Universal Links / App Links so `imobiro.ro/...` opens
      the app.

---

### One-screen version
`npm install` → `npm run build:www` → `npx cap add ios android` → `npm run sync` →
open in Xcode/Studio → run → archive/sign → submit. Re-run `npm run sync` after every
edit to the mobile pages.
