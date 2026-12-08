package com.acesnetwork.feature.feed

import com.acesnetwork.data.repository.MediaStorageRepository

import com.acesnetwork.data.repository.StoryRecord

import com.acesnetwork.data.repository.CommunityRepository

import com.acesnetwork.data.repository.AccountProfile

import androidx.compose.ui.platform.LocalContext

import androidx.activity.result.contract.ActivityResultContracts

import androidx.activity.compose.rememberLauncherForActivityResult

import android.net.Uri

import android.content.Intent

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
import androidx.activity.compose.BackHandler
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import coil.compose.AsyncImage
import kotlinx.coroutines.delay
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.acesnetwork.core.ui.theme.AcesColors
import com.acesnetwork.core.ui.theme.CommunityIdentity
import com.acesnetwork.data.repository.FeedPost
import com.acesnetwork.data.repository.FeedRepository
import kotlinx.coroutines.launch

private val Ink = AcesColors.Background
private val Panel = AcesColors.Surface
private val Muted = AcesColors.TextSecondary
private val Accent = AcesColors.PurpleBright
private val CardShape = RoundedCornerShape(22.dp)

@Composable
fun FeedScreen(repository: FeedRepository, communityRepository: CommunityRepository, mediaRepository: MediaStorageRepository, community: CommunityIdentity) {
    var posts by remember { mutableStateOf<List<FeedPost>>(emptyList()) }
    var isLoading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf<String?>(null) }
    var showComposer by remember { mutableStateOf(false) }
    var draft by remember { mutableStateOf("") }
    var isPublishing by remember { mutableStateOf(false) }
    var pendingPostMedia by remember { mutableStateOf<ByteArray?>(null) }
    var pendingPostMime by remember { mutableStateOf<String?>(null) }
    var pendingPostName by remember { mutableStateOf("post-image.jpg") }
    var pendingPostPreview by remember { mutableStateOf<Uri?>(null) }
    var composerMode by remember { mutableStateOf("Post") }
    var pollOptions by remember { mutableStateOf(listOf("", "")) }
    var stories by remember { mutableStateOf<List<StoryRecord>>(emptyList()) }
    var profiles by remember { mutableStateOf<List<AccountProfile>>(emptyList()) }
    var activeStoryIndex by remember { mutableStateOf<Int?>(null) }
    var followingIds by remember { mutableStateOf<Set<String>>(emptySet()) }
    var selectedFeedFilter by remember { mutableStateOf("For you") }
    val visiblePosts = if (selectedFeedFilter == "Following") {
        posts.filter { it.authorId in followingIds }
    } else posts
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    val storyPicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri != null) scope.launch {
            try {
                val bytes = context.contentResolver.openInputStream(uri)?.use { it.readBytes() }
                    ?: throw IllegalStateException("Could not read the selected image.")
                val mimeType = context.contentResolver.getType(uri) ?: "image/jpeg"
                val path = mediaRepository.uploadStoryMedia("story-${java.util.UUID.randomUUID()}.jpg", bytes, mimeType)
                communityRepository.createStory(path, "New story highlight")
                stories = communityRepository.loadActiveStories()
                profiles = communityRepository.loadExploreProfiles()
            } catch (exception: Exception) {
                error = exception.message ?: "Story could not be uploaded."
            }
        }
    }

    val postMediaPicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri != null) {
            runCatching {
                val bytes = context.contentResolver.openInputStream(uri)?.use { it.readBytes() }
                    ?: throw IllegalStateException("Could not read the selected image.")
                require(bytes.size <= 50 * 1024 * 1024) { "Choose an image smaller than 50 MB." }
                val mime = context.contentResolver.getType(uri) ?: "image/jpeg"
                require(mime.startsWith("image/")) { "Please choose an image." }
                pendingPostMedia = bytes
                pendingPostMime = mime
                pendingPostName = uri.lastPathSegment?.substringAfterLast('/') ?: "post-image.jpg"
                pendingPostPreview = uri
                showComposer = true
            }.onFailure { error = it.message ?: "Could not select that image." }
        }
    }

    suspend fun refresh() {
        isLoading = true
        error = null
        try {
            posts = repository.loadFeed()
            followingIds = communityRepository.loadFollowingIds()
        } catch (exception: Exception) {
            error = exception.message?.take(160) ?: "Unable to load your feed."
        } finally {
            isLoading = false
        }
    }

    LaunchedEffect(repository, communityRepository) {
        refresh()
        try {
            stories = communityRepository.loadActiveStories()
            profiles = communityRepository.loadExploreProfiles()
        } catch (exception: Exception) {
            error = exception.message ?: "Unable to load stories."
        }
    }

    if (showComposer) {
        AlertDialog(
            onDismissRequest = { if (!isPublishing) showComposer = false },
            containerColor = AcesColors.SurfaceRaised,
            title = { Text("Create a post", color = AcesColors.TextPrimary, fontWeight = FontWeight.Bold) },
            text = {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("Post", "Poll").forEach { mode ->
                        val active = composerMode == mode
                        TextButton(onClick = { composerMode = mode }) {
                            Text(if (active) "● $mode" else mode, color = if (active) AcesColors.PurpleSoft else AcesColors.TextMuted)
                        }
                    }
                }
                OutlinedTextField(
                    value = draft,
                    onValueChange = { draft = it },
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = { Text(if (composerMode == "Poll") "Ask a question…" else "What's on your mind?", color = AcesColors.TextMuted) },
                    minLines = 3,
                    maxLines = 6
                )

                if (composerMode == "Poll") {
                    pollOptions.forEachIndexed { index, option ->
                        OutlinedTextField(
                            value = option,
                            onValueChange = { value -> pollOptions = pollOptions.toMutableList().also { it[index] = value.take(100) } },
                            modifier = Modifier.fillMaxWidth().padding(top = 6.dp),
                            singleLine = true,
                            placeholder = { Text("Option " + (index + 1)) }
                        )
                    }
                    if (pollOptions.size < 6) TextButton(onClick = { pollOptions = pollOptions + "" }) {
                        Text("+ Add option", color = AcesColors.PurpleSoft)
                    }
                    if (pollOptions.size > 2) TextButton(onClick = { pollOptions = pollOptions.dropLast(1) }) {
                        Text("Remove option", color = AcesColors.TextMuted)
                    }
                }
                if (composerMode == "Post") pendingPostPreview?.let { preview ->
                    Spacer(Modifier.height(10.dp))
                    AsyncImage(
                        model = preview,
                        contentDescription = "Selected post image preview",
                        modifier = Modifier.fillMaxWidth().height(180.dp).clip(RoundedCornerShape(14.dp)),
                        contentScale = ContentScale.Crop
                    )
                    TextButton(onClick = {
                        pendingPostMedia = null
                        pendingPostMime = null
                        pendingPostPreview = null
                    }) { Text("Remove image", color = AcesColors.TextMuted) }
                }
                TextButton(
                    onClick = { postMediaPicker.launch("image/*") },
                    enabled = !isPublishing
                ) { Text(if (pendingPostMedia == null) "＋ Add photo" else "↻ Change photo", color = AcesColors.PurpleSoft) }
            },
            confirmButton = {
                TextButton(
                    enabled = draft.isNotBlank() && !isPublishing,
                    onClick = {
                        scope.launch {
                            isPublishing = true
                            try {
                                val mediaBytes = pendingPostMedia
                                if (composerMode == "Poll") {
                                    repository.createPollPost(draft, pollOptions)
                                } else if (mediaBytes != null) {
                                    val mime = pendingPostMime ?: "image/jpeg"
                                    val path = mediaRepository.uploadPostMedia(
                                        pendingPostName,
                                        mediaBytes,
                                        mime
                                    )
                                    repository.createMediaPost(draft, path, mime, mediaBytes.size.toLong())
                                } else {
                                    repository.createPost(draft)
                                }
                                draft = ""
                                composerMode = "Post"
                                pollOptions = listOf("", "")
                                pendingPostMedia = null
                                pendingPostMime = null
                                pendingPostPreview = null
                                showComposer = false
                                refresh()
                            } catch (exception: Exception) {
                                error = exception.message ?: "Post could not be published."
                            } finally {
                                isPublishing = false
                            }
                        }
                    }
                ) { Text(if (isPublishing) "Publishing…" else "Publish", color = AcesColors.PurpleSoft) }
            },
            dismissButton = {
                TextButton(onClick = {
                    showComposer = false
                    composerMode = "Post"
                    pollOptions = listOf("", "")
                    pendingPostMedia = null
                    pendingPostMime = null
                    pendingPostPreview = null
                    draft = ""
                }, enabled = !isPublishing) {
                    Text("Cancel", color = Muted)
                }
            }
        )
    }

    activeStoryIndex?.let { startIndex ->
        StoryViewer(
            stories = stories,
            profiles = profiles,
            startIndex = startIndex,
            communityRepository = communityRepository,
            mediaRepository = mediaRepository,
            onDismiss = { activeStoryIndex = null }
        )
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(
            Brush.verticalGradient(listOf(community.ambient, Ink), endY = 620f)
        ),
        contentPadding = PaddingValues(start = 16.dp, end = 16.dp, top = 12.dp, bottom = 24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Column {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(community.glyph, color = community.accent, fontSize = 13.sp)
                            Text("  ${community.eyebrow}", color = community.accent, fontSize = 10.sp,
                                fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
                        }
                        Spacer(Modifier.height(6.dp))
                        Text(community.feedTitle, color = AcesColors.TextPrimary,
                            fontSize = 25.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.8).sp,
                            maxLines = 2, lineHeight = 29.sp)
                        Spacer(Modifier.height(5.dp))
                        Text(community.tagline, color = Muted,
                            fontSize = 11.sp, lineHeight = 15.sp)
                    }
                    Surface(color = Color(0xFF14251F), shape = RoundedCornerShape(30.dp),
                        modifier = Modifier.padding(start = 8.dp)) {
                        Row(Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                            verticalAlignment = Alignment.CenterVertically) {
                            Box(Modifier.size(6.dp).clip(CircleShape).background(AcesColors.Emerald))
                            Text("  LIVE", color = Color(0xFF9AE6C2), fontSize = 9.sp,
                                fontWeight = FontWeight.ExtraBold, letterSpacing = .8.sp)
                        }
                    }
                }
            }
        }

        item {
            StoriesPreview(
                stories = stories,
                profiles = profiles,
                onAddStory = { storyPicker.launch("image/*") },
                onOpenStory = { story ->
                    activeStoryIndex = stories.indexOfFirst { it.id == story.id }.takeIf { it >= 0 }
                }
            )
        }

        item {
            Surface(
                color = Color(0xFF15121D),
                shape = CardShape,
                modifier = Modifier.fillMaxWidth()
                    .border(1.dp, Color(0x339333EA), CardShape)
            ) {
                Column(Modifier.padding(16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text("Make your voice heard", color = AcesColors.TextPrimary,
                                fontSize = 15.sp, fontWeight = FontWeight.Bold)
                            Spacer(Modifier.height(4.dp))
                            Text("Share an idea with the ACES community.", color = Muted, fontSize = 11.sp)
                        }
                        Box(
                            Modifier.size(40.dp).clip(RoundedCornerShape(14.dp))
                                .background(Brush.linearGradient(listOf(community.accent, community.accent.copy(alpha = 0.62f)))),
                            contentAlignment = Alignment.Center
                        ) { Text("✦", color = Color.White, fontSize = 20.sp) }
                    }
                    Spacer(Modifier.height(15.dp))
                    Surface(
                        color = Color(0xFF09090B),
                        shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth()
                            .border(1.dp, AcesColors.Border, RoundedCornerShape(16.dp))
                            .clickable { showComposer = true }
                    ) {
                        Row(
                            Modifier.padding(horizontal = 12.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                Modifier.size(38.dp).clip(CircleShape)
                                    .background(Brush.linearGradient(listOf(AcesColors.Purple, AcesColors.Indigo))),
                                contentAlignment = Alignment.Center
                            ) { Text("A", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 14.sp) }
                            Text("  What's on your mind?", color = AcesColors.TextMuted,
                                fontSize = 12.sp, modifier = Modifier.weight(1f))
                            Box(
                                Modifier.size(34.dp).clip(RoundedCornerShape(12.dp)).background(AcesColors.Purple),
                                contentAlignment = Alignment.Center
                            ) { Text("+", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Light) }
                        }
                    }
                    Spacer(Modifier.height(12.dp))
                    Row(
                        Modifier.fillMaxWidth().padding(horizontal = 2.dp),
                        horizontalArrangement = Arrangement.spacedBy(22.dp),
                        verticalAlignment = Alignment.CenterVertically
                    ) {
                        Row(Modifier.clickable { postMediaPicker.launch("image/*") }, verticalAlignment = Alignment.CenterVertically) {
                            ComposerAction("▧", "Photo", AcesColors.PurpleSoft)
                        }
                        ComposerAction("▥", "Poll", Color(0xFFA5B4FC))
                        ComposerAction("</>", "Code", Color(0xFF6EE7B7))
                        Spacer(Modifier.weight(1f))
                        Text("PUBLIC", color = AcesColors.TextMuted, fontSize = 8.sp,
                            fontWeight = FontWeight.Bold, letterSpacing = 1.2.sp)
                    }
                }
            }
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(11.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("The timeline", color = AcesColors.TextPrimary, fontSize = 16.sp,
                        fontWeight = FontWeight.ExtraBold, modifier = Modifier.weight(1f))
                    Text("${visiblePosts.size} ${if (visiblePosts.size == 1) "post" else "posts"}",
                        color = AcesColors.TextMuted, fontSize = 10.sp)
                }
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    listOf("For you", "Following").forEach { filter ->
                        val selected = selectedFeedFilter == filter
                        Surface(
                            color = if (selected) Color(0x269333EA) else Color(0xFF18181B),
                            shape = RoundedCornerShape(30.dp),
                            modifier = Modifier
                                .border(
                                    1.dp,
                                    if (selected) Color(0x889333EA) else AcesColors.Border,
                                    RoundedCornerShape(30.dp)
                                )
                                .clickable { selectedFeedFilter = filter }
                        ) {
                            Text(
                                if (selected) "✦  $filter".uppercase() else filter,
                                color = if (selected) AcesColors.PurpleSoft else AcesColors.TextMuted,
                                fontSize = 9.sp,
                                fontWeight = FontWeight.ExtraBold,
                                letterSpacing = .7.sp,
                                modifier = Modifier.padding(horizontal = 13.dp, vertical = 9.dp)
                            )
                        }
                    }
                    Spacer(Modifier.weight(1f))
                    Text(
                        if (selectedFeedFilter == "Following") "People you follow" else "Your community",
                        color = AcesColors.TextMuted,
                        fontSize = 9.sp
                    )
                }
            }
        }

        if (isLoading) {
            item {
                Box(Modifier.fillMaxWidth().padding(vertical = 34.dp), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = Accent, strokeWidth = 2.dp)
                }
            }
        } else if (visiblePosts.isEmpty()) {
            item {
                Surface(
                    color = Panel,
                    shape = CardShape,
                    modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, CardShape)
                ) {
                    Column(
                        Modifier.fillMaxWidth().padding(horizontal = 22.dp, vertical = 30.dp),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Box(
                            Modifier.size(48.dp).clip(RoundedCornerShape(17.dp))
                                .background(Color(0x269333EA)),
                            contentAlignment = Alignment.Center
                        ) { Text("✦", color = AcesColors.PurpleSoft, fontSize = 22.sp) }
                        Spacer(Modifier.height(12.dp))
                        Text(
                            if (selectedFeedFilter == "Following") "Your following feed is quiet" else "Nothing in this feed yet",
                            color = AcesColors.TextPrimary,
                            fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Spacer(Modifier.height(6.dp))
                        Text(
                            if (selectedFeedFilter == "Following") "Follow creators to see their posts here." else "Be the first to start a conversation.",
                            color = Muted,
                            fontSize = 11.sp
                        )
                        Spacer(Modifier.height(16.dp))
                        Button(
                            onClick = { showComposer = true },
                            colors = ButtonDefaults.buttonColors(containerColor = AcesColors.Purple),
                            shape = RoundedCornerShape(14.dp)
                        ) { Text("+  Create a post", fontWeight = FontWeight.Bold, fontSize = 12.sp) }
                    }
                }
            }
        } else {
            items(visiblePosts, key = { it.id }) { post ->
                AcesPostCard(post, repository, mediaRepository) { scope.launch { refresh() } }
            }
        }

        error?.let { message ->
            item {
                Surface(color = Color(0xFF2A151B), shape = RoundedCornerShape(14.dp)) {
                    Text(message, color = Color(0xFFFDA4AF), fontSize = 12.sp,
                        modifier = Modifier.padding(12.dp))
                }
            }
        }
    }
}

