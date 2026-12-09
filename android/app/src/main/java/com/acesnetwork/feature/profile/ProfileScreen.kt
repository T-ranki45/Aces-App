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
    var themeColor by remember { mutableStateOf("purple") }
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
    var showPrivateLibrary by remember { mutableStateOf(false) }
    var showCommunityManager by remember { mutableStateOf(false) }
    var isEditingProfile by remember { mutableStateOf(false) }
    var showSettings by remember { mutableStateOf(false) }
    var activityView by remember { mutableStateOf("Feed") }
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

    Column(
        modifier = Modifier.fillMaxSize().background(AcesColors.Background)
            .verticalScroll(rememberScrollState()).padding(horizontal = 16.dp, vertical = 12.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("YOUR SPACE", color = ProfileAccent, fontSize = 10.sp,
                    fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
                Text("Profile", color = AcesColors.TextPrimary, fontSize = 27.sp,
                    fontWeight = FontWeight.ExtraBold, letterSpacing = (-.6).sp)
            }
            TextButton(onClick = { showSettings = true }) {
                Text("⚙  Settings", color = AcesColors.PurpleSoft, fontSize = 12.sp,
                    fontWeight = FontWeight.SemiBold)
            }
        }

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
                        Modifier.fillMaxWidth().height(156.dp).background(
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
                        Text("ACES NETWORK", color = Color.White.copy(alpha = .8f),
                            fontSize = 9.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp,
                            modifier = Modifier.align(Alignment.TopStart).padding(16.dp))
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
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(
                                color = AcesColors.BackgroundElevated, shape = CircleShape,
                                modifier = Modifier.size(82.dp).border(3.dp, ProfilePanel, CircleShape)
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
                            Spacer(Modifier.weight(1f))
                            Surface(
                                color = AcesColors.Purple.copy(alpha = .16f),
                                shape = RoundedCornerShape(30.dp),
                                modifier = Modifier.border(1.dp, AcesColors.Purple.copy(alpha = .5f), RoundedCornerShape(30.dp))
                            ) {
                                Text("✦  ${preference.ifBlank { "Aces member" }}",
                                    color = AcesColors.PurpleSoft, fontSize = 10.sp,
                                    fontWeight = FontWeight.Bold,
                                    modifier = Modifier.padding(horizontal = 11.dp, vertical = 8.dp))
                            }
                        }
                        TextButton(onClick = { avatarPicker.launch("image/*") }, enabled = !isUploadingMedia) {
                            Text(if (isUploadingMedia) "Uploading photo…" else "Change photo",
                                color = ProfileAccent, fontSize = 10.sp)
                        }
                        Text(displayName.ifBlank { "Aces member" }, color = AcesColors.TextPrimary,
                            fontWeight = FontWeight.ExtraBold, fontSize = 21.sp)
                        Text(username.takeIf { it.isNotBlank() }?.let { "@$it" } ?: "Choose a username",
                            color = ProfileMuted, fontSize = 12.sp)
                        if (title.isNotBlank()) {
                            Text(title, color = AcesColors.PurpleSoft, fontSize = 11.sp,
                                fontWeight = FontWeight.SemiBold, modifier = Modifier.padding(top = 5.dp))
                        }
                        if (bio.isNotBlank()) {
                            Text(bio, color = AcesColors.TextPrimary, fontSize = 13.sp,
                                lineHeight = 19.sp, modifier = Modifier.padding(top = 9.dp))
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
                            Column(Modifier.weight(1f), horizontalAlignment = Alignment.CenterHorizontally) {
                                Text(profilePosts.size.toString(), color = AcesColors.TextPrimary,
                                    fontSize = 18.sp, fontWeight = FontWeight.ExtraBold)
                                Text("Posts", color = ProfileMuted, fontSize = 10.sp)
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
                                    notice = "Profile sharing will be available when public profile links are enabled."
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
            } else {
            Surface(color = ProfilePanel, shape = ProfileShape,
                modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, ProfileShape)) {
                Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("PROFILE SNAPSHOT", color = AcesColors.PurpleSoft, fontSize = 9.sp,
                        fontWeight = FontWeight.Bold, letterSpacing = 1.6.sp)
                    Text("Your details, your identity.", color = AcesColors.TextPrimary,
                        fontSize = 15.sp, fontWeight = FontWeight.Bold)
                    Text("Use Edit profile to update your bio, links, title and personal details.",
                        color = ProfileMuted, fontSize = 11.sp, lineHeight = 16.sp)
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
    Surface(color = ProfilePanel, shape = ProfileShape,
        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, ProfileShape)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(11.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                    Text("YOUR COMMUNITY", color = AcesColors.PurpleSoft, fontSize = 9.sp,
                        fontWeight = FontWeight.Bold, letterSpacing = 1.7.sp)
                    Text(preference.ifBlank { "Choose your world" }, color = AcesColors.TextPrimary,
                        fontSize = 16.sp, fontWeight = FontWeight.Bold)
                    Text("Your Aces world shapes your feed and community.", color = ProfileMuted, fontSize = 10.sp)
                }
                TextButton(onClick = { showCommunityManager = !showCommunityManager }) {
                    Text(if (showCommunityManager) "Done" else "Manage", color = AcesColors.PurpleSoft,
                        fontWeight = FontWeight.Bold, fontSize = 11.sp)
                }
            }
            if (showCommunityManager) {
            communityOptions.forEach { (name, icon, subtitle) ->
                val selected = preference == name
                val locked = remainingDays > 0 && !selected
                Surface(
                    color = if (selected) AcesColors.Purple.copy(alpha = .16f) else AcesColors.BackgroundElevated,
                    shape = RoundedCornerShape(15.dp),
                    modifier = Modifier.fillMaxWidth()
                        .border(if (selected) 1.5.dp else 1.dp,
                            if (selected) AcesColors.PurpleBright else AcesColors.Border, RoundedCornerShape(15.dp))
                        .clickable(enabled = !locked) { preference = name }
                ) {
                    Row(Modifier.padding(13.dp), verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(11.dp)) {
                        Text(icon, fontSize = 23.sp)
                        Column(Modifier.weight(1f)) {
                            Text(name, color = AcesColors.TextPrimary, fontSize = 13.sp, fontWeight = FontWeight.Bold)
                            Text(subtitle, color = ProfileMuted, fontSize = 10.sp)
                        }
                        Text(when { selected -> "SELECTED"; locked -> "LOCKED"; else -> "CHOOSE" },
                            color = if (selected) AcesColors.PurpleSoft else ProfileMuted,
                            fontSize = 8.sp, fontWeight = FontWeight.Bold, letterSpacing = .7.sp)
                    }
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text("Show my community on profile", color = AcesColors.TextPrimary, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    Text("Let people see which Aces world you belong to.", color = ProfileMuted, fontSize = 10.sp)
                }
                androidx.compose.material3.Switch(checked = preferenceEnabled, onCheckedChange = { preferenceEnabled = it })
            }
            if (remainingDays > 0) {
                Text("Community changes are locked for $remainingDays more day(s). You can still update your other profile details.",
                    color = AcesColors.PurpleSoft, fontSize = 10.sp)
            } else {
                Text("A 30-day membership period starts when you change communities.", color = ProfileMuted, fontSize = 10.sp)
            }
            }
        }
    }

    Surface(color = ProfilePanel, shape = ProfileShape,
        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, ProfileShape)) {
        Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text("YOUR ACTIVITY", color = AcesColors.PurpleSoft, fontSize = 9.sp,
                        fontWeight = FontWeight.Bold, letterSpacing = 1.7.sp)
                    Text("Your profile content", color = AcesColors.TextPrimary, fontSize = 17.sp, fontWeight = FontWeight.Bold)
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                listOf("Posts", "Private library").forEach { tab ->
                    val selected = if (tab == "Posts") !showPrivateLibrary else showPrivateLibrary
                    Surface(color = if (selected) AcesColors.Purple.copy(alpha = .22f) else AcesColors.BackgroundElevated,
                        shape = RoundedCornerShape(30.dp), modifier = Modifier.weight(1f).border(1.dp,
                            if (selected) AcesColors.PurpleBright else AcesColors.Border, RoundedCornerShape(30.dp))
                            .clickable { showPrivateLibrary = tab == "Private library" }) {
                        Text(tab, color = if (selected) AcesColors.PurpleSoft else ProfileMuted, fontSize = 11.sp,
                            fontWeight = FontWeight.Bold, modifier = Modifier.padding(vertical = 10.dp),
                            textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                    }
                }
            }
            if (showPrivateLibrary) {
                Text("Only you can see your saved and liked posts.", color = ProfileMuted, fontSize = 10.sp)
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(7.dp)) {
                    listOf("Saved", "Liked").forEach { tab ->
                        val selected = activityTab == tab
                        Surface(color = if (selected) AcesColors.Purple.copy(alpha = .18f) else AcesColors.BackgroundElevated,
                            shape = RoundedCornerShape(12.dp), modifier = Modifier.weight(1f).border(1.dp,
                                if (selected) AcesColors.PurpleBright else AcesColors.Border, RoundedCornerShape(12.dp))
                                .clickable { activityTab = tab }) {
                            Text(tab, color = if (selected) AcesColors.PurpleSoft else ProfileMuted, fontSize = 10.sp,
                                fontWeight = FontWeight.Bold, modifier = Modifier.padding(vertical = 9.dp),
                                textAlign = androidx.compose.ui.text.style.TextAlign.Center)
                        }
                    }
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.End) {
                listOf("Feed", "Grid").forEach { mode ->
                    TextButton(onClick = { activityView = mode }) {
                        Text(if (activityView == mode) "● $mode" else mode,
                            color = if (activityView == mode) ProfileAccent else ProfileMuted,
                            fontSize = 10.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
            val visiblePosts = when {
                !showPrivateLibrary -> profilePosts
                activityTab == "Liked" -> likedPosts
                else -> savedPosts
            }
            when {
                isLoadingPosts -> Box(Modifier.fillMaxWidth().padding(18.dp), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = ProfileAccent)
                }
                visiblePosts.isEmpty() -> Text(
                    when (activityTab) {
                        "Saved" -> "Posts you bookmark will appear here."
                        "Liked" -> "Posts you like will appear here."
                        else -> "Your published posts will appear here."
                    },
                    color = ProfileMuted, fontSize = 12.sp, modifier = Modifier.padding(vertical = 8.dp)
                )
                else -> if (activityView == "Grid") {
                    visiblePosts.chunked(2).forEach { pair ->
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                            pair.forEach { post ->
                                Surface(color = AcesColors.BackgroundElevated, shape = RoundedCornerShape(15.dp),
                                    modifier = Modifier.weight(1f).border(1.dp, AcesColors.Border, RoundedCornerShape(15.dp))) {
                                    Column(Modifier.padding(10.dp), verticalArrangement = Arrangement.spacedBy(7.dp)) {
                                        postMediaUrls[post.id]?.let { mediaUrl ->
                                            AsyncImage(model = mediaUrl, contentDescription = "Post media",
                                                modifier = Modifier.fillMaxWidth().height(118.dp).clip(RoundedCornerShape(10.dp)),
                                                contentScale = ContentScale.Crop)
                                        }
                                        Text(post.body, color = AcesColors.TextPrimary, fontSize = 11.sp,
                                            maxLines = 4, lineHeight = 15.sp)
                                        Text("♥ ${post.likesCount}  ·  ${post.createdAt.take(10)}",
                                            color = ProfileMuted, fontSize = 9.sp)
                                    }
                                }
                            }
                            if (pair.size == 1) Spacer(Modifier.weight(1f))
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
