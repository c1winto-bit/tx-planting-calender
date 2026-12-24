# Capacitor readiness — Texas Garden Planting Calendar PWA

This `pwa/` folder is a self-contained static web app. Every link, script, stylesheet,
icon, the manifest, and the service worker use relative `./` paths, so the same folder
runs unchanged:

- on GitHub Pages at a subpath, `https://c1winto-bit.github.io/tx-planting-calender/pwa/`
- at a domain root
- inside a Capacitor native shell (iOS App Store / Google Play), where files are served from the app bundle

## Drop it into Capacitor

From the project folder that holds `pwa/` (for example `/home/box/apps/tx-planting-calendar`):

```bash
npm init -y
npm install @capacitor/core @capacitor/cli
npx cap init "Texas Garden Calendar" "com.frontier290.txgarden" --web-dir pwa
npm install @capacitor/ios @capacitor/android
npx cap add ios
npx cap add android
npx cap sync
npx cap open ios       # build/archive in Xcode (needs a Mac + Apple Developer account, $99/yr)
npx cap open android   # build a signed bundle in Android Studio (Google Play, $25 one-time)
```

`capacitor.config.json` ends up like:

```json
{
  "appId": "com.frontier290.txgarden",
  "appName": "Texas Garden Calendar",
  "webDir": "pwa"
}
```

No build step is needed: `pwa/` is already plain HTML, CSS and JavaScript.

## What already adapts to the native shell

- **Install button:** `pwa-install.js` hides the web "Install App" button when
  `window.Capacitor.isNativePlatform()` is true, because the app is already installed.
- **Safe areas:** the layout respects `env(safe-area-inset-top)` and `env(safe-area-inset-bottom)` for notches and home indicators.
- **Offline:** the service worker caches the app shell. On iOS, Capacitor serves from
  `capacitor://localhost`; service workers need a secure context, and the files are already
  in the bundle, so offline use works either way. If a service worker ever misbehaves in the
  native shell, skip registering it there by checking `window.Capacitor` in `pwa-install.js`.
- **Saved settings:** region, household size and the $9.99 unlock are kept in `localStorage`.
  They persist inside the native WebView on the same device.

## Things to decide before a store submission

- **Payments:** the unlock uses a Stripe Payment Link opened in the browser. Apple and Google
  generally require their own in-app purchase systems for digital content unlocked inside an
  app, so review the current store rules (or ship the native app fully unlocked) before submitting.
- **Icons and splash screens:** generate the native icon and splash sizes from
  `icons/icon-512.png` / `icons/icon-maskable-512.png` with `@capacitor/assets`.
- **Store listing:** screenshots, privacy policy, and age rating.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | App markup (original single-file app split into modules, plus PWA UI) |
| `styles.css` | Original styling plus app bar, install help, crop finder, sticky region/month bar, mobile card tables |
| `app.js` | Original app logic plus fruit spacing/stock column and the crop finder |
| `pwa-install.js` | Service worker registration, Install App button, iOS instructions, offline indicator |
| `manifest.webmanifest` | PWA manifest (relative `start_url`, `scope`, icons) |
| `sw.js` | Versioned cache-first offline service worker (`tx-garden-pwa-v1.0.0`) |
| `icons/` | `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` |

When changing any cached file, bump `VERSION` in `sw.js` so installed copies refresh.
