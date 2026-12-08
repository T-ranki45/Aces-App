package com.acesnetwork.data.repository

import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.postgrest.from
import io.github.jan.supabase.postgrest.query.Order
import kotlinx.serialization.SerialName
import kotlinx.serialization.Serializable

@Serializable
data class PostRecord(
    val id: String,
    @SerialName("author_id") val authorId: String,
    val body: String,
    @SerialName("post_type") val postType: String,
    val visibility: String,
    @SerialName("created_at") val createdAt: String
)

@Serializable
data class ProfileRecord(
    val id: String,
    val username: String? = null,
    @SerialName("display_name") val displayName: String,
    val bio: String = "",
    @SerialName("avatar_path") val avatarPath: String? = null
)

@Serializable
private data class NewPostRecord(
    @SerialName("author_id") val authorId: String,
    val body: String,
    @SerialName("post_type") val postType: String = "text",
    val visibility: String = "public"
)

@Serializable
private data class NewPostMediaRecord(
    @SerialName("post_id") val postId: String,
    @SerialName("owner_id") val ownerId: String,
    @SerialName("object_path") val objectPath: String,
    @SerialName("mime_type") val mimeType: String,
    @SerialName("byte_size") val byteSize: Long,
    @SerialName("sort_order") val sortOrder: Int = 0
)

data class FeedPost(
    val id: String,
    val authorId: String,
    val authorName: String,
    val username: String?,
    val body: String,
    val createdAt: String,
    val likesCount: Int = 0,
    val commentsCount: Int = 0,
    val isLiked: Boolean = false,
    val isBookmarked: Boolean = false,
    val mediaObjectPath: String? = null,
    val mediaMimeType: String? = null
)

@Serializable
private data class PostMediaRecord(
    @SerialName("post_id") val postId: String,
    @SerialName("object_path") val objectPath: String,
    @SerialName("mime_type") val mimeType: String
)

@Serializable
private data class PostLikeRecord(@SerialName("post_id") val postId: String, @SerialName("user_id") val userId: String)

@Serializable
private data class BookmarkRecord(@SerialName("post_id") val postId: String, @SerialName("user_id") val userId: String)

@Serializable
private data class CommentCountRecord(@SerialName("post_id") val postId: String)

@Serializable
private data class NewPostLikeRecord(@SerialName("post_id") val postId: String, @SerialName("user_id") val userId: String)

@Serializable
private data class NewBookmarkRecord(@SerialName("post_id") val postId: String, @SerialName("user_id") val userId: String)

@Serializable
private data class NewCommentRecord(@SerialName("post_id") val postId: String, @SerialName("author_id") val authorId: String, val body: String)

class FeedRepository(private val supabase: SupabaseClient) {
    suspend fun loadFeed(): List<FeedPost> {
        val posts = supabase.from("posts").select {
            order("created_at", Order.DESCENDING)
            limit(30)
        }.decodeList<PostRecord>()

        if (posts.isEmpty()) return emptyList()

        val profiles = supabase.from("profiles").select().decodeList<ProfileRecord>()
            .associateBy { it.id }
        val mediaByPost = supabase.from("post_media").select { limit(500) }
            .decodeList<PostMediaRecord>().groupBy { it.postId }
        val userId = supabase.auth.currentSessionOrNull()?.user?.id
        val likes = supabase.from("post_likes").select { limit(2000) }.decodeList<PostLikeRecord>()
        val comments = supabase.from("comments").select { limit(2000) }.decodeList<CommentCountRecord>()
        val bookmarks = if (userId == null) emptyList() else supabase.from("bookmarks").select {
            filter { eq("user_id", userId) }
            limit(500)
        }.decodeList<BookmarkRecord>()
        val likesByPost = likes.groupingBy { it.postId }.eachCount()
        val commentsByPost = comments.groupingBy { it.postId }.eachCount()
        val likedIds = likes.filter { it.userId == userId }.map { it.postId }.toSet()
        val bookmarkedIds = bookmarks.map { it.postId }.toSet()

        return posts.map { post ->
            val author = profiles[post.authorId]
            FeedPost(
                id = post.id,
                authorId = post.authorId,
                authorName = author?.displayName ?: "Aces member",
                username = author?.username,
                body = post.body,
                createdAt = post.createdAt,
                likesCount = likesByPost[post.id] ?: 0,
                commentsCount = commentsByPost[post.id] ?: 0,
                isLiked = post.id in likedIds,
                isBookmarked = post.id in bookmarkedIds,
                mediaObjectPath = mediaByPost[post.id]?.minByOrNull { it.postId }?.objectPath,
                mediaMimeType = mediaByPost[post.id]?.firstOrNull()?.mimeType
            )
        }
    }

