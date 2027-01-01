# Rihlati customer app (Expo / React Native)

Search trips, pick seats on the bus map, pay with Sham Cash and manage bookings. Arabic, right to left.

## Run

```bash
npm install
npx expo start      # scan the QR code with Expo Go, or press w for the web version
```

Without `EXPO_PUBLIC_API_URL` the app calls port 4000 on the computer that runs Expo (see `.env.example`).

## Install on a phone

- **Android:** [download rihlati.apk](https://github.com/hasan123dayoub-del/bus-booking-system/releases/latest/download/rihlati.apk) (always the latest version, Android 7 and later), or pick a version on the [releases page](https://github.com/hasan123dayoub-del/bus-booking-system/releases).
- **iPhone:** open https://rihlati-hasan.vercel.app, tap Share, then "Add to Home Screen". The web version updates itself on every deploy of `main`.

## Shipping updates

The app version in `app.json` is also the runtime version (`"runtimeVersion": { "policy": "appVersion" }`), so it decides which updates a build can take.

**JS and screen changes: over the air, no new APK**

```bash
npx eas-cli@latest update --channel preview --environment preview --message "What changed"
```

Installed apps download the update in the background at launch and show "تحديث جديد جاهز" with an "Update now" button; otherwise it applies on the next launch. Keep `version` unchanged for these.

**Native changes (new native library, Expo SDK upgrade, icon, splash, permissions): new APK**

1. Bump `version` in `app.json` (for example 1.1.0 to 1.2.0). `versionCode` is raised by EAS on every build (`appVersionSource: remote` + `autoIncrement`), so leave it alone.
2. `npx eas-cli@latest build -p android --profile preview`
3. Publish a GitHub release tagged `v<version>` with the APK attached twice: as `rihlati-v<version>.apk` and as `rihlati.apk`. The fixed name keeps the download link `releases/latest/download/rihlati.apk` pointing at the newest version.

Apps on an older version find the release at launch and offer "تحديث الآن": from 1.2.0 the app downloads the APK itself with a progress bar and opens the Android installer (permission `REQUEST_INSTALL_PACKAGES`; the first time, Android asks to allow installs from رحلتي). If the in-app download fails, the user can download from the browser instead. The new APK installs over the old one (same signing key, kept on Expo), so the user stays signed in.

The API address for builds and updates comes from the EAS environment variable `EXPO_PUBLIC_API_URL` (`preview` and `production` environments).
