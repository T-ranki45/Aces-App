package com.acesnetwork.data.repository

import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.storage.storage

/**
 * Media storage boundary for Aces Network.
 * Every object is stored beneath the authenticated user's UUID because the
 * project's Storage RLS policies scope each bucket to that first path segment.
 */
class MediaStorageRepository(private val supabase: SupabaseClient) {
    private fun currentUserId(): String =
        supabase.auth.currentSessionOrNull()?.user?.id
            ?: error("Sign in before uploading media.")

    suspend fun uploadAvatar(fileName: String, bytes: ByteArray, contentType: String): String =
        upload("aces-avatars", fileName, bytes, contentType, 5L * 1024 * 1024)

    suspend fun uploadPostMedia(fileName: String, bytes: ByteArray, contentType: String): String =
        upload("aces-post-media", fileName, bytes, contentType, 50L * 1024 * 1024)

    suspend fun uploadStoryMedia(fileName: String, bytes: ByteArray, contentType: String): String =
        upload("aces-story-media", fileName, bytes, contentType, 50L * 1024 * 1024)

    suspend fun uploadDirectMessageMedia(fileName: String, bytes: ByteArray, contentType: String): String =
        upload("aces-dm-media", fileName, bytes, contentType, 20L * 1024 * 1024)

    private suspend fun upload(
        bucketName: String,
        fileName: String,
        bytes: ByteArray,
        contentType: String,
        maxBytes: Long
    ): String {
        require(bytes.isNotEmpty()) { "Choose a file before uploading." }
        require(bytes.size.toLong() <= maxBytes) { "This file is larger than the allowed limit." }
        require(contentType.startsWith("image/") || contentType.startsWith("video/")) {
            "Only image and video media are supported."
        }
        val safeName = fileName.substringAfterLast('/').replace(Regex("[^A-Za-z0-9._-]"), "_")
        require(safeName.isNotBlank()) { "The selected file name is invalid." }
        val objectPath = "${currentUserId()}/${java.util.UUID.randomUUID()}-$safeName"
        supabase.storage.from(bucketName).upload(
            path = objectPath,
            data = bytes,
            upsert = false
        )
        return objectPath
    }

    suspend fun createTemporaryReadUrl(bucketName: String, objectPath: String): String {
        require(bucketName in setOf("aces-avatars", "aces-post-media", "aces-story-media", "aces-dm-media")) {
            "Unknown Aces media bucket."
        }
        require(objectPath.startsWith("${currentUserId()}/")) {
            "You can only request a private media link for your own uploaded files."
        }
        return supabase.storage.from(bucketName).createSignedUrl(
            path = objectPath,
            expiresIn = kotlin.time.Duration.parse("15m")
        )
    }

    suspend fun deleteOwnMedia(bucketName: String, objectPath: String) {
        require(bucketName in setOf("aces-avatars", "aces-post-media", "aces-story-media", "aces-dm-media")) {
            "Unknown Aces media bucket."
        }
        require(objectPath.startsWith("${currentUserId()}/")) {
            "You can only delete your own uploaded files."
        }
        supabase.storage.from(bucketName).delete(objectPath)
    }
}
