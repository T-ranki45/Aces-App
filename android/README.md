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


## App updates and installation

The Android app checks the public GitHub Releases endpoint on launch. When a newer stable release is published, it offers an in-app **Download & install** prompt. Android still requires the user to approve installation; apps distributed outside Google Play cannot silently install APK updates.

### One-time release signing setup

All updates must be signed with the same private signing key. Create a dedicated release key locally and keep its keystore private:

```bash
keytool -genkeypair -v -keystore aces-network-release.jks -alias aces-network -keyalg RSA -keysize 2048 -validity 10000
base64 -w 0 aces-network-release.jks
```

On Windows PowerShell, encode it with:

```powershell
[Convert]::ToBase64String([IO.File]::ReadAllBytes("aces-network-release.jks"))
```

In the GitHub repository settings, add these Actions secrets (never commit or paste the values into chat):

- `ANDROID_KEYSTORE_BASE64` — the base64 output
- `ANDROID_KEYSTORE_PASSWORD` — the keystore password
- `ANDROID_KEY_ALIAS` — `aces-network` (or the alias chosen)
- `ANDROID_KEY_PASSWORD` — the key password

After the secrets are set, publish a release by pushing a version tag such as `v0.2.0` from this branch. The workflow builds a consistently signed APK and attaches it to a GitHub Release as `app-release.apk`. The app's update checker downloads that asset.

**Important:** an APK previously installed from the existing CI debug-artifact workflow uses a different debug signing key. Android will not allow a differently signed release APK to update it in place. For the first move to the signed release channel, uninstall the old debug build and install the first signed release once. After that, future releases can update over the existing installation without uninstalling or losing app data.

Do not lose the release keystore or its passwords. Without the original signing key, Android will reject future updates.


## Adaptive UI update

The native shell now applies Android status-bar insets, constrains the main screen between the app header and bottom navigation, and uses a compact adaptive header. The feed hierarchy has been refreshed and inactive filter chips have been removed until their data-backed behavior is implemented. Validate on compact and tall Android devices, including display/font scaling, before release.
