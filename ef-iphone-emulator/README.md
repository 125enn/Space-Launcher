# EF iPhone Emulator

EF iPhone Emulator is a Windows desktop iPhone-style simulator. Version 1.1.1 adds a real embedded Chromium browser surface inside the simulated phone display. Websites, searches, links, and browser navigation remain inside the EF window; they do not launch Windows Chrome or Edge.

## Included in 1.1

- iPhone-inspired lock screen, Home Screen, Dynamic Island, and Control Centre.
- Settings with locally persisted simulator preferences; Phone keypad and Messages demo; importable local Photos; webcam capture to PNG; local audio-file playback; and Calculator.
- **Embedded Safari-style browser:** actual web pages render in a sandboxed Electron WebContentsView positioned inside the phone screen.
- Address-bar search (Google), HTTPS-first bare-domain navigation, back, forward, reload, and in-app handling of new-window links.
- Browser downloads are saved in EF's application data folder under `EF Downloads`.
- Browser navigation is restricted to HTTP and HTTPS; local files and script URLs are rejected.

## Build on Windows

Requirements: Node.js 22+ and an internet connection.

```powershell
cd ef-iphone-emulator
npm install
npm test
npm run check
npm run dist:win
```

The installer is written to `dist/EF iPhone Emulator Setup 1.1.1.exe`.

## Important platform boundary

EF 1.1 is still a desktop simulator, **not Apple's iOS operating system or a bootable iOS virtual machine**. The browser is real and runs inside EF, but Phone and Messages remain demonstrations. Photos, camera capture, local music playback, calculator, and saved simulator preferences work within the limits of a desktop app. It cannot currently install or run genuine iOS IPA apps.

A genuine iOS Simulator requires Apple's Xcode runtime on macOS. To deliver real iOS boot and app execution from this Windows client, a separately provisioned Mac host (local or cloud) is still required. That host must provide a licensed, compatible iOS Simulator runtime and a secure remote-control/streaming service. No Mac host credentials or service endpoint have been supplied, so this release does not claim that real iOS boot or IPA installation is available.

## Browser data and privacy

Browser cookies and website storage use an isolated persistent Electron session named `persist:ef-browser`. Downloads are saved under the app's user-data directory. Websites you visit still receive your network address and any information you submit to them, just as in a normal browser.


Release note: EF 1.1.1 includes persistent local simulator preferences, local photo import, webcam PNG capture, and local audio playback.
