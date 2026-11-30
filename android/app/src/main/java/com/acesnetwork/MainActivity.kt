package com.acesnetwork

import android.os.Bundle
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
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import io.github.jan.supabase.auth.auth
import com.acesnetwork.core.network.SupabaseClientProvider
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

private val Ink = Color(0xFF090B12)
private val Panel = Color(0xFF141824)
private val Muted = Color(0xFF9299AA)
private val Accent = Color(0xFF8B7CFF)
private val SoftBlue = Color(0xFF55C7F5)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { AcesNetworkApp() }
    }
}

@Composable
private fun AcesNetworkApp() {
    val supabaseClient = remember { SupabaseClientProvider.createClient() }
    var isAuthenticated by remember { mutableStateOf(supabaseClient?.auth?.currentSessionOrNull() != null) }
    var selectedTab by remember { mutableIntStateOf(0) }
    val scope = rememberCoroutineScope()
    val session = supabaseClient?.auth?.currentSessionOrNull()
    val tabs = listOf("Home", "Servers", "Explore", "Messages", "Profile")
    MaterialTheme(colorScheme = darkColorScheme(
        background = Ink, surface = Panel, primary = Accent,
        secondary = SoftBlue, onBackground = Color.White, onSurface = Color.White
    )) {
        Surface(Modifier.fillMaxSize(), color = Ink) {
            if (supabaseClient != null && !isAuthenticated) {
                AuthScreen(
                    repository = remember(supabaseClient) { SupabaseAuthRepository(supabaseClient) },
                    onAuthenticated = { isAuthenticated = true }
                )
            } else Column(Modifier.fillMaxSize()) {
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
                NavigationBar(containerColor = Panel, contentColor = Color.White) {
                    tabs.forEachIndexed { index, label ->
                        NavigationBarItem(
                            selected = selectedTab == index,
                            onClick = { selectedTab = index },
                            icon = {
                                Box(Modifier.size(7.dp).clip(CircleShape)
                                    .background(if (selectedTab == index) Accent else Muted))
                            },
                            label = { Text(label, fontSize = 10.sp) }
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
