# Aces Network Android updates

Aces Network checks the latest public GitHub Release when the app opens. When a newer stable release includes the `aces-network-update.apk` asset, the app offers an in-app update. Tapping **Download & install** downloads the APK, then opens Android's installer. Android requires the user to approve the installation.

## One-time signing setup

All distributable APKs must use the same signing certificate and the same application ID (`com.acesnetwork`). The CI debug APK and production release APK are both signed with the permanent Aces Network key. This is what lets Android update the installed app instead of reporting a package/signature conflict.

Add these four repository Actions secrets under **Settings → Secrets and variables → Actions → New repository secret**:

- `ANDROID_KEYSTORE_BASE64`: Base64 text of the private `aces-network-release.jks` keystore.
- `ANDROID_KEYSTORE_PASSWORD`: keystore password.
- `ANDROID_KEY_ALIAS`: `acesnetwork`.
- `ANDROID_KEY_PASSWORD`: key password.

Keep the keystore and both passwords private and backed up. Never commit them to the repository. Losing the keystore means Android will reject future updates signed with a different key.

## Building test APKs

Pushing Android changes to `feat/native-android-foundation` triggers the signed debug APK workflow. The artifact is named `aces-network-android-apk`. It uses the same application ID and signing identity as production, so it can be installed over previous CI builds and can later be upgraded to a release built from the same commit.

## Publishing an in-app update

1. Create and push a new version tag on the commit you want to release, for example `v0.1.1`.
2. The release workflow builds a signed APK with the same permanent key.
3. It publishes the APK to the GitHub Release using the exact asset name `aces-network-update.apk`.
4. Older app versions detect that release and offer the in-app update.

Use increasing version tags (for example `v0.1.1`, then `v0.1.2`). The workflows derive Android version codes from the tagged commit so releases remain installable over their matching test builds.

## Android's installation permission

The first in-app update may open Android's **Install unknown apps** settings for Aces Network. Enable **Allow from this source**, return to Aces Network, and tap **Download & install** again if the download did not automatically resume. Android will still show its normal confirmation screen. Android does not allow ordinary apps to silently install APK updates.

## Existing installations

The old CI debug APKs were signed with temporary runner-generated keys and used a separate debug application ID. Android cannot update those installations with this permanent signing identity. The transition may require uninstalling the old app once and installing the new signed APK. The Supabase account and server-side content are not deleted by uninstalling, but the local login session and app-local settings may need to be set up again.
