package com.acesnetwork.data.repository

import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.postgrest.from
import io.github.jan.supabase.postgrest.postgrest
import io.github.jan.supabase.postgrest.query.Order
import io.github.jan.supabase.postgrest.rpc
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class DirectMessageRecord(
    val id: String,
    @SerialName("thread_id") val threadId: String,
    @SerialName("sender_id") val senderId: String,
    val body: String,
    @SerialName("created_at") val createdAt: String
)

@Serializable
private data class CreateDmParams(
    @SerialName("p_other_user_id") val otherUserId: String
)

@Serializable
private data class NewDirectMessage(
    @SerialName("thread_id") val threadId: String,
    @SerialName("sender_id") val senderId: String,
    val body: String
)

data class DmContact(val id: String, val displayName: String, val username: String?)

class MessagesRepository(private val supabase: SupabaseClient) {
    private fun currentUserId(): String =
        supabase.auth.currentSessionOrNull()?.user?.id
            ?: error("Your session has expired. Please sign in again.")

    suspend fun findUser(username: String): DmContact {
        val normalized = username.trim().removePrefix("@").lowercase()
        require(normalized.isNotBlank()) { "Enter a username first." }
        val profile = supabase.from("profiles").select {
            filter { eq("username", normalized) }
            limit(1)
        }.decodeList<ProfileRecord>().firstOrNull()
            ?: error("No Aces member found with that username.")
        require(profile.id != currentUserId()) { "You cannot start a conversation with yourself." }
        return DmContact(profile.id, profile.displayName.ifBlank { profile.username ?: "Aces member" }, profile.username)
    }

    suspend fun createOrGetThread(otherUserId: String): String {
        val result = supabase.postgrest.rpc(
            function = "create_or_get_dm_thread",
            parameters = CreateDmParams(otherUserId)
        )
        return result.decodeSingle<String>()
    }

    suspend fun loadMessages(threadId: String): List<DirectMessageRecord> =
        supabase.from("direct_messages").select {
            filter { eq("thread_id", threadId) }
            order("created_at", Order.ASCENDING)
            limit(100)
        }.decodeList()

    suspend fun sendMessage(threadId: String, body: String) {
        val cleanBody = body.trim()
        require(cleanBody.isNotEmpty()) { "Write a message first." }
        require(cleanBody.length <= 5000) { "Messages must be 5,000 characters or fewer." }
        supabase.from("direct_messages").insert(
            NewDirectMessage(threadId = threadId, senderId = currentUserId(), body = cleanBody)
        )
    }

    suspend fun markRead(threadId: String) {
        val now = java.time.Instant.now().toString()
        supabase.from("dm_participants").update(
            { set("last_read_at", now) }
        ) {
            filter {
                eq("thread_id", threadId)
                eq("user_id", currentUserId())
            }
        }
    }
}
