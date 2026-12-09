package com.acesnetwork.core.update

import android.app.DownloadManager
import android.content.Context
import android.net.Uri
import android.os.Environment
import com.acesnetwork.BuildConfig
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

data class AppUpdate(
    val version: String,
    val downloadUrl: String,
    val releaseNotes: String
)

object AppUpdateManager {
    // Do not use /releases/latest: this repository also publishes non-Android releases.
    // Scan recent releases and select the newest stable release that actually contains our APK.
    private const val RELEASES_API = "https://api.github.com/repos/T-ranki45/Aces-App/releases?per_page=30"
    const val APK_FILE_NAME = "aces-network-update.apk"

    suspend fun findUpdate(): AppUpdate? = withContext(Dispatchers.IO) {
        val connection = (URL(RELEASES_API).openConnection() as HttpURLConnection).apply {
            requestMethod = "GET"
            connectTimeout = 15_000
            readTimeout = 15_000
            setRequestProperty("Accept", "application/vnd.github+json")
            setRequestProperty("X-GitHub-Api-Version", "2022-11-28")
            setRequestProperty("User-Agent", "AcesNetwork-Android")
        }
        try {
            if (connection.responseCode !in 200..299) return@withContext null
            val releases = JSONArray(connection.inputStream.bufferedReader().use { it.readText() })
            for (index in 0 until releases.length()) {
                val release = releases.optJSONObject(index) ?: continue
                if (release.optBoolean("draft") || release.optBoolean("prerelease")) continue

                // Identify Android releases by their APK asset before comparing versions.
                // The repository also contains desktop releases with unrelated version numbers.
                val assets = release.optJSONArray("assets") ?: continue
                var apkUrl: String? = null
                for (assetIndex in 0 until assets.length()) {
                    val asset = assets.optJSONObject(assetIndex) ?: continue
                    if (asset.optString("name") == APK_FILE_NAME) {
                        apkUrl = asset.optString("browser_download_url")
                        break
                    }
                }
                val safeUrl = apkUrl ?: continue
                if (!safeUrl.startsWith("https://github.com/")) continue

                val tag = release.optString("tag_name").trim()
                val latestVersion = tag.removePrefix("v")
                if (latestVersion.isBlank() || !isNewer(latestVersion, BuildConfig.VERSION_NAME)) continue

                return@withContext AppUpdate(
                    version = latestVersion,
                    downloadUrl = safeUrl,
                    releaseNotes = release.optString("body").take(1200)
                )
            }
            null
        } finally {
            connection.disconnect()
        }
    }

    fun download(context: Context, update: AppUpdate): Long {
        val request = DownloadManager.Request(Uri.parse(update.downloadUrl))
            .setTitle("Aces Network update")
            .setDescription("Downloading version ${update.version}")
            .setMimeType("application/vnd.android.package-archive")
            .setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
            .setDestinationInExternalFilesDir(
                context,
                Environment.DIRECTORY_DOWNLOADS,
                "aces-network-update-${update.version.replace(Regex("[^A-Za-z0-9._-]"), "_")}.apk"
            )
            .setAllowedOverMetered(true)
            .setAllowedOverRoaming(false)

        return (context.getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager).enqueue(request)
    }

    private fun isNewer(remote: String, installed: String): Boolean {
        fun parts(value: String) = value.substringBefore("-").split(".").map { it.toIntOrNull() ?: 0 }
        val left = parts(remote)
        val right = parts(installed)
        for (index in 0 until maxOf(left.size, right.size)) {
            val a = left.getOrElse(index) { 0 }
            val b = right.getOrElse(index) { 0 }
            if (a != b) return a > b
        }
        return false
    }
}