@Composable
private fun StoriesPreview(
    stories: List<StoryRecord>,
    profiles: List<AccountProfile>,
    onAddStory: () -> Unit,
    onOpenStory: (StoryRecord) -> Unit
) {
    Surface(
        color = Color(0x8C18181B),
        shape = CardShape,
        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border.copy(alpha = .7f), CardShape)
    ) {
        Column(Modifier.padding(horizontal = 13.dp, vertical = 12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("✦", color = AcesColors.PurpleSoft, fontSize = 13.sp)
                Text("  Stories", color = AcesColors.TextPrimary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                Spacer(Modifier.weight(1f))
                Text("Highlights · 24h", color = AcesColors.TextMuted, fontSize = 9.sp)
            }
            Spacer(Modifier.height(12.dp))
            Row(
                Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()),
                horizontalArrangement = Arrangement.spacedBy(15.dp)
            ) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.width(66.dp).clickable(onClick = onAddStory)
                ) {
                    Box(
                        Modifier.size(62.dp).border(1.dp, AcesColors.PurpleBright.copy(alpha = .8f), CircleShape)
                            .padding(4.dp).border(1.dp, AcesColors.Border, CircleShape)
                            .padding(4.dp).clip(CircleShape).background(Color(0xFF34204A)),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("+", color = AcesColors.PurpleSoft, fontSize = 24.sp, fontWeight = FontWeight.Light)
                    }
                    Spacer(Modifier.height(6.dp))
                    Text("Your story", color = AcesColors.TextSecondary, fontSize = 9.sp)
                }
                stories.forEach { story ->
                    val author = profiles.firstOrNull { it.id == story.authorId }
                    val name = author?.username?.let { "@$it" }
                        ?: author?.displayName?.takeIf { it.isNotBlank() }
                        ?: "Aces member"
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier.width(66.dp).clickable { onOpenStory(story) }
                    ) {
                        Box(
                            Modifier.size(62.dp).background(
                                Brush.linearGradient(listOf(AcesColors.PurpleBright, AcesColors.Pink, AcesColors.Indigo)),
                                CircleShape
                            ).padding(3.dp).background(Ink, CircleShape).padding(3.dp)
                                .clip(CircleShape).background(Color(0xFF30233E)),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(name.take(1).uppercase(), color = AcesColors.PurpleSoft,
                                fontWeight = FontWeight.Bold, fontSize = 18.sp)
                        }
                        Spacer(Modifier.height(6.dp))
                        Text(name, color = AcesColors.TextSecondary, fontSize = 9.sp, maxLines = 1)
                    }
                }
            }
            if (stories.isEmpty()) {
                Spacer(Modifier.height(7.dp))
                Text("Be the first to share a 24-hour highlight.", color = AcesColors.TextMuted, fontSize = 10.sp)
            }
        }
    }
}

