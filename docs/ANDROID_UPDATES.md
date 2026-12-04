# Aces Network Android updates

Aces Network checks the public GitHub Releases endpoint when the Android app starts. If a newer stable release contains the `aces-network-update.apk` asset, the app presents an update dialog with the release notes.

## Publishing an update

1. Keep the Android application ID as `com.acesnetwork`.
2. Increase the release version by creating a new tag, for example `v0.1.1` after `v0.1.0`.
3. Push the tag. The `Publish signed Aces Network Android release` workflow builds a signed release APK and attaches it to the GitHub Release as `aces-network-update.apk`.
4. Users opening Aces Network on an older version will be offered the update inside the app. Android displays its normal package installer to confirm installation.

## One-time signing setup

The release workflow requires these GitHub Actions repository secrets:

- `ANDROID_KEYSTORE_BASE64`
- `ANDROID_KEYSTORE_PASSWORD`
- `ANDROID_KEY_ALIAS`
- `ANDROID_KEY_PASSWORD`

Use one private keystore for the lifetime of this app and keep a secure backup. Every future update must be signed with the same signing certificate as the installed release. Never commit the keystore or passwords to the repository.

## Important: debug APKs

The CI debug APK uses the separate `.debug` application ID and is not the install base for the public release updater. The first install intended to receive in-app updates must be the signed release APK produced by the release workflow. Android will ask the user to approve installation; the app cannot silently replace itself.

The app downloads the release APK using Android DownloadManager, checks that the download completed, and launches Android's package installer. If the user has not allowed installs for Aces Network, the app opens Android's per-app install permission screen and resumes the pending download after returning.
