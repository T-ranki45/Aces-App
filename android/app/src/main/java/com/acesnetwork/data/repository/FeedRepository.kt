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

@Serializable private data class PollRecord(val id: String, @SerialName("post_id") val postId: String, @SerialName("ends_at") val endsAt: String? = null)
@Serializable private data class PollOptionRecord(val id: String, @SerialName("poll_id") val pollId: String, val label: String, val position: Int = 0)
@Serializable private data class PollVoteRecord(@SerialName("poll_id") val pollId: String, @SerialName("option_id") val optionId: String, @SerialName("user_id") val userId: String)
@Serializable private data class NewPollRecord(@SerialName("post_id") val postId: String)
@Serializable private data class NewPollOptionRecord(@SerialName("poll_id") val pollId: String, val label: String, val position: Int)
@Serializable private data class NewPollVoteRecord(@SerialName("poll_id") val pollId: String, @SerialName("option_id") val optionId: String, @SerialName("user_id") val userId: String)
data class FeedPollOption(val id: String, val label: String, val votes: Int)
data class FeedPoll(val id: String, val options: List<FeedPollOption>, val myVoteOptionId: String?)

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
    val mediaMimeType: String? = null,
    val poll: FeedPoll? = null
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
    suspend fun loadFeed(): List<FeedPost> = loadPosts(null)

    suspend fun loadProfilePosts(authorId: String): List<FeedPost> = loadPosts(authorId)

    suspend fun loadSavedPosts(): List<FeedPost> {
        val userId = supabase.auth.currentSessionOrNull()?.user?.id
            ?: error("Sign in to view saved posts.")
        val savedIds = supabase.from("bookmarks").select {
            filter { eq("user_id", userId) }
            limit(1000)
        }.decodeList<BookmarkRecord>().map { it.postId }.toSet()
        if (savedIds.isEmpty()) return emptyList()
        return loadPosts(null).filter { it.id in savedIds }
    }

    suspend fun loadLikedPosts(): List<FeedPost> {
        val userId = supabase.auth.currentSessionOrNull()?.user?.id
            ?: error("Sign in to view liked posts.")
        val likedIds = supabase.from("post_likes").select {
            filter { eq("user_id", userId) }
            limit(1000)
        }.decodeList<PostLikeRecord>().map { it.postId }.toSet()
        if (likedIds.isEmpty()) return emptyList()
        return loadPosts(null).filter { it.id in likedIds }
    }

    private suspend fun loadPosts(authorId: String?): List<FeedPost> {
        val posts = supabase.from("posts").select {
            if (authorId != null) filter { eq("author_id", authorId) }
            order("created_at", Order.DESCENDING)
            limit(30)
        }.decodeList<PostRecord>()

        if (posts.isEmpty()) return emptyList()

        val profiles = supabase.from("profiles").select().decodeList<ProfileRecord>()
            .associateBy { it.id }
        val mediaByPost = supabase.from("post_media").select { limit(500) }
            .decodeList<PostMediaRecord>().groupBy { it.postId }
        val polls = supabase.from("polls").select { limit(500) }.decodeList<PollRecord>()
        val pollIds = polls.map { it.id }.toSet()
        val options = if (pollIds.isEmpty()) emptyList() else supabase.from("poll_options").select { limit(2000) }.decodeList<PollOptionRecord>().filter { it.pollId in pollIds }
        val votes = if (pollIds.isEmpty()) emptyList() else supabase.from("poll_votes").select { limit(5000) }.decodeList<PollVoteRecord>().filter { it.pollId in pollIds }
        val pollsByPost = polls.associateBy { it.postId }
        val optionsByPoll = options.groupBy { it.pollId }
        val votesByPoll = votes.groupBy { it.pollId }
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
                mediaMimeType = mediaByPost[post.id]?.firstOrNull()?.mimeType,
                poll = pollsByPost[post.id]?.let { poll ->
                    FeedPoll(
                        id = poll.id,
                        options = optionsByPoll[poll.id].orEmpty().sortedBy { it.position }.map { option ->
                            FeedPollOption(option.id, option.label, votesByPoll[poll.id].orEmpty().count { it.optionId == option.id })
                        },
                        myVoteOptionId = votesByPoll[poll.id].orEmpty().firstOrNull { it.userId == userId }?.optionId
                    )
                }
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

    suspend fun createPollPost(question: String, rawOptions: List<String>) {
        val userId = supabase.auth.currentSessionOrNull()?.user?.id
            ?: error("Your session has expired. Please sign in again.")
        val cleanQuestion = question.trim()
        val options = rawOptions.map { it.trim() }.filter { it.isNotEmpty() }
        require(cleanQuestion.isNotEmpty()) { "Add a question for your poll." }
        require(options.size in 2..6) { "A poll needs between 2 and 6 options." }
        require(options.distinctBy { it.lowercase() }.size == options.size) { "Poll options must be different." }
        val post = supabase.from("posts").insert(
            NewPostRecord(authorId = userId, body = cleanQuestion, postType = "poll")
        ) { select() }.decodeSingle<PostRecord>()
        val poll = supabase.from("polls").insert(NewPollRecord(post.id)) { select() }.decodeSingle<PollRecord>()
        supabase.from("poll_options").insert(options.mapIndexed { index, label -> NewPollOptionRecord(poll.id, label, index) })
    }

    suspend fun votePoll(pollId: String, optionId: String) {
        val userId = supabase.auth.currentSessionOrNull()?.user?.id ?: error("Sign in to vote.")
        val existing = supabase.from("poll_votes").select {
            filter { eq("poll_id", pollId); eq("user_id", userId) }
            limit(1)
        }.decodeList<PollVoteRecord>().firstOrNull()
        if (existing != null) {
            if (existing.optionId == optionId) return
            supabase.from("poll_votes").delete { filter { eq("poll_id", pollId); eq("user_id", userId) } }
        }
        supabase.from("poll_votes").insert(NewPollVoteRecord(pollId, optionId, userId))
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