@Composable
private fun ComposerAction(symbol: String, label: String, tint: Color) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text(symbol, color = tint, fontSize = 13.sp, fontWeight = FontWeight.Bold)
        Spacer(Modifier.width(5.dp))
        Text(label, color = AcesColors.TextSecondary, fontSize = 10.sp, fontWeight = FontWeight.SemiBold)
    }
}

@Composable
private fun FeedFilterChip(label: String, selected: Boolean = false) {
    Surface(
        color = if (selected) Color(0x269333EA) else Color(0xFF18181B),
        shape = RoundedCornerShape(30.dp),
        modifier = Modifier.border(
            1.dp,
            if (selected) Color(0x669333EA) else AcesColors.Border,
            RoundedCornerShape(30.dp)
        )
    ) {
        Text(
            label,
            color = if (selected) AcesColors.PurpleSoft else AcesColors.TextSecondary,
            fontSize = 10.sp,
            fontWeight = FontWeight.Bold,
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)
        )
    }
}

@Composable
private fun AcesPostCard(
    post: FeedPost,
    repository: FeedRepository,
    mediaRepository: MediaStorageRepository,
    onRefresh: () -> Unit
) {
    val scope = rememberCoroutineScope()
    var mediaUrl by remember(post.id) { mutableStateOf<String?>(null) }
    LaunchedEffect(post.mediaObjectPath) {
        val objectPath = post.mediaObjectPath ?: return@LaunchedEffect
        runCatching { mediaRepository.createTemporaryReadUrl("aces-post-media", objectPath) }
            .onSuccess { mediaUrl = it }
    }
    var actionError by remember { mutableStateOf<String?>(null) }
    var showCommentDialog by remember { mutableStateOf(false) }
    var commentDraft by remember { mutableStateOf("") }
    Surface(
        color = Color(0xE618181B),
        shape = CardShape,
        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border.copy(alpha = .9f), CardShape)
    ) {
        Column(Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    Modifier.size(42.dp).clip(CircleShape)
                        .background(Brush.linearGradient(listOf(AcesColors.Purple, AcesColors.Indigo))),
                    contentAlignment = Alignment.Center
                ) {
                    Text(post.authorName.take(1).uppercase(), color = Color.White,
                        fontWeight = FontWeight.Bold, fontSize = 15.sp)
                }
                Column(Modifier.weight(1f).padding(start = 10.dp)) {
                    Text(post.authorName, color = AcesColors.TextPrimary,
                        fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    Text(post.username?.let { "@${it}" } ?: "Aces member",
                        color = AcesColors.TextMuted, fontSize = 10.sp)
                }
                Text("•••", color = AcesColors.TextMuted, fontSize = 16.sp)
            }
            Spacer(Modifier.height(14.dp))
            if (post.body.isNotBlank()) {
                Text(post.body, color = Color(0xFFE4E4E7), fontSize = 13.sp, lineHeight = 21.sp)
                Spacer(Modifier.height(10.dp))
            }
            mediaUrl?.let { url ->
                AsyncImage(
                    model = url,
                    contentDescription = "Post image by ${post.authorName}",
                    modifier = Modifier.fillMaxWidth().heightIn(max = 360.dp)
                        .clip(RoundedCornerShape(16.dp)),
                    contentScale = ContentScale.Crop
                )
                Spacer(Modifier.height(12.dp))
            }
            post.poll?.let { poll ->
                val totalVotes = poll.options.sumOf { it.votes }
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("POLL · $totalVotes votes", color = AcesColors.PurpleSoft, fontSize = 9.sp, fontWeight = FontWeight.ExtraBold)
                    poll.options.forEach { option ->
                        val selected = poll.myVoteOptionId == option.id
                        val fraction = if (totalVotes == 0) 0f else option.votes.toFloat() / totalVotes
                        Surface(
                            color = if (selected) Color(0x332E1A55) else Color(0xFF18181B),
                            shape = RoundedCornerShape(12.dp),
                            modifier = Modifier.fillMaxWidth()
                                .border(1.dp, if (selected) AcesColors.PurpleSoft else AcesColors.Border, RoundedCornerShape(12.dp))
                                .clickable {
                                    scope.launch {
                                        runCatching { repository.votePoll(poll.id, option.id) }
                                            .onSuccess { onRefresh() }
                                            .onFailure { actionError = it.message ?: "Your vote could not be saved." }
                                    }
                                }
                        ) {
                            Column(Modifier.padding(12.dp)) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Text(option.label, color = AcesColors.TextPrimary, fontSize = 12.sp, modifier = Modifier.weight(1f))
                                    Text(if (poll.myVoteOptionId != null) "${(fraction * 100).toInt()}%" else "Vote",
                                        color = AcesColors.PurpleSoft, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                }
                                if (poll.myVoteOptionId != null) {
                                    Spacer(Modifier.height(6.dp))
                                    Box(Modifier.fillMaxWidth().height(4.dp).clip(RoundedCornerShape(8.dp)).background(AcesColors.Border)) {
                                        Box(Modifier.fillMaxWidth(fraction).height(4.dp).clip(RoundedCornerShape(8.dp)).background(AcesColors.PurpleSoft))
                                    }
                                }
                            }
                        }
                    }
                }
                Spacer(Modifier.height(12.dp))
            }
            Box(Modifier.fillMaxWidth().height(1.dp).background(AcesColors.Border))
            Spacer(Modifier.height(11.dp))
            Row(
                Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Row(Modifier.clickable {
                    scope.launch {
                        runCatching { repository.toggleLike(post.id) }
                            .onSuccess { onRefresh() }
                            .onFailure { actionError = it.message ?: "Could not update like." }
                    }
                }, verticalAlignment = Alignment.CenterVertically) {
                    PostAction(if (post.isLiked) "♥" else "♡", "${post.likesCount} Like", if (post.isLiked) AcesColors.Pink else AcesColors.TextMuted)
                }
                Row(Modifier.clickable { showCommentDialog = true }, verticalAlignment = Alignment.CenterVertically) {
                    PostAction("○", "${post.commentsCount} Comment")
                }
                Row(Modifier.clickable { actionError = "Post link sharing will be enabled with the deep-link feature." },
                    verticalAlignment = Alignment.CenterVertically) {
                    PostAction("↗", "Share")
                }
                Text(
                    if (post.isBookmarked) "▰" else "▱",
                    color = if (post.isBookmarked) AcesColors.PurpleSoft else AcesColors.TextMuted,
                    fontSize = 18.sp,
                    modifier = Modifier.clickable {
                        scope.launch {
                            runCatching { repository.toggleBookmark(post.id) }
                                .onSuccess { onRefresh() }
                                .onFailure { actionError = it.message ?: "Could not save post." }
                        }
                    }
                )
            }
            actionError?.let { Text(it, color = Color(0xFFFDA4AF), fontSize = 10.sp, modifier = Modifier.padding(top = 8.dp)) }
        }
    }
    if (showCommentDialog) {
        AlertDialog(
            onDismissRequest = { showCommentDialog = false },
            containerColor = AcesColors.SurfaceRaised,
            title = { Text("Add a comment", color = AcesColors.TextPrimary, fontWeight = FontWeight.Bold) },
            text = {
                OutlinedTextField(
                    value = commentDraft,
                    onValueChange = { if (it.length <= 5000) commentDraft = it },
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = { Text("Write a thoughtful reply…") },
                    minLines = 2,
                    maxLines = 5
                )
            },
            confirmButton = {
                TextButton(
                    enabled = commentDraft.isNotBlank(),
                    onClick = {
                        scope.launch {
                            runCatching { repository.addComment(post.id, commentDraft) }
                                .onSuccess {
                                    commentDraft = ""
                                    showCommentDialog = false
                                    onRefresh()
                                }
                                .onFailure { actionError = it.message ?: "Could not add comment." }
                        }
                    }
                ) { Text("Comment", color = AcesColors.PurpleSoft) }
            },
            dismissButton = {
                TextButton(onClick = { showCommentDialog = false }) {
                    Text("Cancel", color = AcesColors.TextMuted)
                }
            }
        )
    }
}

