# EF iPhone Emulator 2.0

EF iPhone Emulator 2.0 combines the iPhone-inspired desktop shell with an optional **real Android runtime bridge**. The Windows interface remains a simulator; Android apps run inside Google's Android Emulator or on a connected Android device through Android Debug Bridge (ADB).

## Included

- iPhone-style lock screen, Home Screen, Dynamic Island and Control Centre.
- Settings with locally persisted simulator preferences.
- Embedded Chromium browser, isolated persistent browser profile, in-app navigation and downloads.
- Local Photos import, webcam capture to PNG, local audio playback and Calculator.
- Phone keypad and Messages demo (not connected to carrier telephony or SMS).
- **Android Runtime dashboard:** detects Android SDK Platform-Tools, lists connected devices, lists available Android Virtual Devices (AVDs), starts a selected AVD, installs user-selected APK files, lists installed third-party packages and launches selected apps on the connected Android runtime.
- ADB calls are executed in the Electron main process. Renderer access is limited to specific IPC operations; package names and AVD identifiers are validated before use.

## Windows build

Requirements: Node.js 22+ and internet access for npm dependencies.

```powershell
cd ef-iphone-emulator
npm install
npm test
npm run check
npm run dist:win
```

Installer: `dist/EF iPhone Emulator Setup 2.0.0.exe`.

## Enable Android Runtime

1. Install Android Studio on Windows.
2. In Android Studio, install **Android SDK Platform-Tools** and **Android Emulator** from SDK Manager.
3. Create an Android Virtual Device in Device Manager and download its system image.
4. Ensure `ANDROID_SDK_ROOT` or `ANDROID_HOME` points to your Android SDK folder. The default Windows SDK location is `%LOCALAPPDATA%\Android\Sdk`.
5. Start EF iPhone Emulator, open **Android VM**, and press **Refresh**.
6. Select an AVD and press **Start emulator**. Wait for Android to finish booting, then press **Refresh** again.
7. Press **Install APK** to install an APK you own, or choose **Open** beside an installed app.

Only install APK files from developers and sources you trust. APK installation grants the app the permissions requested by its manifest.\n\nA physical Android phone can also be used: enable Developer Options and USB debugging, connect it by USB, approve the debugging prompt on the phone, then press Refresh. If more than one device is connected, the current dashboard uses the first ADB device reported as ready.

## Important platform boundaries

- The iPhone-style shell is not Apple's iOS operating system.
- Android APK installation and execution are real, but they happen in an external Android Emulator/connected Android device managed by ADB. EF does not contain an Android system image or bundle the Android SDK.
- This Windows build **does not boot iOS firmware and cannot run genuine iOS IPA apps**. A real Apple iOS Simulator requires Apple's Xcode runtime on macOS. A remote Mac/Xcode host and a compatible secure streaming/control service would need to be provisioned separately; no such host is bundled or configured.
- Phone calls, SMS/iMessage, Wi-Fi/Bluetooth toggles and mobile data remain interface simulations. They do not control carrier services or Windows hardware radios.
- Camera capture saves a PNG to the PC; imported Photos and local music remain subject to the app's local browser/runtime storage lifecycle.

## Browser data and privacy

Browser cookies and website storage use an isolated persistent Electron session named `persist:ef-browser`. Browser downloads are saved in EF's application data folder under `EF Downloads`. Websites you visit receive your network address and information you submit to them, as with a normal browser.
