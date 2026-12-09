package com.acesnetwork.data.repository

import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.postgrest.from
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.postgrest.rpc
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class SetUsernameParams(val p_username: String)

@Serializable
data class AccountProfile(
    val id: String,
    val username: String? = null,
    @SerialName("display_name") val displayName: String = "",
    val bio: String = "",
    @SerialName("avatar_path") val avatarPath: String? = null,
    @SerialName("banner_path") val bannerPath: String? = null,
    val preference: String = "Gaming",
    @SerialName("preference_enabled") val preferenceEnabled: Boolean = true,
    @SerialName("preference_joined_at") val preferenceJoinedAt: String? = null,
    val title: String = "",
    val website: String = "",
    val location: String = "",
    val pronouns: String = "",
    @SerialName("status_message") val statusMessage: String = "",
    @SerialName("theme_color") val themeColor: String = "purple",
    val github: String = "",
    val twitter: String = "",
    val discord: String = ""
)

class ProfileRepository(private val supabase: SupabaseClient) {
    suspend fun load(userId: String): AccountProfile {
        return supabase.from("profiles").select {
            filter { eq("id", userId) }
            limit(1)
        }.decodeList<AccountProfile>().firstOrNull()
            ?: error("Your profile is not ready yet. Please try again later.")
    }

    suspend fun loadFollowCounts(userId: String): Pair<Int, Int> {
        val followers = supabase.from("follows").select {
            filter { eq("following_id", userId) }
            limit(5000)
        }.decodeList<FollowCountRecord>().size
        val following = supabase.from("follows").select {
            filter { eq("follower_id", userId) }
            limit(5000)
        }.decodeList<FollowCountRecord>().size
        return followers to following
    }
    suspend fun loadFollowProfiles(userId: String, followers: Boolean): List<AccountProfile> {
        val relationRows = if (followers) {
            supabase.from("follows").select {
                filter { eq("following_id", userId) }
                limit(500)
            }.decodeList<FollowCountRecord>()
        } else {
            supabase.from("follows").select {
                filter { eq("follower_id", userId) }
                limit(500)
            }.decodeList<FollowCountRecord>()
        }
        val profileIds = relationRows.map { if (followers) it.followerId else it.followingId }.distinct()
        return profileIds.mapNotNull { profileId ->
            runCatching { load(profileId) }.getOrNull()
        }
    }

    suspend fun updateAvatar(userId: String, objectPath: String) {
        require(objectPath.startsWith("$userId/")) { "That avatar does not belong to this account." }
        supabase.from("profiles").update({ set("avatar_path", objectPath) }) {
            filter { eq("id", userId) }
        }
    }

    suspend fun updateBanner(userId: String, objectPath: String) {
        require(objectPath.startsWith("$userId/")) { "That banner does not belong to this account." }
        supabase.from("profiles").update({ set("banner_path", objectPath) }) {
            filter { eq("id", userId) }
        }
    }

    suspend fun update(
        userId: String, displayName: String, username: String, bio: String,
        preference: String, preferenceEnabled: Boolean, title: String, website: String,
        location: String, pronouns: String, statusMessage: String, themeColor: String,
        github: String, twitter: String, discord: String
    ) {
        require(displayName.isNotBlank()) { "Display name cannot be empty." }
        require(preference in setOf("Gaming", "Developers", "Crypto", "Novels & Study", "Latest News")) { "Choose a valid Aces community." }
        require(username.matches(Regex("^[A-Za-z0-9_]{3,24}$"))) {
            "Username must be 3–24 characters and use only letters, numbers or underscores."
        }
        supabase.postgrest.rpc("set_my_username", SetUsernameParams(username.trim().lowercase()))
        require(themeColor in setOf("cyan", "purple", "emerald", "amber", "rose")) { "Choose a valid profile accent." }
        supabase.from("profiles").update({
            set("display_name", displayName.trim())
            set("bio", bio.trim())
            set("preference", preference)
            set("preference_enabled", preferenceEnabled)
            set("title", title.trim())
            set("website", website.trim())
            set("location", location.trim())
            set("pronouns", pronouns.trim())
            set("status_message", statusMessage.trim())
            set("theme_color", themeColor)
            set("github", github.trim())
            set("twitter", twitter.trim())
            set("discord", discord.trim())
        }) {
            filter { eq("id", userId) }
        }
    }
}


@Serializable
private data class FollowCountRecord(
    @SerialName("follower_id") val followerId: String,
    @SerialName("following_id") val followingId: String
)
