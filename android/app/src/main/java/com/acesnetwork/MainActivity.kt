package com.acesnetwork

import android.os.Bundle
import android.app.DownloadManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.Uri
import android.provider.Settings
import android.widget.Toast
import android.os.Build
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInHorizontally
import androidx.compose.animation.slideOutHorizontally
import androidx.compose.animation.togetherWith
import androidx.compose.animation.core.tween
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.layout.statusBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.TextButton
import androidx.compose.material3.Button
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.auth.status.SessionStatus
import com.acesnetwork.core.network.SupabaseClientProvider
import com.acesnetwork.core.ui.theme.AcesColors
import com.acesnetwork.core.ui.theme.CommunityIdentity
import kotlinx.serialization.json.jsonPrimitive
import kotlinx.serialization.json.contentOrNull
import com.acesnetwork.core.update.AppUpdate
import com.acesnetwork.core.update.AppUpdateManager
import com.acesnetwork.data.repository.SupabaseAuthRepository
import com.acesnetwork.data.repository.FeedRepository
import com.acesnetwork.feature.feed.FeedScreen
import com.acesnetwork.feature.auth.AuthScreen
import com.acesnetwork.data.repository.ProfileRepository
import com.acesnetwork.feature.profile.ProfileScreen
import com.acesnetwork.data.repository.MessagesRepository
import com.acesnetwork.feature.messages.MessagesScreen
import com.acesnetwork.data.repository.CommunityRepository
import com.acesnetwork.data.repository.MediaStorageRepository
import com.acesnetwork.feature.community.ExploreScreen
import com.acesnetwork.feature.community.ServersScreen
import androidx.compose.runtime.rememberCoroutineScope
import kotlinx.coroutines.launch
import kotlinx.coroutines.flow.collect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp

private val Ink = AcesColors.Background
private val Panel = AcesColors.Surface
private val Muted = AcesColors.TextSecondary
private val Accent = AcesColors.PurpleBright
private val SoftBlue = AcesColors.Indigo

class MainActivity : ComponentActivity() {
    private var activeDownloadId: Long = -1L
    private var pendingUpdate: AppUpdate? = null
    private val updatePreferences by lazy {
        getSharedPreferences("aces_app_updates", Context.MODE_PRIVATE)
    }
    private val updateReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            if (intent?.action != DownloadManager.ACTION_DOWNLOAD_COMPLETE) return
            val completedId = intent.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1L)
            if (completedId == activeDownloadId) installDownloadedUpdate(completedId)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val filter = IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE)
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(updateReceiver, filter, Context.RECEIVER_NOT_EXPORTED)
        else {
            @Suppress("DEPRECATION")
            registerReceiver(updateReceiver, filter)
        }
        setContent { AcesNetworkApp(onDownloadUpdate = { update -> downloadUpdate(update) }) }
    }

    private fun downloadUpdate(update: AppUpdate) {
        pendingUpdate = update
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !packageManager.canRequestPackageInstalls()) {
            startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName")))
            return
        }
        startPendingUpdateDownload()
    }

    override fun onResume() {
        super.onResume()
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O || packageManager.canRequestPackageInstalls()) {
            if (pendingUpdate != null) {
                startPendingUpdateDownload()
                return
            }
            restoreActiveDownload()
        }
    }

    private fun startPendingUpdateDownload() {
        val update = pendingUpdate ?: return
        pendingUpdate = null
        activeDownloadId = AppUpdateManager.download(this, update)
        updatePreferences.edit().putLong("download_id", activeDownloadId).apply()
        Toast.makeText(this, "Downloading Aces Network " + update.version + "…", Toast.LENGTH_LONG).show()
    }

    private fun restoreActiveDownload() {
        val savedId = updatePreferences.getLong("download_id", -1L)
        if (savedId < 0L) return
        activeDownloadId = savedId
        val manager = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
        val cursor = manager.query(DownloadManager.Query().setFilterById(savedId))
        val status = cursor.use {
            if (!it.moveToFirst()) return@use DownloadManager.STATUS_FAILED
            it.getInt(it.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS))
        }
        when (status) {
            DownloadManager.STATUS_SUCCESSFUL -> installDownloadedUpdate(savedId)
            DownloadManager.STATUS_FAILED -> {
                clearSavedDownload()
                Toast.makeText(this, "Update download failed. Please try again.", Toast.LENGTH_LONG).show()
            }
            // Pending, running and paused downloads are completed by the registered receiver.
            else -> Unit
        }
    }

    private fun clearSavedDownload() {
        activeDownloadId = -1L
        updatePreferences.edit().remove("download_id").apply()
    }

    private fun installDownloadedUpdate(downloadId: Long) {
        if (downloadId != activeDownloadId) return
        val manager = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
        val cursor = manager.query(DownloadManager.Query().setFilterById(downloadId))
        val successful = cursor.use {
            it.moveToFirst() && it.getInt(it.getColumnIndexOrThrow(DownloadManager.COLUMN_STATUS)) == DownloadManager.STATUS_SUCCESSFUL
        }
        if (!successful) {
            clearSavedDownload()
            Toast.makeText(this, "Update download failed. Please try again.", Toast.LENGTH_LONG).show()
            return
        }
        val apkUri = manager.getUriForDownloadedFile(downloadId)
        if (apkUri == null) {
            clearSavedDownload()
            Toast.makeText(this, "The update file could not be opened.", Toast.LENGTH_LONG).show()
            return
        }
        clearSavedDownload()
        val intent = Intent(Intent.ACTION_INSTALL_PACKAGE).apply {
            data = apkUri
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_GRANT_READ_URI_PERMISSION
        }
        runCatching { startActivity(intent) }.onFailure {
            Toast.makeText(this, "Android couldn't start the installer. Please try again.", Toast.LENGTH_LONG).show()
        }
    }

    override fun onDestroy() {
        runCatching { unregisterReceiver(updateReceiver) }
        super.onDestroy()
    }
}