@Composable
private fun PostAction(symbol: String, label: String, tint: Color = AcesColors.TextMuted) {
    Row(verticalAlignment = Alignment.CenterVertically) {
        Text(symbol, color = tint, fontSize = 16.sp)
        Spacer(Modifier.width(6.dp))
        Text(label, color = tint, fontSize = 10.sp, fontWeight = FontWeight.Medium)
    }
}


@Composable
private fun StoryViewer(
    stories: List<StoryRecord>,
    profiles: List<AccountProfile>,
    startIndex: Int,
    communityRepository: CommunityRepository,
    mediaRepository: MediaStorageRepository,
    onDismiss: () -> Unit
) {
    var currentIndex by remember(stories, startIndex) { mutableStateOf(startIndex.coerceAtLeast(0)) }
    var imageUrl by remember { mutableStateOf<String?>(null) }
    var loading by remember { mutableStateOf(true) }
    var paused by remember { mutableStateOf(false) }
    var elapsed by remember(currentIndex) { mutableStateOf(0L) }
    var loadError by remember { mutableStateOf<String?>(null) }

    val currentStory = stories.getOrNull(currentIndex)
    val author = currentStory?.let { story -> profiles.firstOrNull { it.id == story.authorId } }
    val authorName = author?.username?.let { "@$it" }
        ?: author?.displayName?.takeIf { it.isNotBlank() }
        ?: "Aces member"

    fun moveNext() {
        if (currentIndex < stories.lastIndex) currentIndex += 1 else onDismiss()
    }
    fun movePrevious() {
        if (currentIndex > 0) currentIndex -= 1
    }

    BackHandler(onBack = onDismiss)

    LaunchedEffect(currentStory?.id) {
        if (currentStory == null) {
            onDismiss()
            return@LaunchedEffect
        }
        imageUrl = null
        loadError = null
        loading = true
        elapsed = 0L
        paused = false
        val story = currentStory ?: return@LaunchedEffect
        runCatching {
            communityRepository.recordStoryView(story.id)
            mediaRepository.createTemporaryReadUrl("aces-story-media", story.objectPath)
        }.onSuccess { url ->
            imageUrl = url
            loading = false
        }.onFailure {
            loading = false
            loadError = "This story couldn't be loaded. Check your connection and try again."
        }
    }

    LaunchedEffect(currentStory?.id, paused, imageUrl) {
        if (currentStory == null || paused || imageUrl == null) return@LaunchedEffect
        while (elapsed < 6_000L) {
            delay(50)
            elapsed = (elapsed + 50L).coerceAtMost(6_000L)
        }
        moveNext()
    }

    if (currentStory != null) {
        Dialog(
            onDismissRequest = onDismiss,
            properties = DialogProperties(usePlatformDefaultWidth = false, decorFitsSystemWindows = false)
        ) {
            androidx.compose.material3.Surface(
                modifier = Modifier.fillMaxSize(),
                color = Color.Black
            ) {
                Box(
                    modifier = Modifier.fillMaxSize()
                        .pointerInput(currentIndex, paused, imageUrl) {
                            detectTapGestures { point ->
                                when {
                                    point.x < size.width * 0.32f -> movePrevious()
                                    point.x > size.width * 0.68f -> moveNext()
                                    else -> paused = !paused
                                }
                            }
                        }
                ) {
                    if (imageUrl != null) {
                        AsyncImage(
                            model = imageUrl,
                            contentDescription = "Story by $authorName",
                            modifier = Modifier.fillMaxSize(),
                            contentScale = ContentScale.Fit
                        )
                    } else if (loading) {
                        CircularProgressIndicator(
                            color = AcesColors.PurpleSoft,
                            modifier = Modifier.align(Alignment.Center)
                        )
                    } else {
                        Text(
                            loadError ?: "Story unavailable",
                            color = Color.White,
                            modifier = Modifier.align(Alignment.Center).padding(28.dp)
                        )
                    }

                    Column(
                        modifier = Modifier.fillMaxWidth()
                            .align(Alignment.TopCenter)
                            .background(Brush.verticalGradient(listOf(Color(0xCC000000), Color.Transparent)))
                            .padding(horizontal = 14.dp, vertical = 16.dp)
                    ) {
                        Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                            stories.forEachIndexed { index, _ ->
                                val progress = when {
                                    index < currentIndex -> 1f
                                    index > currentIndex -> 0f
                                    else -> (elapsed / 6_000f).coerceIn(0f, 1f)
                                }
                                Box(
                                    modifier = Modifier.weight(1f).height(3.dp)
                                        .clip(RoundedCornerShape(8.dp))
                                        .background(Color(0x66FFFFFF))
                                ) {
                                    Box(
                                        modifier = Modifier.fillMaxWidth(progress).height(3.dp)
                                            .background(Color.White)
                                    )
                                }
                            }
                        }
                        Spacer(Modifier.height(15.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                modifier = Modifier.size(38.dp).clip(CircleShape)
                                    .background(Brush.linearGradient(listOf(AcesColors.Purple, AcesColors.Indigo))),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(authorName.take(1).uppercase(), color = Color.White, fontWeight = FontWeight.Bold)
                            }
                            Column(Modifier.weight(1f).padding(start = 10.dp)) {
                                Text(authorName, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                Text(currentStory.createdAt.take(10), color = Color(0xFFDDDDDD), fontSize = 9.sp)
                            }
                            TextButton(onClick = onDismiss) {
                                Text("Close  ×", color = Color.White, fontWeight = FontWeight.Bold)
                            }
                        }
                    }

                    if (currentStory.caption.isNotBlank()) {
                        Text(
                            currentStory.caption,
                            color = Color.White,
                            fontSize = 14.sp,
                            lineHeight = 20.sp,
                            modifier = Modifier.align(Alignment.BottomCenter)
                                .fillMaxWidth()
                                .background(Brush.verticalGradient(listOf(Color.Transparent, Color(0xCC000000))))
                                .padding(horizontal = 24.dp, vertical = 34.dp)
                        )
                    }

                    if (paused && imageUrl != null) {
                        Text(
                            "Ⅱ  PAUSED",
                            color = Color.White,
                            fontSize = 11.sp,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.align(Alignment.Center)
                                .clip(RoundedCornerShape(20.dp))
                                .background(Color(0x88000000))
                                .padding(horizontal = 16.dp, vertical = 10.dp)
                        )
                    }
                }
            }
        }
    }
}
