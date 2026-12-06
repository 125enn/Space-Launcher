# Space Launcher

Space Launcher turns websites into app-like experiences on Windows and Android.

## Project layout
- `desktop/` — Electron desktop launcher for Windows.
- `android/` — Native Android launcher using WebView.
- `scripts/` — PowerShell build helpers.
- `.github/workflows/build.yml` — CI builds Windows installer and Android debug APK.

## MVP features
- Add, validate, list, launch, and remove websites.
- Automatically adds HTTPS when no scheme is provided; only HTTP/HTTPS accepted.
- Windows opens each saved website in its own persistent Electron session.
- Android stores the website list locally and opens sites in an in-app WebView.
- App branding and launcher icons for both platforms.
- HTTPS notifications can be requested by websites on Windows.

## Build Windows installer
Requirements: Node.js 22+ and internet access for npm dependencies.

```powershell
.\\scripts\\build-windows.ps1
```

Or from `desktop/`: `npm install`, `npm test`, `npm run check`, `npm run dist:win`.

## Build Android APK
Requirements: Android SDK 35, JDK 17, and Gradle 8.11.1. Open `android/` in Android Studio and run `app > Tasks > build > assembleDebug`, or run:

```powershell
.\\scripts\\build-android.ps1
```

The debug APK is created at `android/app/build/outputs/apk/debug/app-debug.apk`.

## GitHub Actions
Push to `main` or run **Build Space Launcher** manually. The workflow builds the Windows NSIS installer and Android debug APK and uploads them as downloadable artifacts.

## Platform notes
- Windows website sessions are isolated. Android WebView uses the shared app cookie store, so site sign-ins may be shared.
- Some websites block embedded browsers or require their official apps. This app does not bypass those restrictions.
- Android cleartext HTTP is enabled for legacy sites; HTTPS is recommended.
- The Android output is a debug APK, not a Play Store-signed release.