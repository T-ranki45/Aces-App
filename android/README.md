# Aces Network — Android app

Native Android companion for the existing Aces Network web application. The project is isolated here; the React/Vite web app remains at the repository root.

## Current status

- Kotlin + Jetpack Compose project foundation
- Dark Aces Network visual shell
- Bottom navigation for Home, Servers, Explore, Messages and Profile
- Local-only preview content; no live accounts or community data yet

## Open in Android Studio

1. Open this repository's `android/` directory as a project.
2. Use JDK 17.
3. Install Android SDK Platform 35 and the Android SDK Build Tools offered by Android Studio.
4. Allow Gradle sync to download the pinned plugins and dependencies.
5. Run the `app` configuration on an emulator or Android device.

Generated Gradle wrapper binaries are not included yet. Android Studio can set up the wrapper if prompted.

## Backend status

No Supabase project is configured yet. Never commit service-role keys or other secrets. Supabase URL and publishable key will be supplied through local build configuration after project creation. Authentication, database, storage and realtime are not implemented in this preview.

## Preservation

Do not move or replace the existing web application. Android changes belong under this directory.