@Composable
private fun AcesNetworkApp(onDownloadUpdate: (AppUpdate) -> Unit) {
    val supabaseClient = remember { SupabaseClientProvider.createClient() }
    var isAuthenticated by remember { mutableStateOf(false) }
    var currentUserId by remember { mutableStateOf<String?>(null) }
    var currentUserEmail by remember { mutableStateOf("") }
    var authResolved by remember { mutableStateOf(supabaseClient == null) }
    var selectedTab by remember { mutableIntStateOf(0) }
    var showNotifications by remember { mutableStateOf(false) }
    val communityRepository = remember(supabaseClient) { supabaseClient?.let { CommunityRepository(it) } }
    val scope = rememberCoroutineScope()
    var availableUpdate by remember { mutableStateOf<AppUpdate?>(null) }
    var updateStatus by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(Unit) {
        // Re-check while the app is open instead of doing a single startup lookup.
        while (true) {
            val discovered = runCatching { AppUpdateManager.findUpdate() }.getOrNull()
            if (discovered != null && (availableUpdate == null || availableUpdate?.version != discovered.version)) {
                availableUpdate = discovered
            }
            kotlinx.coroutines.delay(30 * 60 * 1000L)
        }
    }
    LaunchedEffect(supabaseClient) {
        val client = supabaseClient ?: return@LaunchedEffect
        client.auth.sessionStatus.collect { status ->
            when (status) {
                is SessionStatus.Authenticated -> {
                    val restoredSession = client.auth.currentSessionOrNull()
                    currentUserId = restoredSession?.user?.id
                    currentUserEmail = restoredSession?.user?.email.orEmpty()
                    isAuthenticated = true
                    authResolved = true
                }
                is SessionStatus.NotAuthenticated -> {
                    currentUserId = null
                    currentUserEmail = ""
                    isAuthenticated = false
                    authResolved = true
                }
                is SessionStatus.RefreshFailure -> {
                    // Keep the signed-in UI while Supabase retries a temporary refresh failure.
                    authResolved = true
                }
                SessionStatus.Initializing -> {
                    // Session storage is being restored. Do not flash the login screen.
                }
            }
        }
    }
    val session = supabaseClient?.auth?.currentSessionOrNull()
    LaunchedEffect(supabaseClient) {
        val restoredSession = supabaseClient?.auth?.currentSessionOrNull()
        if (restoredSession != null) {
            currentUserId = restoredSession.user?.id
            currentUserEmail = restoredSession.user?.email.orEmpty()
            isAuthenticated = restoredSession.user?.id != null
            authResolved = true
        }
    }
    var communityPreference by remember(currentUserId) { mutableStateOf(runCatching {
        session?.user?.userMetadata?.get("preference")?.jsonPrimitive?.contentOrNull
    }.getOrNull()) }
    LaunchedEffect(currentUserId) {
        val userId = currentUserId ?: return@LaunchedEffect
        val client = supabaseClient ?: return@LaunchedEffect
        runCatching { ProfileRepository(client).load(userId).preference }
            .onSuccess { communityPreference = it }
    }
    val communityIdentity = remember(session?.user?.id, communityPreference) {
        CommunityIdentity.fromPreference(communityPreference)
    }
    val tabs = listOf("Feed", "Servers", "Friends", "Chat", "Profile")
    MaterialTheme(colorScheme = darkColorScheme(
        background = Ink, surface = Panel, primary = communityIdentity.accent,
        secondary = communityIdentity.accentSoft, onBackground = Color.White, onSurface = Color.White
    )) {
        Surface(Modifier.fillMaxSize(), color = Ink) {
            if (showNotifications && communityRepository != null) {
                NotificationsDialog(repository = communityRepository, onDismiss = { showNotifications = false })
            }
            availableUpdate?.let { update ->
                AlertDialog(
                    onDismissRequest = { availableUpdate = null },
                    title = { Text("Aces Network update available") },
                    text = {
                        Column {
                            Text("Version ${update.version} is ready to install.")
                            if (update.releaseNotes.isNotBlank()) {
                                Spacer(Modifier.height(8.dp))
                                Text(update.releaseNotes, color = Muted, fontSize = 12.sp)
                            }
                            updateStatus?.let {
                                Spacer(Modifier.height(8.dp))
                                Text(it, color = SoftBlue, fontSize = 12.sp)
                            }
                        }
                    },
                    confirmButton = {
                        Button(onClick = {
                            updateStatus = "Allow installs from Aces Network if Android asks, then tap Download & install again."
                            onDownloadUpdate(update)
                        }) { Text("Download & install") }
                    },
                    dismissButton = { TextButton(onClick = { availableUpdate = null }) { Text("Later") } }
                )
            }
            if (supabaseClient != null && !authResolved) {
                Box(
                    Modifier.fillMaxSize().background(Ink),
                    contentAlignment = Alignment.Center
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        androidx.compose.material3.CircularProgressIndicator(color = AcesColors.PurpleBright)
                        Spacer(Modifier.height(14.dp))
                        Text("Restoring your Aces session…", color = Muted, fontSize = 12.sp)
                    }
                }
            } else if (supabaseClient != null && !isAuthenticated) {
                AuthScreen(
                    repository = remember(supabaseClient) { SupabaseAuthRepository(supabaseClient) },
                    onAuthenticated = {
                        val signedInSession = supabaseClient.auth.currentSessionOrNull()
                        currentUserId = signedInSession?.user?.id
                        currentUserEmail = signedInSession?.user?.email.orEmpty()
                        isAuthenticated = currentUserId != null
                        authResolved = true
                    }
                )
            } else Column(
                Modifier.fillMaxSize()
                    .background(Ink)
                    .windowInsetsPadding(WindowInsets.statusBars)
            ) {
                Row(
                    modifier = Modifier.fillMaxWidth()
                        .background(
                            androidx.compose.ui.graphics.Brush.horizontalGradient(
                                listOf(communityIdentity.ambient, Ink, communityIdentity.surface)
                            )
                        )
                        .padding(horizontal = 16.dp, vertical = 7.dp)
                        .heightIn(min = 52.dp, max = 58.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        Modifier.size(36.dp).clip(RoundedCornerShape(14.dp))
                            .background(androidx.compose.ui.graphics.Brush.linearGradient(listOf(communityIdentity.accent.copy(alpha = .28f), communityIdentity.accentSoft.copy(alpha = .18f)))),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("♠", color = Color(0xFFE9D5FF), fontSize = 19.sp, fontWeight = FontWeight.Bold)
                    }
                    Text("  ACES", color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.Black, letterSpacing = 2.2.sp)
                    Surface(color = Color.White.copy(alpha = 0.035f), shape = RoundedCornerShape(30.dp),
                        modifier = Modifier.padding(start = 9.dp)) {
                        Text(communityIdentity.worldName, color = communityIdentity.accentSoft, fontSize = 8.sp, fontWeight = FontWeight.Bold,
                            letterSpacing = 1.sp, modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp))
                    }
                    Spacer(Modifier.weight(1f))
                    Box(Modifier.size(36.dp).clip(CircleShape).background(Panel).clickable { selectedTab = 2 }, contentAlignment = Alignment.Center) {
                        Text("⌕", color = Muted, fontSize = 22.sp)
                    }
                    Box(Modifier.size(36.dp).clip(CircleShape).background(Panel).clickable { if (isAuthenticated) showNotifications = true }, contentAlignment = Alignment.Center) {
                        Text("🔔", fontSize = 15.sp)
                    }
                    Box(Modifier.size(36.dp).clip(CircleShape).background(communityIdentity.accent.copy(alpha = 0.2f)).clickable { selectedTab = 4 },
                        contentAlignment = Alignment.Center) {
                        Text("A", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
                Box(Modifier.weight(1f).fillMaxWidth()) {
                    AnimatedContent(
                        targetState = selectedTab,
                        transitionSpec = {
                            (fadeIn(tween(220)) + slideInHorizontally(tween(220)) { it / 18 }) togetherWith
                                (fadeOut(tween(160)) + slideOutHorizontally(tween(160)) { -it / 24 })
                        },
                        label = "aces-tab-transition"
                    ) { tab ->
                        when (tab) {
                        0 -> if (supabaseClient != null && isAuthenticated) FeedScreen(
                            repository = remember(supabaseClient) { FeedRepository(supabaseClient) },
                            communityRepository = communityRepository!!,
                            mediaRepository = remember(supabaseClient) { MediaStorageRepository(supabaseClient) },
                            community = communityIdentity
                        ) else HomeScreen()
                        1 -> if (supabaseClient != null && isAuthenticated) ServersScreen(communityRepository!!, communityPreference ?: "Gaming") else PlaceholderScreen("Servers")
                        2 -> if (supabaseClient != null && isAuthenticated) ExploreScreen(communityRepository!!) else PlaceholderScreen("Explore")
                        3 -> if (supabaseClient != null && isAuthenticated && currentUserId != null) {
                            MessagesScreen(
                                repository = remember(supabaseClient) { MessagesRepository(supabaseClient) },
                                currentUserId = currentUserId!!
                            )
                        } else PlaceholderScreen("Messages")
                        4 -> if (supabaseClient != null && isAuthenticated && session?.user?.id != null) {
                            ProfileScreen(
                                repository = remember(supabaseClient) { ProfileRepository(supabaseClient) },
                                mediaRepository = remember(supabaseClient) { MediaStorageRepository(supabaseClient) },
                                feedRepository = remember(supabaseClient) { FeedRepository(supabaseClient) },
                                userId = currentUserId!!,
                                email = currentUserEmail,
                                onCommunityChanged = { communityPreference = it },
                                onSignOut = {
                                    scope.launch {
                                        try {
                                            supabaseClient.auth.signOut()
                                            currentUserId = null
                                            currentUserEmail = ""
                                            isAuthenticated = false
                                            authResolved = true
                                            selectedTab = 0
                                        } catch (_: Exception) { }
                                    }
                                }
                            )
                        } else PlaceholderScreen("Profile")
                        else -> PlaceholderScreen(tabs[tab])
                    }
                    }
                }
                NavigationBar(containerColor = Color(0xFF0D0D12), contentColor = Color.White,
                    tonalElevation = 0.dp) {
                    tabs.forEachIndexed { index, label ->
                        NavigationBarItem(
                            selected = selectedTab == index,
                            onClick = { selectedTab = index },
                            icon = {
                                val glyphs = listOf("⌂", "⌗", "⌕", "✉", "◉")
                                Text(glyphs[index],
                                    color = if (selectedTab == index) AcesColors.PurpleSoft else Muted,
                                    fontSize = 19.sp,
                                    fontWeight = if (selectedTab == index) FontWeight.Bold else FontWeight.Normal)
                            },
                            label = { Text(label, fontSize = 10.sp, fontWeight = if (selectedTab == index) FontWeight.Bold else FontWeight.Medium) }
                        )
                    }
                }
            }
        }
    }
}

private data class PreviewPost(val initial: String, val name: String, val handle: String, val body: String, val likes: Int, val replies: Int)

private val previewPosts = listOf(
    PreviewPost("J", "Jordan A.", "@jordan · 12 min ago", "Small progress is still progress. Keep showing up for the things you care about.", 24, 6),
    PreviewPost("M", "Mira K.", "@mirak · 38 min ago", "Been exploring new ideas this week. What is everyone building?", 18, 3),
    PreviewPost("K", "Kai O.", "@kai · 1 hr ago", "A good community makes learning feel a little less difficult.", 31, 9)
)

@Composable
private fun HomeScreen() {
    LazyColumn(
        modifier = Modifier.fillMaxSize().background(
            androidx.compose.ui.graphics.Brush.verticalGradient(
                listOf(Color(0xFF100C18), Ink), endY = 520f
            )
        ),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(
            start = 16.dp, end = 16.dp, top = 18.dp, bottom = 28.dp
        ),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("✦", color = AcesColors.PurpleSoft, fontSize = 13.sp)
                        Text("  ACES COMMUNITY", color = AcesColors.PurpleSoft, fontSize = 10.sp,
                            fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
                    }
                    Spacer(Modifier.height(6.dp))
                    Text("Your daily pulse", color = Color.White, fontSize = 27.sp,
                        fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.7).sp)
                    Spacer(Modifier.height(4.dp))
                    Text("Stories and conversations from your people.", color = Muted, fontSize = 12.sp)
                }
                Surface(color = Color(0xFF14251F), shape = RoundedCornerShape(30.dp)) {
                    Row(Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                        verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(6.dp).clip(CircleShape).background(AcesColors.Emerald))
                        Text("  Live community", color = Color(0xFF9AE6C2), fontSize = 9.sp,
                            fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }
        item {
            Surface(
                color = Color(0x8C18181B), shape = RoundedCornerShape(22.dp),
                modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(22.dp))
            ) {
                Column(Modifier.padding(horizontal = 13.dp, vertical = 12.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("✦", color = AcesColors.PurpleSoft, fontSize = 13.sp)
                        Text("  Stories", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        Spacer(Modifier.weight(1f))
                        Text("Highlights · 24h", color = Muted, fontSize = 9.sp)
                    }
                    Spacer(Modifier.height(12.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(15.dp)) {
                        Column(horizontalAlignment = Alignment.CenterHorizontally) {
                            Box(
                                Modifier.size(62.dp).border(1.dp, AcesColors.PurpleBright, CircleShape)
                                    .padding(4.dp).clip(CircleShape).background(Color(0xFF34204A)),
                                contentAlignment = Alignment.Center
                            ) { Text("+", color = AcesColors.PurpleSoft, fontSize = 24.sp) }
                            Spacer(Modifier.height(6.dp))
                            Text("Your story", color = Muted, fontSize = 9.sp)
                        }
                        previewPosts.forEach { post ->
                            Column(horizontalAlignment = Alignment.CenterHorizontally) {
                                Box(
                                    Modifier.size(62.dp)
                                        .background(
                                            androidx.compose.ui.graphics.Brush.linearGradient(
                                                listOf(AcesColors.PurpleBright, AcesColors.Pink, AcesColors.Indigo)
                                            ), CircleShape
                                        ).padding(3.dp).background(Ink, CircleShape).padding(3.dp)
                                        .clip(CircleShape).background(Color(0xFF30233E)),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(post.initial, color = AcesColors.PurpleSoft,
                                        fontWeight = FontWeight.Bold, fontSize = 18.sp)
                                }
                                Spacer(Modifier.height(6.dp))
                                Text(post.name, color = Muted, fontSize = 9.sp)
                            }
                        }
                    }
                }
            }
        }
        item {
            Surface(
                color = Color(0xFF15121D), shape = RoundedCornerShape(22.dp),
                modifier = Modifier.fillMaxWidth()
                    .border(1.dp, Color(0x339333EA), RoundedCornerShape(22.dp))
            ) {
                Column(Modifier.padding(16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text("Make your voice heard", color = Color.White, fontSize = 15.sp,
                                fontWeight = FontWeight.Bold)
                            Spacer(Modifier.height(4.dp))
                            Text("Share an idea with the ACES community.", color = Muted, fontSize = 11.sp)
                        }
                        Box(
                            Modifier.size(40.dp).clip(RoundedCornerShape(14.dp))
                                .background(androidx.compose.ui.graphics.Brush.linearGradient(
                                    listOf(AcesColors.Purple, AcesColors.Indigo)
                                )),
                            contentAlignment = Alignment.Center
                        ) { Text("✦", color = Color.White, fontSize = 20.sp) }
                    }
                    Spacer(Modifier.height(15.dp))
                    Surface(color = Ink, shape = RoundedCornerShape(16.dp),
                        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(16.dp))) {
                        Row(Modifier.padding(horizontal = 12.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically) {
                            Box(Modifier.size(38.dp).clip(CircleShape)
                                .background(AcesColors.Purple.copy(alpha = .35f)),
                                contentAlignment = Alignment.Center) {
                                Text("A", color = AcesColors.PurpleSoft, fontWeight = FontWeight.Bold)
                            }
                            Text("  What's on your mind?", color = AcesColors.TextMuted,
                                fontSize = 12.sp, modifier = Modifier.weight(1f))
                            Box(Modifier.size(34.dp).clip(RoundedCornerShape(12.dp))
                                .background(AcesColors.Purple), contentAlignment = Alignment.Center) {
                                Text("+", color = Color.White, fontSize = 22.sp)
                            }
                        }
                    }
                    Spacer(Modifier.height(12.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(22.dp)) {
                        Text("▧  Photo", color = AcesColors.PurpleSoft, fontSize = 10.sp, fontWeight = FontWeight.SemiBold)
                        Text("▥  Poll", color = Color(0xFFA5B4FC), fontSize = 10.sp, fontWeight = FontWeight.SemiBold)
                        Text("</>  Code", color = Color(0xFF6EE7B7), fontSize = 10.sp, fontWeight = FontWeight.SemiBold)
                        Spacer(Modifier.weight(1f))
                        Text("PUBLIC", color = AcesColors.TextMuted, fontSize = 8.sp, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }
        item {
            Column(verticalArrangement = Arrangement.spacedBy(11.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Latest posts", color = Color.White, fontSize = 15.sp,
                        fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                    Text("${previewPosts.size} posts", color = AcesColors.TextMuted, fontSize = 10.sp)
                }
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    listOf("For you", "Following", "Media & code", "VIP creators").forEachIndexed { index, label ->
                        Surface(
                            color = if (index == 0) Color(0x269333EA) else Panel,
                            shape = RoundedCornerShape(30.dp),
                            modifier = Modifier.border(
                                1.dp, if (index == 0) Color(0x669333EA) else AcesColors.Border,
                                RoundedCornerShape(30.dp)
                            )
                        ) {
                            Text(label, color = if (index == 0) AcesColors.PurpleSoft else Muted,
                                fontSize = 9.sp, fontWeight = FontWeight.Bold,
                                modifier = Modifier.padding(horizontal = 11.dp, vertical = 9.dp))
                        }
                    }
                }
            }
        }
        items(previewPosts) { post ->
            Surface(
                color = Color(0xE618181B), shape = RoundedCornerShape(22.dp),
                modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(22.dp))
            ) {
                Column(Modifier.fillMaxWidth().padding(16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            Modifier.size(42.dp).clip(CircleShape)
                                .background(androidx.compose.ui.graphics.Brush.linearGradient(
                                    listOf(AcesColors.Purple, AcesColors.Indigo)
                                )),
                            contentAlignment = Alignment.Center
                        ) { Text(post.initial, color = Color.White, fontWeight = FontWeight.Bold) }
                        Column(Modifier.padding(start = 10.dp).weight(1f)) {
                            Text(post.name, color = AcesColors.TextPrimary, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                            Text(post.handle, color = AcesColors.TextMuted, fontSize = 10.sp)
                        }
                        Text("•••", color = Muted, fontSize = 16.sp)
                    }
                    Spacer(Modifier.height(14.dp))
                    Text(post.body, color = Color(0xFFE4E4E7), fontSize = 13.sp, lineHeight = 21.sp)
                    Spacer(Modifier.height(15.dp))
                    Box(Modifier.fillMaxWidth().height(1.dp).background(AcesColors.Border))
                    Spacer(Modifier.height(11.dp))
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("♡  ${post.likes}", color = Muted, fontSize = 10.sp)
                        Text("○  ${post.replies} replies", color = Muted, fontSize = 10.sp)
                        Text("↗  Share", color = Muted, fontSize = 10.sp)
                        Text("▱", color = Muted, fontSize = 17.sp)
                    }
                }
            }
        }
        item {
            Text(
                "Preview mode · Connect the Aces backend to use your live community.",
                color = Muted, fontSize = 10.sp, lineHeight = 15.sp,
                modifier = Modifier.padding(bottom = 12.dp)
            )
        }
    }
}

@Composable
private fun PlaceholderScreen(title: String) {
    Box(Modifier.fillMaxSize().padding(24.dp), contentAlignment = Alignment.Center) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text(title, color = Color.White, fontSize = 25.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(8.dp))
            Text("This native section is being built.", color = Muted, fontSize = 13.sp)
        }
    }
}


