package com.acesnetwork.data.repository

import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.gotrue.currentUserOrNull
import io.github.jan.supabase.postgrest.from
import io.github.jan.supabase.postgrest.query.Order
import kotlinx.serialization.Serializable

@Serializable
data class PostRecord(
    val id: String,
    val authorId: String,
    val body: String,
    val postType: String,
    val visibility: String,
    val createdAt: String
)

@Serializable
data class ProfileRecord(
    val id: String,
    val username: String? = null,
    val displayName: String,
    val bio: String = "",
    val avatarPath: String? = null
)

@Serializable
private data class NewPostRecord(
    val authorId: String,
    val body: String,
    val postType: String = "text",
    val visibility: String = "public"
)

data class FeedPost(
    val id: String,
    val authorName: String,
    val username: String?,
    val body: String,
    val createdAt: String
)

class FeedRepository(private val supabase: SupabaseClient) {
    suspend fun loadFeed(): List<FeedPost> {
        val posts = supabase.from("posts").select {
            order("created_at", Order.DESCENDING)
            limit(30)
        }.decodeList<PostRecord>()

        if (posts.isEmpty()) return emptyList()

        val profiles = supabase.from("profiles").select().decodeList<ProfileRecord>()
            .associateBy { it.id }

        return posts.map { post ->
            val author = profiles[post.authorId]
            FeedPost(
                id = post.id,
                authorName = author?.displayName ?: "Aces member",
                username = author?.username,
                body = post.body,
                createdAt = post.createdAt
            )
        }
    }

    suspend fun createPost(body: String) {
        val userId = supabase.gotrue.currentUserOrNull()?.id
            ?: error("Your session has expired. Please sign in again.")
        require(body.isNotBlank()) { "Write something before publishing." }
        supabase.from("posts").insert(
            NewPostRecord(
                authorId = userId,
                body = body.trim()
            )
        )
    }
}
