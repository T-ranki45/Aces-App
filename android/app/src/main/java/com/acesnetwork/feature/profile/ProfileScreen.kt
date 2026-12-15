package com.acesnetwork.feature.profile

import android.content.Intent
import android.net.Uri
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.ui.draw.clip
import androidx.compose.ui.layout.ContentScale
import coil.compose.AsyncImage
import com.acesnetwork.data.repository.MediaStorageRepository
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.clickable
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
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
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.acesnetwork.core.ui.theme.AcesColors
import com.acesnetwork.data.repository.ProfileRepository
import com.acesnetwork.data.repository.FeedRepository
import com.acesnetwork.data.repository.FeedPost
import kotlinx.coroutines.launch

private val ProfilePanel = AcesColors.Surface
private val ProfileMuted = AcesColors.TextSecondary
private val ProfileAccent = AcesColors.PurpleBright
private val ProfileShape = RoundedCornerShape(24.dp)

@Composable
fun ProfileScreen(
    repository: ProfileRepository,
    mediaRepository: MediaStorageRepository,
    feedRepository: FeedRepository,
    userId: String,
    email: String,
    onSignOut: () -> Unit,
    onCommunityChanged: (String) -> Unit = {}
) {
    var displayName by remember { mutableStateOf("") }
    var username by remember { mutableStateOf("") }
    var bio by remember { mutableStateOf("") }
    var title by remember { mutableStateOf("") }
    var website by remember { mutableStateOf("") }
    var location by remember { mutableStateOf("") }
    var pronouns by remember { mutableStateOf("") }
    var statusMessage by remember { mutableStateOf("") }
    var themeColor by remember { mutableStateOf("cyan") }
    var github by remember { mutableStateOf("") }
    var twitter by remember { mutableStateOf("") }
    var discord by remember { mutableStateOf("") }
    var preference by remember { mutableStateOf("Gaming") }
    var preferenceEnabled by remember { mutableStateOf(true) }
    var preferenceJoinedAt by remember { mutableStateOf<String?>(null) }
    var isLoading by remember { mutableStateOf(true) }
    var isSaving by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var notice by remember { mutableStateOf<String?>(null) }
    var followerCount by remember { mutableStateOf(0) }
    var followingCount by remember { mutableStateOf(0) }
    var followDialogTitle by remember { mutableStateOf<String?>(null) }
    var followDialogProfiles by remember { mutableStateOf<List<com.acesnetwork.data.repository.AccountProfile>>(emptyList()) }
    var isLoadingFollowProfiles by remember { mutableStateOf(false) }
    var profilePosts by remember { mutableStateOf<List<FeedPost>>(emptyList()) }
    var savedPosts by remember { mutableStateOf<List<FeedPost>>(emptyList()) }
    var likedPosts by remember { mutableStateOf<List<FeedPost>>(emptyList()) }
    var activityTab by remember { mutableStateOf("Posts") }
    var showCommunityManager by remember { mutableStateOf(false) }
    var isEditingProfile by remember { mutableStateOf(false) }
    var showSettings by remember { mutableStateOf(false) }
    var activityView by remember { mutableStateOf("Grid") }
    var isLoadingPosts by remember { mutableStateOf(true) }
    var postMediaUrls by remember { mutableStateOf<Map<String, String>>(emptyMap()) }

    var avatarUrl by remember { mutableStateOf<String?>(null) }
    var bannerUrl by remember { mutableStateOf<String?>(null) }
    var isUploadingMedia by remember { mutableStateOf(false) }
    val context = androidx.compose.ui.platform.LocalContext.current
    val scope = rememberCoroutineScope()
    fun uploadProfileImage(uri: Uri?, isAvatar: Boolean) {
        if (uri == null) return
        scope.launch {
            isUploadingMedia = true
            error = null
            try {
                val bytes = context.contentResolver.openInputStream(uri)?.use { it.readBytes() } ?: throw IllegalStateException("Could not read image.")
                require(bytes.size <= 5 * 1024 * 1024) { "Choose an image smaller than 5 MB." }
                val mime = context.contentResolver.getType(uri) ?: "image/jpeg"
                require(mime.startsWith("image/")) { "Please select an image." }
                val path = mediaRepository.uploadAvatar(if (isAvatar) "avatar.jpg" else "banner.jpg", bytes, mime)
                if (isAvatar) { repository.updateAvatar(userId, path); avatarUrl = mediaRepository.createTemporaryReadUrl("aces-avatars", path) }
                else { repository.updateBanner(userId, path); bannerUrl = mediaRepository.createTemporaryReadUrl("aces-avatars", path) }
                notice = if (isAvatar) "Profile photo updated." else "Profile cover updated."
            } catch (exception: Exception) { error = exception.message ?: "Image upload failed." }
            finally { isUploadingMedia = false }
        }
    }
    val avatarPicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uploadProfileImage(it, true) }
    val bannerPicker = rememberLauncherForActivityResult(ActivityResultContracts.GetContent()) { uploadProfileImage(it, false) }

    LaunchedEffect(repository, userId) {
        isLoading = true
        try {
            val profile = repository.load(userId)
            displayName = profile.displayName
            username = profile.username.orEmpty()
            bio = profile.bio
            title = profile.title
            website = profile.website
            location = profile.location
            pronouns = profile.pronouns
            statusMessage = profile.statusMessage
            themeColor = profile.themeColor
            github = profile.github
            twitter = profile.twitter
            discord = profile.discord
            preference = profile.preference
            preferenceEnabled = profile.preferenceEnabled
            preferenceJoinedAt = profile.preferenceJoinedAt
            val counts = repository.loadFollowCounts(userId)
            isLoadingPosts = true
            profilePosts = feedRepository.loadProfilePosts(userId)
            savedPosts = runCatching { feedRepository.loadSavedPosts() }.getOrDefault(emptyList())
            likedPosts = runCatching { feedRepository.loadLikedPosts() }.getOrDefault(emptyList())
            postMediaUrls = (profilePosts + savedPosts + likedPosts).distinctBy { it.id }.mapNotNull { post ->
                post.mediaObjectPath?.let { path ->
                    runCatching { post.id to mediaRepository.createTemporaryReadUrl("aces-post-media", path) }.getOrNull()
                }
            }.toMap()
            isLoadingPosts = false
            followerCount = counts.first
            followingCount = counts.second
            profile.avatarPath?.let { avatarUrl = mediaRepository.createTemporaryReadUrl("aces-avatars", it) }
            profile.bannerPath?.let { bannerUrl = mediaRepository.createTemporaryReadUrl("aces-avatars", it) }
        } catch (exception: Exception) {
            error = exception.message ?: "Unable to load your profile."
            isLoadingPosts = false
        } finally {
            isLoading = false
        }
    }

    val profileAccentColor = when (themeColor) {
        "purple" -> AcesColors.PurpleBright
        "emerald" -> AcesColors.Emerald
        "amber" -> Color(0xFFFBBF24)
        "rose" -> Color(0xFFFB7185)
        else -> Color(0xFF22D3EE)
    }
    val totalProfileLikes = profilePosts.sumOf { it.likesCount }

    Column(
        modifier = Modifier.fillMaxSize().background(AcesColors.Background)
            .verticalScroll(rememberScrollState()).padding(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        if (isLoading) {
            Box(Modifier.fillMaxWidth().height(280.dp), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = ProfileAccent)
            }
        } else {
            Surface(
                color = ProfilePanel, shape = RoundedCornerShape(26.dp),
                modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(26.dp))
            ) {
                Column {
                    Box(
                        Modifier.fillMaxWidth().height(116.dp).background(
                            Brush.linearGradient(listOf(
                                AcesColors.Purple.copy(alpha = .86f),
                                AcesColors.Indigo.copy(alpha = .72f),
                                AcesColors.SurfaceRaised
                            ))
                        )
                    ) {
                        bannerUrl?.let { url ->
                            AsyncImage(model = url, contentDescription = "Profile cover",
                                modifier = Modifier.fillMaxSize(), contentScale = ContentScale.Crop)
                        }
                        Box(Modifier.fillMaxSize().background(
                            Brush.verticalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = .36f)))
                        ))
                        Row(
                            modifier = Modifier.align(Alignment.TopStart).fillMaxWidth()
                                .padding(horizontal = 14.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Text("ACES NETWORK", color = Color.White.copy(alpha = .92f),
                                fontSize = 9.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = 2.sp,
                                modifier = Modifier.weight(1f))
                            Surface(
                                color = Color.Black.copy(alpha = .52f),
                                shape = CircleShape,
                                modifier = Modifier.border(1.dp, Color.White.copy(alpha = .16f), CircleShape)
                                    .clickable { showSettings = true }
                            ) {
                                Text("⚙", color = Color.White, fontSize = 14.sp,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp))
                            }
                        }
                        Surface(
                            color = Color.Black.copy(alpha = .42f), shape = RoundedCornerShape(30.dp),
                            modifier = Modifier.align(Alignment.BottomEnd).padding(10.dp)
                                .clickable(enabled = !isUploadingMedia) { bannerPicker.launch("image/*") }
                        ) {
                            Text("✎  Edit cover", color = Color.White, fontSize = 10.sp,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 8.dp))
                        }
                    }
                    Column(Modifier.fillMaxWidth().padding(horizontal = 17.dp, vertical = 14.dp)) {
                        Box(Modifier.fillMaxWidth().height(52.dp), contentAlignment = Alignment.TopCenter) {
                            Surface(
                                color = AcesColors.BackgroundElevated,
                                shape = CircleShape,
                                modifier = Modifier.offset(y = (-48).dp).size(96.dp)
                                    .border(4.dp, ProfilePanel, CircleShape)
                                    .border(2.dp, profileAccentColor.copy(alpha = .85f), CircleShape)
                            ) {
                                Box(contentAlignment = Alignment.Center) {
                                    if (avatarUrl != null) {
                                        AsyncImage(model = avatarUrl, contentDescription = "Profile photo",
                                            modifier = Modifier.fillMaxSize().clip(CircleShape),
                                            contentScale = ContentScale.Crop)
                                    } else {
                                        Text(displayName.take(1).ifBlank { "A" }.uppercase(),
                                            color = Color.White, fontSize = 30.sp, fontWeight = FontWeight.ExtraBold)
                                    }
                                }
                            }
                        }
                        TextButton(onClick = { avatarPicker.launch("image/*") },
                            enabled = !isUploadingMedia, modifier = Modifier.align(Alignment.CenterHorizontally)) {
                            Text(if (isUploadingMedia) "Uploading photo…" else "Edit photo",
                                color = profileAccentColor, fontSize = 10.sp)
                        }
                        Text(displayName.ifBlank { "Aces member" }, color = AcesColors.TextPrimary,
                            fontWeight = FontWeight.ExtraBold, fontSize = 23.sp,
                            modifier = Modifier.fillMaxWidth(),
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.Center,
                            verticalAlignment = Alignment.CenterVertically) {
                            Text(username.takeIf { it.isNotBlank() }?.let { "@$it" } ?: "Choose a username",
                                color = ProfileMuted, fontSize = 12.sp,
                            modifier = Modifier.fillMaxWidth(),
                                textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                        }
                        if (title.isNotBlank()) {
                            Text(title, color = profileAccentColor, fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold,
                                modifier = Modifier.fillMaxWidth().padding(top = 5.dp),
                                textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                        }
                        if (bio.isNotBlank()) {
                            Text(bio, color = AcesColors.TextPrimary, fontSize = 13.sp,
                                lineHeight = 19.sp, modifier = Modifier.fillMaxWidth().padding(top = 9.dp),
                                textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                        }
                        if (statusMessage.isNotBlank()) {
                            Text("“$statusMessage”", color = ProfileMuted, fontSize = 11.sp,
                                modifier = Modifier.padding(top = 5.dp))
                        }
                        if (pronouns.isNotBlank() || location.isNotBlank()) {
                            Text(listOf(pronouns, location).filter { it.isNotBlank() }.joinToString("  ·  "),
                                color = ProfileMuted, fontSize = 10.sp, modifier = Modifier.padding(top = 5.dp))
                        }
                        if (listOf(website, github, twitter, discord).any { it.isNotBlank() }) {
                            Row(Modifier.fillMaxWidth().padding(top = 10.dp),
                                horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                                listOf("Website" to website, "GitHub" to github, "X" to twitter, "Discord" to discord)
                                    .filter { it.second.isNotBlank() }.forEach { (label, _) ->
                                        Surface(color = AcesColors.BackgroundElevated,
                                            shape = RoundedCornerShape(30.dp),
                                            modifier = Modifier.border(1.dp, AcesColors.Border, RoundedCornerShape(30.dp))) {
                                            Text(label, color = AcesColors.PurpleSoft, fontSize = 9.sp,
                                                fontWeight = FontWeight.SemiBold,
                                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp))
                                        }
                                    }
                            }
                        }
                        Row(Modifier.fillMaxWidth().padding(top = 18.dp, bottom = 14.dp)) {
                            Column(Modifier.weight(1f).clickable {
                                followDialogTitle = "Following"
                                isLoadingFollowProfiles = true
                                scope.launch {
                                    followDialogProfiles = runCatching { repository.loadFollowProfiles(userId, false) }.getOrDefault(emptyList())
                                    isLoadingFollowProfiles = false
                                }
                            }, horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(followingCount.toString(), color = AcesColors.TextPrimary,
                                    fontSize = 18.sp, fontWeight = FontWeight.ExtraBold)
                                Text("Following", color = ProfileMuted, fontSize = 10.sp)
                            }
                            Column(Modifier.weight(1f).clickable {
                                followDialogTitle = "Followers"
                                isLoadingFollowProfiles = true
                                scope.launch {
                                    followDialogProfiles = runCatching { repository.loadFollowProfiles(userId, true) }.getOrDefault(emptyList())
                                    isLoadingFollowProfiles = false
                                }
                            }, horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(followerCount.toString(), color = AcesColors.TextPrimary,
                                    fontSize = 18.sp, fontWeight = FontWeight.ExtraBold)
                                Text("Followers", color = ProfileMuted, fontSize = 10.sp)
                            }
                            Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(totalProfileLikes.toString(), color = AcesColors.TextPrimary,
                                    fontSize = 18.sp, fontWeight = FontWeight.ExtraBold)
                                Text("Likes", color = ProfileMuted, fontSize = 10.sp)
                            }
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                            Button(onClick = { isEditingProfile = !isEditingProfile },
                                modifier = Modifier.weight(1f), shape = RoundedCornerShape(14.dp)) {
                                Text(if (isEditingProfile) "Close editor" else "Edit profile",
                                    fontWeight = FontWeight.Bold, fontSize = 12.sp)
                            }
                            Surface(
                                color = AcesColors.BackgroundElevated, shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.weight(1f).border(1.dp, AcesColors.Border, RoundedCornerShape(14.dp))
                            ) {
                                Box(Modifier.fillMaxWidth().clickable {
                                    val shareText = "Find ${displayName.ifBlank { "me" }} on Aces Network" +
                                        username.takeIf { it.isNotBlank() }?.let { " (@$it)" }.orEmpty() + "."
                                    val sendIntent = Intent(Intent.ACTION_SEND).apply {
                                        type = "text/plain"
                                        putExtra(Intent.EXTRA_TEXT, shareText)
                                    }
                                    context.startActivity(Intent.createChooser(sendIntent, "Share profile"))
                                }.padding(vertical = 12.dp), contentAlignment = Alignment.Center) {
                                    Text("Share profile", color = AcesColors.TextPrimary,
                                        fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                }
                            }
                        }
                    }
                }
            }

            if (isEditingProfile) {
                Surface(color = ProfilePanel, shape = ProfileShape,
                modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, ProfileShape)) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(11.dp)) {
                    Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text("PROFILE DETAILS", color = AcesColors.PurpleSoft, fontSize = 9.sp,
                            fontWeight = FontWeight.Bold, letterSpacing = 1.7.sp)
                        Text("Make it yours", color = AcesColors.TextPrimary, fontSize = 16.sp,
                            fontWeight = FontWeight.Bold)
                    }
                    OutlinedTextField(value = displayName, onValueChange = { displayName = it },
                        modifier = Modifier.fillMaxWidth(), label = { Text("Display name") }, singleLine = true)
                    OutlinedTextField(value = username, onValueChange = {
                        username = it.removePrefix("@").filterNot { character -> character.isWhitespace() }
                    }, modifier = Modifier.fillMaxWidth(), label = { Text("Username") },
                        prefix = { Text("@") }, singleLine = true)
                    OutlinedTextField(value = bio, onValueChange = { if (it.length <= 300) bio = it },
                        modifier = Modifier.fillMaxWidth(), label = { Text("About you") },
                        minLines = 3, maxLines = 5)
                    OutlinedTextField(value = title, onValueChange = { title = it.take(60) },
                        modifier = Modifier.fillMaxWidth(), label = { Text("Title / what you do") }, singleLine = true)
                    OutlinedTextField(value = statusMessage, onValueChange = { statusMessage = it.take(100) },
                        modifier = Modifier.fillMaxWidth(), label = { Text("Status message") }, singleLine = true)
                    OutlinedTextField(value = pronouns, onValueChange = { pronouns = it.take(24) },
                        modifier = Modifier.fillMaxWidth(), label = { Text("Pronouns (optional)") }, singleLine = true)
                    OutlinedTextField(value = location, onValueChange = { location = it.take(80) },
                        modifier = Modifier.fillMaxWidth(), label = { Text("Location (optional)") }, singleLine = true)
                    OutlinedTextField(value = website, onValueChange = { website = it.take(160) },
                        modifier = Modifier.fillMaxWidth(), label = { Text("Website") }, singleLine = true)
                    Text("PROFILE ACCENT", color = AcesColors.PurpleSoft, fontSize = 9.sp,
                        fontWeight = FontWeight.Bold, letterSpacing = 1.4.sp)
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                        listOf("cyan", "purple", "emerald", "amber", "rose").forEach { accent ->
                            val tint = when (accent) {
                                "cyan" -> Color(0xFF22D3EE)
                                "emerald" -> Color(0xFF34D399)
                                "amber" -> Color(0xFFFBBF24)
                                "rose" -> Color(0xFFFB7185)
                                else -> Color(0xFFA78BFA)
                            }
                            Surface(color = tint, shape = CircleShape,
                                modifier = Modifier.size(34.dp).border(if (themeColor == accent) 3.dp else 1.dp,
                                    if (themeColor == accent) Color.White else tint.copy(alpha = .45f), CircleShape)
                                    .clickable { themeColor = accent }) {
                                Box(contentAlignment = Alignment.Center) {
                                    if (themeColor == accent) Text("✓", color = Color(0xFF111118), fontWeight = FontWeight.Black)
                                }
                            }
                        }
                    }
                    Text("SOCIAL LINKS", color = AcesColors.PurpleSoft, fontSize = 9.sp,
                        fontWeight = FontWeight.Bold, letterSpacing = 1.4.sp)
                    OutlinedTextField(value = github, onValueChange = { github = it.take(120) },
                        modifier = Modifier.fillMaxWidth(), label = { Text("GitHub username or URL") }, singleLine = true)
                    OutlinedTextField(value = twitter, onValueChange = { twitter = it.take(120) },
                        modifier = Modifier.fillMaxWidth(), label = { Text("X / Twitter username or URL") }, singleLine = true)
                    OutlinedTextField(value = discord, onValueChange = { discord = it.take(80) },
                        modifier = Modifier.fillMaxWidth(), label = { Text("Discord username") }, singleLine = true)
                    Text("Your email is protected and managed through account settings.",
                        color = ProfileMuted, fontSize = 10.sp)
                    Button(onClick = {
                        scope.launch {
                            isSaving = true
                            error = null
                            notice = null
                            try {
                                repository.update(
                                    userId, displayName, username, bio, preference, preferenceEnabled,
                                    title, website, location, pronouns, statusMessage, themeColor, github, twitter, discord
                                )
                                onCommunityChanged(preference)
                                notice = "Profile changes saved."
                                isEditingProfile = false
                            } catch (exception: Exception) {
                                error = exception.message ?: "Could not save your profile."
                            } finally {
                                isSaving = false
                            }
                        }
                    }, enabled = !isSaving && !isUploadingMedia && !isLoading && displayName.isNotBlank(),
                        modifier = Modifier.fillMaxWidth()) {
                        Text(if (isSaving) "Saving changes…" else "Save profile")
                    }
                }
                }
            }
        }

    val communityOptions = listOf(
        Triple("Gaming", "🎮", "The Arena · Find your squad"),
        Triple("Developers", "💻", "The Lab · Build and create"),
        Triple("Crypto", "₿", "The Chain · Digital economy"),
        Triple("Novels & Study", "📚", "The Library · Read and learn"),
        Triple("Latest News", "📰", "The Press · Stay informed")
    )
    val joinedAtMillis = preferenceJoinedAt?.let { runCatching { java.time.Instant.parse(it).toEpochMilli() }.getOrNull() }
    val remainingDays = joinedAtMillis?.let {
        (((30L * 24 * 60 * 60 * 1000) - (System.currentTimeMillis() - it)).coerceAtLeast(0L) / (24 * 60 * 60 * 1000)).toInt()
    } ?: 0
    // Community identity is part of the profile header; keep management compact.
    Surface(color = AcesColors.Purple.copy(alpha = .10f), shape = RoundedCornerShape(18.dp),
        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Purple.copy(alpha = .32f), RoundedCornerShape(18.dp))) {
        Column(Modifier.padding(horizontal = 14.dp, vertical = 11.dp),
            verticalArrangement = Arrangement.spacedBy(9.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text(communityOptions.firstOrNull { it.first == preference }?.second ?: "✦", fontSize = 20.sp)
                Spacer(Modifier.size(10.dp))
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    Text("${preference.ifBlank { "Aces" }} Guild", color = AcesColors.TextPrimary,
                        fontSize = 13.sp, fontWeight = FontWeight.Bold)
                    Text("Your community identity", color = ProfileMuted, fontSize = 10.sp)
                }
                TextButton(onClick = { showCommunityManager = !showCommunityManager }) {
                    Text(if (showCommunityManager) "Done" else "Manage",
                        color = AcesColors.PurpleSoft, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                }
            }
            if (showCommunityManager) {
                communityOptions.forEach { (name, icon, subtitle) ->
                    val selected = preference == name
                    val locked = remainingDays > 0 && !selected
                    Surface(color = if (selected) AcesColors.Purple.copy(alpha = .16f) else AcesColors.BackgroundElevated,
                        shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth().border(1.dp,
                            if (selected) AcesColors.PurpleBright else AcesColors.Border, RoundedCornerShape(14.dp))
                            .clickable(enabled = !locked) { preference = name }) {
                        Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                            Text(icon, fontSize = 21.sp)
                            Spacer(Modifier.size(10.dp))
                            Column(Modifier.weight(1f)) {
                                Text(name, color = AcesColors.TextPrimary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                Text(subtitle, color = ProfileMuted, fontSize = 10.sp)
                            }
                            Text(if (selected) "SELECTED" else if (locked) "LOCKED" else "CHOOSE",
                                color = if (selected) AcesColors.PurpleSoft else ProfileMuted,
                                fontSize = 8.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Column(Modifier.weight(1f)) {
                        Text("Show community on profile", color = AcesColors.TextPrimary,
                            fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                        Text("Let others see your Aces world.", color = ProfileMuted, fontSize = 10.sp)
                    }
                    androidx.compose.material3.Switch(checked = preferenceEnabled,
                        onCheckedChange = { preferenceEnabled = it })
                }
                if (remainingDays > 0) Text("Community changes locked for $remainingDays more day(s).",
                    color = AcesColors.PurpleSoft, fontSize = 10.sp)
            }
        }
    }

    Surface(color = ProfilePanel, shape = ProfileShape,
        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, ProfileShape)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("PROFILE", color = AcesColors.PurpleSoft, fontSize = 9.sp,
                    fontWeight = FontWeight.Bold, letterSpacing = 1.7.sp)
                Spacer(Modifier.weight(1f))
                listOf("Feed", "Grid").forEach { mode ->
                    TextButton(onClick = { activityView = mode }) {
                        Text(if (activityView == mode) "● $mode" else mode,
                            color = if (activityView == mode) profileAccentColor else ProfileMuted,
                            fontSize = 10.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                listOf("Posts", "Saved", "Liked").forEach { tab ->
                    val selected = activityTab == tab
                    Surface(
                        color = if (selected) AcesColors.Purple.copy(alpha = .20f) else AcesColors.BackgroundElevated,
                        shape = RoundedCornerShape(12.dp),
                        modifier = Modifier.weight(1f).border(
                            1.dp, if (selected) profileAccentColor.copy(alpha = .7f) else AcesColors.Border,
                            RoundedCornerShape(12.dp)
                        ).clickable { activityTab = tab }
                    ) {
                        Text(tab, color = if (selected) AcesColors.TextPrimary else ProfileMuted,
                            fontSize = 11.sp, fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(vertical = 11.dp),
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                    }
                }
            }
            val visiblePosts = when (activityTab) {
                "Liked" -> likedPosts
                "Saved" -> savedPosts
                else -> profilePosts
            }
            when {
                isLoadingPosts -> Box(Modifier.fillMaxWidth().padding(18.dp), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = profileAccentColor)
                }
                visiblePosts.isEmpty() -> Column(
                    Modifier.fillMaxWidth().padding(vertical = 22.dp),
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.spacedBy(5.dp)
                ) {
                    Text(when (activityTab) {
                        "Saved" -> "No saved posts yet"
                        "Liked" -> "No liked posts yet"
                        else -> "No posts yet"
                    }, color = AcesColors.TextPrimary, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                    Text(when (activityTab) {
                        "Saved" -> "Posts you bookmark will appear here."
                        "Liked" -> "Posts you like will appear here."
                        else -> "Your posts will appear here once you share something."
                    }, color = ProfileMuted, fontSize = 10.sp)
                }
                else -> if (activityView == "Grid") {
                    visiblePosts.chunked(3).forEach { rowPosts ->
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            rowPosts.forEach { post ->
                                Surface(color = AcesColors.BackgroundElevated, shape = RoundedCornerShape(13.dp),
                                    modifier = Modifier.weight(1f).border(1.dp, AcesColors.Border, RoundedCornerShape(13.dp))) {
                                    Column(Modifier.padding(8.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                                        postMediaUrls[post.id]?.let { mediaUrl ->
                                            AsyncImage(model = mediaUrl, contentDescription = "Post media",
                                                modifier = Modifier.fillMaxWidth().height(92.dp).clip(RoundedCornerShape(9.dp)),
                                                contentScale = ContentScale.Crop)
                                        }
                                        Text(post.body, color = AcesColors.TextPrimary, fontSize = 10.sp,
                                            maxLines = 4, lineHeight = 14.sp)
                                        Text("♥ ${post.likesCount}", color = ProfileMuted, fontSize = 9.sp)
                                    }
                                }
                            }
                            repeat(3 - rowPosts.size) { Spacer(Modifier.weight(1f)) }
                        }
                    }
                } else visiblePosts.forEach { post ->
                    Surface(color = AcesColors.BackgroundElevated, shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(16.dp))) {
                        Column(Modifier.padding(13.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) {
                            Text(post.body, color = AcesColors.TextPrimary, fontSize = 13.sp)
                            postMediaUrls[post.id]?.let { mediaUrl ->
                                AsyncImage(model = mediaUrl, contentDescription = "Post media",
                                    modifier = Modifier.fillMaxWidth().height(190.dp).clip(RoundedCornerShape(12.dp)),
                                    contentScale = ContentScale.Crop)
                            }
                            Row(horizontalArrangement = Arrangement.spacedBy(14.dp)) {
                                Text("♥ ${post.likesCount}", color = ProfileMuted, fontSize = 10.sp)
                                Text("Comments ${post.commentsCount}", color = ProfileMuted, fontSize = 10.sp)
                                Spacer(Modifier.weight(1f))
                                Text(post.createdAt.take(10), color = ProfileMuted, fontSize = 9.sp)
                            }
                        }
                    }
                }
            }
        }
    }

    if (showSettings) {
        AlertDialog(
            onDismissRequest = { showSettings = false },
            title = {
                Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text("Settings", color = AcesColors.TextPrimary, fontWeight = FontWeight.ExtraBold)
                    Text("Manage your account and session.", color = ProfileMuted, fontSize = 11.sp)
                }
            },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Surface(color = AcesColors.BackgroundElevated, shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(14.dp))) {
                        Column(Modifier.padding(13.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                            Text("ACCOUNT", color = AcesColors.PurpleSoft, fontSize = 9.sp,
                                fontWeight = FontWeight.Bold, letterSpacing = 1.4.sp)
                            Text(displayName.ifBlank { "Aces member" }, color = AcesColors.TextPrimary,
                                fontSize = 13.sp, fontWeight = FontWeight.SemiBold)
                            Text(email, color = ProfileMuted, fontSize = 11.sp)
                        }
                    }
                    Surface(color = AcesColors.BackgroundElevated, shape = RoundedCornerShape(14.dp),
                        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(14.dp))) {
                        Row(Modifier.fillMaxWidth().clickable { showSettings = false; isEditingProfile = true }
                            .padding(13.dp), verticalAlignment = Alignment.CenterVertically) {
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                Text("Profile details", color = AcesColors.TextPrimary, fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold)
                                Text("Edit your name, bio and social links", color = ProfileMuted, fontSize = 10.sp)
                            }
                            Text("›", color = AcesColors.PurpleSoft, fontSize = 22.sp)
                        }
                    }
                    Text("SESSION", color = AcesColors.PurpleSoft, fontSize = 9.sp,
                        fontWeight = FontWeight.Bold, letterSpacing = 1.4.sp)
                    Text("Signing out will end your current session on this device.",
                        color = ProfileMuted, fontSize = 11.sp, lineHeight = 16.sp)
                }
            },
            confirmButton = {
                TextButton(onClick = onSignOut) {
                    Text("Sign out", color = AcesColors.Danger, fontWeight = FontWeight.Bold)
                }
            },
            dismissButton = {
                TextButton(onClick = { showSettings = false }) {
                    Text("Done", color = AcesColors.PurpleSoft)
                }
            },
            containerColor = AcesColors.Surface
        )
    }

    followDialogTitle?.let { title ->
        AlertDialog(
            onDismissRequest = { followDialogTitle = null },
            title = { Text(title, color = AcesColors.TextPrimary, fontWeight = FontWeight.Bold) },
            text = {
                when {
                    isLoadingFollowProfiles -> Box(Modifier.fillMaxWidth().padding(20.dp), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator(color = ProfileAccent)
                    }
                    followDialogProfiles.isEmpty() -> Text("No ${title.lowercase()} yet.", color = ProfileMuted)
                    else -> Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        followDialogProfiles.forEach { member ->
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                Surface(shape = CircleShape, color = AcesColors.SurfaceRaised, modifier = Modifier.size(34.dp)) {
                                    Box(contentAlignment = Alignment.Center) {
                                        Text(member.displayName.take(1).ifBlank { "A" }.uppercase(),
                                            color = AcesColors.TextPrimary, fontWeight = FontWeight.Bold)
                                    }
                                }
                                Column {
                                    Text(member.displayName.ifBlank { "Aces member" }, color = AcesColors.TextPrimary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                                    Text(member.username?.let { "@$it" } ?: "Aces member", color = ProfileMuted, fontSize = 10.sp)
                                }
                            }
                        }
                    }
                }
            },
            confirmButton = { TextButton(onClick = { followDialogTitle = null }) { Text("Close") } },
            containerColor = AcesColors.Surface
        )
    }

        error?.let { Text(it, color = Color(0xFFFF9B9B), fontSize = 11.sp) }
        notice?.let { Text(it, color = AcesColors.Emerald, fontSize = 11.sp) }


    }
}
