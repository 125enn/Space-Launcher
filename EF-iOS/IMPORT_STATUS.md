# EF iOS source import status

The upstream Android application source has been imported from:
https://github.com/adnan120hz/launcher-ios-for-android

Imported components include:
- Kotlin Jetpack Compose launcher source, with EF iOS package namespace and app label.
- Camera26 companion application source and EF Camera label.
- Both Android manifests and module Gradle build files.
- Root Gradle configuration, version catalog, wrapper scripts, wrapper properties and wrapper JAR.
- Camera launcher resources, screenshot tests, pixel-processing unit tests, screenshot baselines and recorded UI walkthrough assets.
- EF iOS GitHub Actions workflow for tests and debug APK builds.

The original upstream feature behavior is retained as a starting point. The project still requires a successful CI build and physical-device testing before it can be called a working release.
