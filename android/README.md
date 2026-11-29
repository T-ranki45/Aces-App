# Aces Network — Android app

Native Android companion for the existing Aces Network web application. The project is isolated here; the React/Vite web app remains at the repository root.

## Current status

- Kotlin + Jetpack Compose Android foundation
- Dark Aces Network visual shell with Home, Servers, Explore, Messages and Profile navigation
- Supabase Kotlin SDK 3.9.0 dependencies configured (GoTrue/Auth, PostgREST, Storage and Realtime)
- App-wide Supabase client provider using local build configuration
- Email sign-in and account creation UI connected to a repository boundary
- Existing Supabase session is checked on app launch
- Authenticated Home feed now reads the latest public/following posts and profile names from Supabase.
- Text post composer publishes to the `posts` table under the signed-in user using the database RLS policy.
- Servers, Explore, Messages and Profile are still placeholders; likes, comments, media and realtime feed updates are next

## Open in Android Studio

1. Open this repository's `android/` directory as a project.
2. Use JDK 17.
3. Install Android SDK Platform 35 and the Android SDK Build Tools offered by Android Studio.
4. Copy `android/local.properties.example` to `android/local.properties`.
5. Allow Gradle sync to download the pinned plugins and dependencies.
6. Run the `app` configuration on an emulator or Android device.

The local properties file is ignored by Git. The configured key is a Supabase publishable key intended for client apps. Database access still depends on grants and RLS. Never place a Supabase secret/service-role key in this app.

## Backend

- Project: `Aces-Network`
- Project ref: `qtyurhbgakpgykhythds`
- Region: `eu-west-1`
- Project URL: `https://qtyurhbgakpgykhythds.supabase.co`

The initial development schema and RLS policies are applied. Firebase remains the existing web app's backend and has not been changed. Do not migrate production data or switch the web app until the cross-client migration has been tested and approved.

## Validation status

The Android project has not yet been compiled in this environment. The Gradle wrapper is not included, so run Gradle sync/build in Android Studio before treating the current Kotlin files as build-verified. Supabase security advisors currently report no security lints on the initial schema.

## Preservation

Do not move or replace the existing web application. Android changes belong under this directory.
