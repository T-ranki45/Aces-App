package com.acesnetwork.data.repository

import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.postgrest.from
import io.github.jan.supabase.postgrest.query.Order
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.postgrest.rpc
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class CommunityServerRecord(
    val id: String,
    @SerialName("owner_id") val ownerId: String?,
    val name: String,
    val description: String = "",
    @SerialName("icon_path") val iconPath: String? = null,
    @SerialName("is_discoverable") val isDiscoverable: Boolean = true,
    @SerialName("community_key") val communityKey: String? = null,
    @SerialName("created_at") val createdAt: String
)

@Serializable
data class CommunityChannelRecord(
    val id: String,
    @SerialName("server_id") val serverId: String,
    val name: String,
    val description: String = "",
    @SerialName("channel_type") val channelType: String = "text",
    val position: Int = 0
)

@Serializable
data class ServerMemberRecord(
    @SerialName("server_id") val serverId: String,
    @SerialName("user_id") val userId: String,
    @SerialName("member_role") val memberRole: String = "member"
)

@Serializable
data class ChannelMessageRecord(
    val id: String,
    @SerialName("channel_id") val channelId: String,
    @SerialName("sender_id") val senderId: String,
    val body: String,
    @SerialName("created_at") val createdAt: String
)

@Serializable
data class StoryRecord(
    val id: String,
    @SerialName("author_id") val authorId: String,
    @SerialName("object_path") val objectPath: String,
    val caption: String = "",
    @SerialName("created_at") val createdAt: String,
    @SerialName("expires_at") val expiresAt: String
)

@Serializable
data class NotificationRecord(
    val id: String,
    @SerialName("recipient_id") val recipientId: String,
    @SerialName("actor_id") val actorId: String? = null,
    @SerialName("notification_type") val notificationType: String,
    @SerialName("entity_id") val entityId: String? = null,
    @SerialName("read_at") val readAt: String? = null,
    @SerialName("created_at") val createdAt: String
)

@Serializable
private data class NewServerRecord(
    @SerialName("owner_id") val ownerId: String,
    val name: String,
    val description: String
)

@Serializable
private data class NewServerMemberRecord(
    @SerialName("server_id") val serverId: String,
    @SerialName("user_id") val userId: String,
    @SerialName("member_role") val memberRole: String = "member"
)

@Serializable
private data class NewChannelMessageRecord(
    @SerialName("channel_id") val channelId: String,
    @SerialName("sender_id") val senderId: String,
    val body: String
)

@Serializable
private data class NewStoryRecord(
    @SerialName("author_id") val authorId: String,
    @SerialName("object_path") val objectPath: String,
    val caption: String
)

@Serializable
data class FriendRequestRecord(
    val id: String,
    @SerialName("sender_id") val senderId: String,
    @SerialName("recipient_id") val recipientId: String,
    val status: String = "pending",
    @SerialName("created_at") val createdAt: String,
    @SerialName("responded_at") val respondedAt: String? = null
)

data class FriendConnection(
    val requestId: String,
    val profile: AccountProfile
)

@Serializable
private data class NewFriendRequestRecord(
    @SerialName("sender_id") val senderId: String,
    @SerialName("recipient_id") val recipientId: String
)

@Serializable
private data class NewFollowRecord(
    @SerialName("follower_id") val followerId: String,
    @SerialName("following_id") val followingId: String
)

/**
 * One authenticated data boundary for the remaining Aces Network feature tables.
 * The database's existing RLS policies remain authoritative for every operation.
 */
class CommunityRepository(private val supabase: SupabaseClient) {
    private fun userId(): String =
        supabase.auth.currentSessionOrNull()?.user?.id
            ?: error("Sign in to use the Aces community.")

    suspend fun loadDiscoverableServers(): List<CommunityServerRecord> =
        supabase.from("servers").select {
            filter { eq("is_discoverable", true) }
            order("created_at", Order.DESCENDING)
            limit(50)
        }.decodeList()

    suspend fun loadCommunityServer(preference: String): CommunityServerRecord? =
        supabase.from("servers").select {
            filter { eq("community_key", preference) }
            limit(1)
        }.decodeList<CommunityServerRecord>().firstOrNull()

