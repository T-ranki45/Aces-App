# Aces Network — Android app

Native Android companion for the existing Aces Network web application. The project is isolated here; the React/Vite web app remains at the repository root.

## Current status

- Kotlin + Jetpack Compose project foundation
- Dark Aces Network visual shell
- Bottom navigation for Home, Servers, Explore, Messages and Profile
- Supabase Kotlin SDK 3.9.0 dependencies configured (Auth, PostgREST, Storage and Realtime)
- Supabase client provider added; authentication and live feature repositories are the next implementation stage
- Local-only preview content; no live accounts or community data are shown yet

## Open in Android Studio

1. Open this repository's `android/` directory as a project.
2. Use JDK 17.
3. Install Android SDK Platform 35 and the Android SDK Build Tools offered by Android Studio.
4. Create `android/local.properties` using `android/local.properties.example` as a guide.
5. Set the Supabase project URL and publishable key in that local file.
6. Allow Gradle sync to download the pinned plugins and dependencies.
7. Run the `app` configuration on an emulator or Android device.

The local properties file is ignored by Git. The publishable key is intended for client apps, but RLS must remain enabled. Never place a Supabase secret/service-role key in this app.

## Backend

- Project: `Aces-Network`
- Project ref: `qtyurhbgakpgykhythds`
- Region: `eu-west-1`
- Project URL: `https://qtyurhbgakpgykhythds.supabase.co`

The initial development schema and RLS policies have been applied. Firebase remains the existing web app's backend and has not been changed. Do not migrate production data or switch the web app until the cross-client migration has been tested and approved.

## Preservation

Do not move or replace the existing web application. Android changes belong under this directory.