@Composable
private fun NotificationsDialog(
    repository: CommunityRepository,
    onDismiss: () -> Unit
) {
    var notifications by remember { mutableStateOf<List<com.acesnetwork.data.repository.NotificationRecord>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()

    suspend fun refresh() {
        loading = true
        error = null
        try {
            notifications = repository.loadNotifications()
        } catch (exception: Exception) {
            error = exception.message ?: "Could not load notifications."
        } finally {
            loading = false
        }
    }

    LaunchedEffect(repository) { refresh() }

    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = AcesColors.SurfaceRaised,
        title = {
            Column {
                Text("Notifications", color = AcesColors.TextPrimary, fontWeight = FontWeight.Bold)
                Text("Updates from your ACES community", color = AcesColors.TextSecondary, fontSize = 11.sp)
            }
        },
        text = {
            Column(Modifier.fillMaxWidth().heightIn(max = 420.dp)) {
                if (loading) {
                    Box(Modifier.fillMaxWidth().padding(28.dp), contentAlignment = Alignment.Center) {
                        androidx.compose.material3.CircularProgressIndicator(color = AcesColors.PurpleBright)
                    }
                } else if (notifications.isEmpty()) {
                    Column(Modifier.fillMaxWidth().padding(vertical = 28.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("✦", color = AcesColors.PurpleSoft, fontSize = 24.sp)
                        Spacer(Modifier.height(8.dp))
                        Text("You're all caught up", color = AcesColors.TextPrimary, fontWeight = FontWeight.SemiBold)
                        Text("New activity will appear here.", color = AcesColors.TextSecondary, fontSize = 11.sp)
                    }
                } else {
                    LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(notifications, key = { it.id }) { item ->
                            Surface(
                                color = if (item.readAt == null) Color(0xFF292038) else AcesColors.Surface,
                                shape = RoundedCornerShape(14.dp),
                                modifier = Modifier.fillMaxWidth().clickable {
                                    if (item.readAt == null) {
                                        scope.launch {
                                            runCatching { repository.markNotificationRead(item.id) }
                                                .onSuccess { refresh() }
                                                .onFailure { error = it.message }
                                        }
                                    }
                                }
                            ) {
                                Row(Modifier.padding(12.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Box(Modifier.size(34.dp).clip(CircleShape).background(AcesColors.Purple.copy(alpha = .22f)),
                                        contentAlignment = Alignment.Center) {
                                        Text("✦", color = AcesColors.PurpleSoft, fontSize = 15.sp)
                                    }
                                    Column(Modifier.weight(1f).padding(start = 10.dp)) {
                                        Text(
                                            item.notificationType.replace('_', ' ').replaceFirstChar { it.uppercase() },
                                            color = AcesColors.TextPrimary, fontWeight = FontWeight.SemiBold, fontSize = 12.sp
                                        )
                                        Text("A new update from your network", color = AcesColors.TextSecondary, fontSize = 10.sp)
                                    }
                                    if (item.readAt == null) {
                                        Box(Modifier.size(7.dp).clip(CircleShape).background(AcesColors.PurpleBright))
                                    }
                                }
                            }
                        }
                    }
                }
                error?.let { Text(it, color = Color(0xFFFDA4AF), fontSize = 10.sp, modifier = Modifier.padding(top = 8.dp)) }
            }
        },
        confirmButton = {
            TextButton(onClick = onDismiss) { Text("Close", color = AcesColors.PurpleSoft) }
        }
    )
}
