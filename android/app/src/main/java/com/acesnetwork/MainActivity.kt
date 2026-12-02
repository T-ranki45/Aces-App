package com.acesnetwork

import android.os.Bundle
import android.app.DownloadManager
import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.content.IntentFilter
import android.net.Uri
import android.provider.Settings
import android.os.Build
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.background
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
import com.acesnetwork.core.network.SupabaseClientProvider
import com.acesnetwork.core.ui.theme.AcesColors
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
import androidx.compose.runtime.rememberCoroutineScope
import kotlinx.coroutines.launch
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
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !packageManager.canRequestPackageInstalls()) {
            startActivity(Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:$packageName")))
            return
        }
        activeDownloadId = AppUpdateManager.download(this, update)
    }

    private fun installDownloadedUpdate(downloadId: Long) {
        val manager = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
        val apkUri = manager.getUriForDownloadedFile(downloadId) ?: return
        val intent = Intent(Intent.ACTION_VIEW).apply {
            setDataAndType(apkUri, "application/vnd.android.package-archive")
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_GRANT_READ_URI_PERMISSION
        }
        runCatching { startActivity(intent) }
    }

    override fun onDestroy() {
        runCatching { unregisterReceiver(updateReceiver) }
        super.onDestroy()
    }
}

@Composable
private fun AcesNetworkApp(onDownloadUpdate: (AppUpdate) -> Unit) {
    val supabaseClient = remember { SupabaseClientProvider.createClient() }
    var isAuthenticated by remember { mutableStateOf(supabaseClient?.auth?.currentSessionOrNull() != null) }
    var selectedTab by remember { mutableIntStateOf(0) }
    val scope = rememberCoroutineScope()
    var availableUpdate by remember { mutableStateOf<AppUpdate?>(null) }
    var updateStatus by remember { mutableStateOf<String?>(null) }
    LaunchedEffect(Unit) { availableUpdate = runCatching { AppUpdateManager.findUpdate() }.getOrNull() }
    val session = supabaseClient?.auth?.currentSessionOrNull()
    val tabs = listOf("Feed", "Servers", "Explore", "Chat", "Profile")
    MaterialTheme(colorScheme = darkColorScheme(
        background = Ink, surface = Panel, primary = Accent,
        secondary = SoftBlue, onBackground = Color.White, onSurface = Color.White
    )) {
        Surface(Modifier.fillMaxSize(), color = Ink) {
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
            if (supabaseClient != null && !isAuthenticated) {
                AuthScreen(
                    repository = remember(supabaseClient) { SupabaseAuthRepository(supabaseClient) },
                    onAuthenticated = { isAuthenticated = true }
                )
            } else Column(Modifier.fillMaxSize()) {
                Row(
                    modifier = Modifier.fillMaxWidth()
                        .background(Ink)
                        .padding(horizontal = 16.dp, vertical = 10.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        Modifier.size(36.dp).clip(RoundedCornerShape(14.dp))
                            .background(androidx.compose.ui.graphics.Brush.linearGradient(listOf(AcesColors.Purple.copy(alpha = .28f), AcesColors.Indigo.copy(alpha = .18f)))),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("♠", color = Color(0xFFE9D5FF), fontSize = 19.sp, fontWeight = FontWeight.Bold)
                    }
                    Text("  ACES", color = Color.White, fontSize = 14.sp, fontWeight = FontWeight.Black, letterSpacing = 2.2.sp)
                    Surface(color = Color.White.copy(alpha = 0.035f), shape = RoundedCornerShape(30.dp),
                        modifier = Modifier.padding(start = 9.dp)) {
                        Text("COMMUNITY", color = Muted, fontSize = 8.sp, fontWeight = FontWeight.Bold,
                            letterSpacing = 1.sp, modifier = Modifier.padding(horizontal = 8.dp, vertical = 6.dp))
                    }
                    Spacer(Modifier.weight(1f))
                    Box(Modifier.size(36.dp).clip(CircleShape).background(Panel), contentAlignment = Alignment.Center) { Text("⌕", color = Muted, fontSize = 22.sp) }
                    Box(Modifier.size(36.dp).clip(CircleShape).background(Accent.copy(alpha = 0.2f)),
                        contentAlignment = Alignment.Center) {
                        Text("A", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    }
                }
                when (selectedTab) {
                    0 -> if (supabaseClient != null && isAuthenticated) FeedScreen(remember(supabaseClient) { FeedRepository(supabaseClient) }) else HomeScreen()
                    3 -> if (supabaseClient != null && isAuthenticated && session?.user?.id != null) {
                        MessagesScreen(
                            repository = remember(supabaseClient) { MessagesRepository(supabaseClient) },
                            currentUserId = session.user!!.id
                        )
                    } else PlaceholderScreen("Messages")
                    4 -> if (supabaseClient != null && isAuthenticated && session?.user?.id != null) {
                        ProfileScreen(
                            repository = remember(supabaseClient) { ProfileRepository(supabaseClient) },
                            userId = session.user!!.id,
                            email = session.user?.email.orEmpty(),
                            onSignOut = {
                                scope.launch {
                                    try {
                                        supabaseClient.auth.signOut()
                                        isAuthenticated = false
                                        selectedTab = 0
                                    } catch (_: Exception) { }
                                }
                            }
                        )
                    } else PlaceholderScreen("Profile")
                    else -> PlaceholderScreen(tabs[selectedTab])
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
        modifier = Modifier.fillMaxSize().padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        item {
            Spacer(Modifier.height(18.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) {
                    Text("ACES NETWORK", color = Accent, fontSize = 11.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
                    Text("Your space. Your people.", color = Color.White, fontSize = 23.sp, fontWeight = FontWeight.Bold)
                }
                Box(Modifier.size(42.dp).clip(RoundedCornerShape(15.dp)).background(Accent), contentAlignment = Alignment.Center) {
                    Text("A", fontSize = 22.sp, fontWeight = FontWeight.Black, color = Color.White)
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                listOf("Your feed", "Following", "Trending").forEachIndexed { index, label ->
                    Box(Modifier.clip(RoundedCornerShape(30.dp))
                        .background(if (index == 0) Accent.copy(alpha = .2f) else Panel)
                        .padding(horizontal = 15.dp, vertical = 9.dp)) {
                        Text(label, color = if (index == 0) Color.White else Muted, fontSize = 12.sp)
                    }
                }
            }
        }
        item {
            Surface(color = Panel, shape = RoundedCornerShape(22.dp)) {
                Column(Modifier.padding(17.dp)) {
                    Text("Make something worth sharing.", fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
                    Spacer(Modifier.height(6.dp))
                    Text("Your ideas, updates and creations belong here.", color = Muted, fontSize = 13.sp)
                    Spacer(Modifier.height(14.dp))
                    Surface(color = Accent, shape = RoundedCornerShape(12.dp)) {
                        Text("＋  Create a post", Modifier.padding(horizontal = 15.dp, vertical = 10.dp), fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                    }
                }
            }
        }
        item { Text("COMMUNITY HIGHLIGHTS", color = Muted, fontSize = 10.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.8.sp) }
        items(previewPosts) { post ->
            Surface(color = Panel, shape = RoundedCornerShape(20.dp)) {
                Column(Modifier.fillMaxWidth().padding(17.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(36.dp).clip(CircleShape).background(Accent.copy(alpha = .2f)), contentAlignment = Alignment.Center) {
                            Text(post.initial, color = Color.White, fontWeight = FontWeight.Bold)
                        }
                        Column(Modifier.padding(start = 10.dp).weight(1f)) {
                            Text(post.name, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                            Text(post.handle, color = Muted, fontSize = 11.sp)
                        }
                        Text("•••", color = Muted)
                    }
                    Spacer(Modifier.height(14.dp))
                    Text(post.body, fontSize = 14.sp, lineHeight = 21.sp)
                    Spacer(Modifier.height(16.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(22.dp)) {
                        Text("♡  " + post.likes, color = Muted, fontSize = 12.sp)
                        Text("○  " + post.replies + " replies", color = Muted, fontSize = 12.sp)
                        Text("↗  Share", color = Muted, fontSize = 12.sp)
                    }
                }
            }
        }
        item {
            Text("Local preview only. Real accounts and community data will be connected after backend setup.",
                color = Muted, fontSize = 11.sp, lineHeight = 16.sp, modifier = Modifier.padding(bottom = 18.dp))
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