    suspend fun loadMyServerMemberships(): List<ServerMemberRecord> =
        supabase.from("server_members").select {
            filter { eq("user_id", userId()) }
            order("joined_at", Order.DESCENDING)
            limit(100)
        }.decodeList()

    suspend fun loadChannels(serverId: String): List<CommunityChannelRecord> =
        supabase.from("channels").select {
            filter { eq("server_id", serverId) }
            order("position", Order.ASCENDING)
            limit(100)
        }.decodeList()

    suspend fun joinServer(serverId: String) {
        supabase.from("server_members").insert(
            NewServerMemberRecord(serverId = serverId, userId = userId())
        )
    }

    suspend fun createServer(name: String, description: String): String {
        val cleanName = name.trim()
        require(cleanName.length in 2..80) { "Server names must be 2–80 characters." }
        val cleanDescription = description.trim().take(1000)
        val created = supabase.from("servers").insert(
            NewServerRecord(userId(), cleanName, cleanDescription)
        ) { select() }.decodeSingle<CommunityServerRecord>()
        return created.id
    }

    suspend fun loadChannelMessages(channelId: String): List<ChannelMessageRecord> =
        supabase.from("channel_messages").select {
            filter { eq("channel_id", channelId) }
            order("created_at", Order.ASCENDING)
            limit(100)
        }.decodeList()

    suspend fun sendChannelMessage(channelId: String, body: String) {
        val cleanBody = body.trim()
        require(cleanBody.isNotEmpty() && cleanBody.length <= 10000) {
            "Messages must contain 1–10,000 characters."
        }
        supabase.from("channel_messages").insert(
            NewChannelMessageRecord(channelId, userId(), cleanBody)
        )
    }

    suspend fun deleteChannelMessage(messageId: String) {
        supabase.from("channel_messages").delete {
            filter { eq("id", messageId) }
        }
    }

    suspend fun toggleMessageReaction(messageId: String, emoji: String) {
        val uid = userId()
        val normalized = emoji.trim()
        require(normalized.isNotEmpty() && normalized.length <= 16) { "Choose a valid reaction." }
        val existing = supabase.from("message_reactions").select {
            filter {
                eq("message_id", messageId)
                eq("user_id", uid)
                eq("emoji", normalized)
            }
            limit(1)
        }.decodeList<MessageReactionRecord>().firstOrNull()
        if (existing == null) {
            supabase.from("message_reactions").insert(
                NewMessageReactionRecord(messageId, uid, normalized)
            )
        } else {
            supabase.from("message_reactions").delete {
                filter {
                    eq("message_id", messageId)
                    eq("user_id", uid)
                    eq("emoji", normalized)
                }
            }
        }
    }

    suspend fun loadActiveStories(): List<StoryRecord> =
        supabase.from("stories").select {
            filter { gt("expires_at", java.time.Instant.now().toString()) }
            order("created_at", Order.DESCENDING)
            limit(100)
        }.decodeList()

    suspend fun createStory(objectPath: String, caption: String) {
        require(objectPath.isNotBlank()) { "Upload a story image first." }
        supabase.from("stories").insert(
            NewStoryRecord(userId(), objectPath, caption.trim().take(500))
        )
    }

    suspend fun recordStoryView(storyId: String) {
        supabase.from("story_views").insert(
            NewStoryViewRecord(storyId, userId())
        )
    }

    suspend fun loadNotifications(): List<NotificationRecord> =
        supabase.from("notifications").select {
            filter { eq("recipient_id", userId()) }
            order("created_at", Order.DESCENDING)
            limit(100)
        }.decodeList()

    suspend fun markNotificationRead(notificationId: String) {
        supabase.from("notifications").update({
            set("read_at", java.time.Instant.now().toString())
        }) {
            filter {
                eq("id", notificationId)
                eq("recipient_id", userId())
            }
        }
    }

