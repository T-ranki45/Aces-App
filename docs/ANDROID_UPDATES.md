# Aces Network Android updates

Aces Network checks the latest public GitHub Release when the app opens. After a successful Android CI build on `feat/native-android-foundation`, CI now builds both the test APK and a signed release APK, then publishes the release APK as `aces-network-update.apk`. The installed app scans recent releases for the newest stable release containing the Android APK asset (rather than relying on GitHub's global latest release, which may belong to the desktop app). It detects that release on its next launch and offers **Download & install**. You do not need to visit GitHub to fetch each update.

## One-time signing setup

All distributable APKs must use the same signing certificate and the same application ID (`com.acesnetwork`). The CI debug APK and production release APK are both signed with the permanent Aces Network key. This is what lets Android update the installed app instead of reporting a package/signature conflict.

Add these four repository Actions secrets under **Settings → Secrets and variables → Actions → New repository secret**:

- `ANDROID_KEYSTORE_BASE64`: Base64 text of the private `aces-network-release.jks` keystore.
- `ANDROID_KEYSTORE_PASSWORD`: keystore password.
- `ANDROID_KEY_ALIAS`: `acesnetwork`.
- `ANDROID_KEY_PASSWORD`: key password.

Keep the keystore and both passwords private and backed up. Never commit them to the repository. Losing the keystore means Android will reject future updates signed with a different key.

## Automatic updates after code changes

1. Push Android changes to `feat/native-android-foundation` (or manually run the Android APK workflow).
2. GitHub Actions builds and verifies both APK variants using the permanent signing key.
3. CI uploads the debug APK artifact for optional testing and publishes the signed release APK to a stable GitHub Release.
4. Open Aces Network again while connected to the internet. It checks the latest stable release and displays the update prompt when a newer version is available.
5. Tap **Download & install**. Android downloads the update and opens its normal package installer.

Each successful workflow run gets an increasing release version. The app's updater reads the latest stable release and downloads the exact `aces-network-update.apk` asset. The Android release is kept separate from the repository's global latest release so it does not interfere with the desktop app's releases. GitHub Releases is only the delivery channel behind the in-app experience; users do not have to open GitHub themselves.

## Android's installation permission

The first in-app update may open Android's **Install unknown apps** settings for Aces Network. Enable **Allow from this source**, return to Aces Network, and tap **Download & install** again if the download did not automatically resume. Android will still show its normal confirmation screen. Android does not allow ordinary apps to silently install APK updates, so user approval is always required.

## Existing installations

The old CI debug APKs were signed with temporary runner-generated keys and used a separate debug application ID. Android cannot update those installations with this permanent signing identity. The transition may require uninstalling the old app once and installing the new signed APK. The Supabase account and server-side content are not deleted by uninstalling, but the local login session and app-local settings may need to be set up again.
