# EF iOS

EF iOS is an Android-based iOS-inspired launcher project for Android phones. It is not Apple's iOS and does not replace the Android operating system.

## Source foundation

The intended upstream foundation is:
https://github.com/adnan120hz/launcher-ios-for-android

That repository is a native Kotlin/Jetpack Compose project with two Android modules:
- `:launcher`: iOS-inspired launcher with home screen, dock, App Library, Control Centre, Dynamic Island overlay, settings and a lock-screen presentation layer.
- `:camera26`: companion iOS 26-inspired camera app.

The upstream project requires Android SDK 35 and JDK 17; its launcher declares minSdk 29 and targetSdk 35.

## EF iOS direction

Planned work:
1. Import and preserve all upstream launcher and camera functionality, subject to the upstream license.
2. Rebrand application labels, icons, package IDs and UI copy as EF iOS.
3. Add EF iOS onboarding, settings, wallpapers, icon and dock personalization.
4. Audit requested runtime permissions and explain every special-access permission clearly.
5. Build debug APKs for device testing, then configure a signed release build only with owner-provided signing credentials.
6. Test on the target Android device before claiming device compatibility.

## Platform limitations

EF iOS remains an Android application/launcher. A third-party launcher cannot replace Android's kernel, framework, OEM System UI, or secure keyguard. The Android system lock and security remain authoritative. Some Control Centre actions are restricted by Android and may open system settings rather than directly toggle protected radios.

## Build

The source import and build workflow will be added in subsequent commits. A successful Android APK build and on-device test are required before distribution.

## Attribution and licensing

This project intends to build on Adnan's public repository. Preserve upstream copyright and license notices, comply with all redistribution conditions, and retain clear attribution. Verify the upstream license before redistributing copied source or binaries.

EF iOS is not affiliated with Apple Inc.