    suspend fun toggleLike(postId: String) {
        val userId = supabase.auth.currentSessionOrNull()?.user?.id
            ?: error("Sign in to like posts.")
        val existing = supabase.from("post_likes").select {
            filter { eq("post_id", postId); eq("user_id", userId) }
            limit(1)
        }.decodeList<PostLikeRecord>().firstOrNull()
        if (existing == null) supabase.from("post_likes").insert(NewPostLikeRecord(postId, userId))
        else supabase.from("post_likes").delete {
            filter { eq("post_id", postId); eq("user_id", userId) }
        }
    }

    suspend fun toggleBookmark(postId: String) {
        val userId = supabase.auth.currentSessionOrNull()?.user?.id
            ?: error("Sign in to save posts.")
        val existing = supabase.from("bookmarks").select {
            filter { eq("post_id", postId); eq("user_id", userId) }
            limit(1)
        }.decodeList<BookmarkRecord>().firstOrNull()
        if (existing == null) supabase.from("bookmarks").insert(NewBookmarkRecord(postId, userId))
        else supabase.from("bookmarks").delete {
            filter { eq("post_id", postId); eq("user_id", userId) }
        }
    }

    suspend fun addComment(postId: String, body: String) {
        val cleanBody = body.trim()
        require(cleanBody.isNotEmpty() && cleanBody.length <= 5000) {
            "Comments must contain 1–5,000 characters."
        }
        val userId = supabase.auth.currentSessionOrNull()?.user?.id
            ?: error("Sign in to comment.")
        supabase.from("comments").insert(NewCommentRecord(postId, userId, cleanBody))
    }

    suspend fun createPost(body: String) {
        val userId = supabase.auth.currentSessionOrNull()?.user?.id
            ?: error("Your session has expired. Please sign in again.")
        require(body.isNotBlank()) { "Write something before publishing." }
        supabase.from("posts").insert(
            NewPostRecord(
                authorId = userId,
                body = body.trim()
            )
        )
    }

    suspend fun createMediaPost(
        body: String,
        objectPath: String,
        mimeType: String,
        byteSize: Long
    ) {
        val userId = supabase.auth.currentSessionOrNull()?.user?.id
            ?: error("Your session has expired. Please sign in again.")
        require(body.length <= 20000) { "Your post is too long." }
        require(objectPath.startsWith("$userId/")) { "The selected media is not owned by this account." }
        require(mimeType.startsWith("image/") || mimeType.startsWith("video/")) {
            "Choose a supported image or video."
        }
        require(byteSize in 1..(50L * 1024 * 1024)) { "Media must be 50 MB or smaller." }

        val created = supabase.from("posts").insert(
            NewPostRecord(
                authorId = userId,
                body = body.trim(),
                postType = "media"
            )
        ) { select() }.decodeSingle<PostRecord>()

        supabase.from("post_media").insert(
            NewPostMediaRecord(
                postId = created.id,
                ownerId = userId,
                objectPath = objectPath,
                mimeType = mimeType,
                byteSize = byteSize
            )
        )
    }
}