    suspend fun loadIncomingFriendRequests(): List<FriendRequestRecord> =
        supabase.from("friend_requests").select {
            filter {
                eq("recipient_id", userId())
                eq("status", "pending")
            }
            order("created_at", Order.DESCENDING)
            limit(100)
        }.decodeList()

    suspend fun loadAcceptedFriendRequests(): List<FriendRequestRecord> {
        val uid = userId()
        val sent = supabase.from("friend_requests").select {
            filter {
                eq("sender_id", uid)
                eq("status", "accepted")
            }
            order("responded_at", Order.DESCENDING)
            limit(500)
        }.decodeList<FriendRequestRecord>()
        val received = supabase.from("friend_requests").select {
            filter {
                eq("recipient_id", uid)
                eq("status", "accepted")
            }
            order("responded_at", Order.DESCENDING)
            limit(500)
        }.decodeList<FriendRequestRecord>()
        return (sent + received).distinctBy { it.id }
    }

    suspend fun loadFriendConnections(): List<FriendConnection> {
        val uid = userId()
        val requests = loadAcceptedFriendRequests()
        return requests.mapNotNull { request ->
            val otherId = if (request.senderId == uid) request.recipientId else request.senderId
            runCatching {
                FriendConnection(request.id, loadProfile(otherId))
            }.getOrNull()
        }
    }

    suspend fun endFriendship(requestId: String) {
        supabase.from("friend_requests").update({
            set("status", "cancelled")
        }) {
            filter {
                eq("id", requestId)
                eq("status", "accepted")
            }
        }
    }

    suspend fun loadOutgoingFriendRequestIds(): Set<String> =
        supabase.from("friend_requests").select {
            filter {
                eq("sender_id", userId())
                eq("status", "pending")
            }
            limit(1000)
        }.decodeList<FriendRequestRecord>().map { it.recipientId }.toSet()

    suspend fun sendFriendRequest(recipientId: String) {
        require(recipientId != userId()) { "You cannot add yourself." }
        supabase.from("friend_requests").insert(
            NewFriendRequestRecord(senderId = userId(), recipientId = recipientId)
        )
    }

    suspend fun respondToFriendRequest(requestId: String, accept: Boolean) {
        supabase.from("friend_requests").update({
            set("status", if (accept) "accepted" else "declined")
        }) {
            filter {
                eq("id", requestId)
                eq("recipient_id", userId())
                eq("status", "pending")
            }
        }
    }

    suspend fun loadProfile(profileId: String): AccountProfile =
        supabase.from("profiles").select {
            filter { eq("id", profileId) }
            limit(1)
        }.decodeList<AccountProfile>().firstOrNull()
            ?: error("This Aces member profile is unavailable.")

    suspend fun loadExploreProfiles(): List<AccountProfile> =
        supabase.from("profiles").select {
            order("display_name", Order.ASCENDING)
            limit(100)
        }.decodeList()

    suspend fun loadFollowingIds(): Set<String> =
        supabase.from("follows").select {
            filter { eq("follower_id", userId()) }
            limit(1000)
        }.decodeList<FollowRecord>().map { it.followingId }.toSet()

    suspend fun followUser(targetUserId: String) {
        require(targetUserId != userId()) { "You cannot follow yourself." }
        supabase.from("follows").insert(NewFollowRecord(userId(), targetUserId))
    }

    suspend fun unfollowUser(targetUserId: String) {
        supabase.from("follows").delete {
            filter {
                eq("follower_id", userId())
                eq("following_id", targetUserId)
            }
        }
    }
}

@Serializable
data class MessageReactionRecord(
    val id: String,
    @SerialName("message_id") val messageId: String,
    @SerialName("user_id") val userId: String,
    val emoji: String
)

@Serializable
private data class NewMessageReactionRecord(
    @SerialName("message_id") val messageId: String,
    @SerialName("user_id") val userId: String,
    val emoji: String
)

@Serializable
private data class NewStoryViewRecord(
    @SerialName("story_id") val storyId: String,
    @SerialName("viewer_id") val viewerId: String
)

@Serializable
private data class FollowRecord(
    @SerialName("follower_id") val followerId: String,
    @SerialName("following_id") val followingId: String
)
