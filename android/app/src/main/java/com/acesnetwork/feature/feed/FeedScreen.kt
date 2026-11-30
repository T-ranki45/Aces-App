package com.acesnetwork.feature.feed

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
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.AlertDialog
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
import com.acesnetwork.data.repository.FeedPost
import com.acesnetwork.data.repository.FeedRepository
import kotlinx.coroutines.launch

private val Ink = AcesColors.Background
private val Panel = AcesColors.Surface
private val Muted = AcesColors.TextSecondary
private val Accent = AcesColors.PurpleBright

@Composable
fun FeedScreen(repository: FeedRepository) {
    var posts by remember { mutableStateOf<List<FeedPost>>(emptyList()) }
    var isLoading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf<String?>(null) }
    var showComposer by remember { mutableStateOf(false) }
    var draft by remember { mutableStateOf("") }
    var isPublishing by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()

    suspend fun refresh() {
        isLoading = true
        error = null
        try {
            posts = repository.loadFeed()
        } catch (exception: Exception) {
            error = exception.message?.take(160) ?: "Unable to load your feed."
        } finally {
            isLoading = false
        }
    }

    LaunchedEffect(repository) { refresh() }

    if (showComposer) {
        AlertDialog(
            onDismissRequest = { if (!isPublishing) showComposer = false },
            containerColor = AcesColors.SurfaceRaised,
            title = { Text("Create a post", color = AcesColors.TextPrimary, fontWeight = FontWeight.Bold) },
            text = {
                OutlinedTextField(
                    value = draft,
                    onValueChange = { draft = it },
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = { Text("What's on your mind?", color = AcesColors.TextMuted) },
                    minLines = 3,
                    maxLines = 6
                )
            },
            confirmButton = {
                TextButton(
                    enabled = draft.isNotBlank() && !isPublishing,
                    onClick = {
                        scope.launch {
                            isPublishing = true
                            try {
                                repository.createPost(draft)
                                draft = ""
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
                TextButton(onClick = { showComposer = false }, enabled = !isPublishing) {
                    Text("Cancel", color = Muted)
                }
            }
        )
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(Ink),
        contentPadding = androidx.compose.foundation.layout.PaddingValues(
            start = 16.dp, end = 16.dp, top = 18.dp, bottom = 28.dp
        ),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("✦", color = AcesColors.PurpleSoft, fontSize = 13.sp)
                        Text("  ACES COMMUNITY", color = AcesColors.PurpleSoft, fontSize = 10.sp,
                            fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
                    }
                    Spacer(Modifier.height(5.dp))
                    Text("Your daily pulse", color = AcesColors.TextPrimary, fontSize = 27.sp,
                        fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.7).sp)
                    Spacer(Modifier.height(4.dp))
                    Text("Stories and conversations from your people.", color = Muted, fontSize = 12.sp)
                }
                Surface(color = Color(0xFF14251F), shape = RoundedCornerShape(30.dp),
                    modifier = Modifier.padding(start = 8.dp)) {
                    Row(modifier = Modifier.padding(horizontal = 10.dp, vertical = 7.dp),
                        verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(6.dp).clip(CircleShape).background(AcesColors.Emerald))
                        Text("  Live", color = Color(0xFF9AE6C2), fontSize = 10.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        item {
            Surface(color = Color(0xFF15121D), shape = RoundedCornerShape(24.dp),
                modifier = Modifier.fillMaxWidth().border(1.dp, Color(0x2EA855F7), RoundedCornerShape(24.dp))) {
                Column(Modifier.padding(16.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Column(Modifier.weight(1f)) {
                            Text("Create something", color = AcesColors.TextPrimary, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                            Spacer(Modifier.height(4.dp))
                            Text("Your next post belongs in the conversation.", color = Muted, fontSize = 11.sp)
                        }
                        Box(Modifier.size(38.dp).clip(RoundedCornerShape(14.dp))
                            .background(Brush.linearGradient(listOf(AcesColors.Purple, AcesColors.Indigo))),
                            contentAlignment = Alignment.Center) {
                            Text("+", color = Color.White, fontSize = 24.sp, fontWeight = FontWeight.Light)
                        }
                    }
                    Spacer(Modifier.height(14.dp))
                    Surface(color = Color(0xFF09090B), shape = RoundedCornerShape(15.dp),
                        modifier = Modifier.fillMaxWidth().clickable { showComposer = true }
                            .border(1.dp, AcesColors.Border, RoundedCornerShape(15.dp))) {
                        Row(Modifier.padding(horizontal = 13.dp, vertical = 13.dp), verticalAlignment = Alignment.CenterVertically) {
                            Box(Modifier.size(34.dp).clip(CircleShape).background(Color(0xFF38205A)),
                                contentAlignment = Alignment.Center) {
                                Text("A", color = AcesColors.PurpleSoft, fontWeight = FontWeight.Bold)
                            }
                            Text("  What's on your mind?", color = AcesColors.TextMuted, fontSize = 12.sp, modifier = Modifier.weight(1f))
                            Text("＋", color = AcesColors.PurpleSoft, fontSize = 20.sp)
                        }
                    }
                    Spacer(Modifier.height(12.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(18.dp)) {
                        Text("▧  Photo", color = AcesColors.PurpleSoft, fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                        Text("▥  Poll", color = Color(0xFFA5B4FC), fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                        Text("</>  Code", color = Color(0xFF6EE7B7), fontSize = 11.sp, fontWeight = FontWeight.SemiBold)
                    }
                }
            }
        }

        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Latest posts", color = AcesColors.TextPrimary, fontSize = 14.sp,
                        fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                    Text("\${posts.size} \${if (posts.size == 1) "post" else "posts"}",
                        color = AcesColors.TextMuted, fontSize = 10.sp)
                }
                Surface(color = Color(0xFF18151F), shape = RoundedCornerShape(30.dp)) {
                    Text("  For you     ·     Following     ·     Media & code     ·     VIP creators  ",
                        modifier = Modifier.padding(vertical = 10.dp),
                        color = AcesColors.PurpleSoft, fontSize = 10.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }

        if (isLoading) {
            item {
                Box(Modifier.fillMaxWidth().padding(vertical = 28.dp), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = Accent, strokeWidth = 2.dp)
                }
            }
        } else if (posts.isEmpty()) {
            item {
                Surface(color = Panel, shape = RoundedCornerShape(24.dp),
                    modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(24.dp))) {
                    Column(Modifier.fillMaxWidth().padding(horizontal = 22.dp, vertical = 28.dp),
                        horizontalAlignment = Alignment.CenterHorizontally) {
                        Text("✦", color = AcesColors.PurpleSoft, fontSize = 24.sp)
                        Spacer(Modifier.height(10.dp))
                        Text("Nothing in your feed yet", color = AcesColors.TextPrimary, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                        Spacer(Modifier.height(6.dp))
                        Text("Start the conversation with a thought or an update.", color = Muted, fontSize = 11.sp)
                        Spacer(Modifier.height(16.dp))
                        Button(onClick = { showComposer = true },
                            colors = ButtonDefaults.buttonColors(containerColor = AcesColors.Purple),
                            shape = RoundedCornerShape(14.dp)) {
                            Text("＋  Create a post", fontWeight = FontWeight.Bold, fontSize = 12.sp)
                        }
                    }
                }
            }
        } else {
            items(posts, key = { it.id }) { post -> AcesPostCard(post) }
        }

        error?.let { message ->
            item {
                Surface(color = Color(0xFF2A151B), shape = RoundedCornerShape(14.dp)) {
                    Text(message, color = Color(0xFFFDA4AF), fontSize = 12.sp, modifier = Modifier.padding(12.dp))
                }
            }
        }
    }
}

@Composable
private fun AcesPostCard(post: FeedPost) {
    Surface(color = Panel, shape = RoundedCornerShape(22.dp),
        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(22.dp))) {
        Column(Modifier.padding(16.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(42.dp).clip(CircleShape)
                    .background(Brush.linearGradient(listOf(AcesColors.Purple, AcesColors.Indigo))),
                    contentAlignment = Alignment.Center) {
                    Text(post.authorName.take(1).uppercase(), color = Color.White, fontWeight = FontWeight.Bold, fontSize = 15.sp)
                }
                Column(Modifier.weight(1f).padding(start = 10.dp)) {
                    Text(post.authorName, color = AcesColors.TextPrimary, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    Text(post.username?.let { "@$it" } ?: "Aces member", color = AcesColors.TextMuted, fontSize = 10.sp)
                }
                Text("•••", color = AcesColors.TextMuted, fontSize = 16.sp)
            }
            Spacer(Modifier.height(14.dp))
            Text(post.body, color = Color(0xFFE4E4E7), fontSize = 13.sp, lineHeight = 20.sp)
            Spacer(Modifier.height(14.dp))
            Box(Modifier.fillMaxWidth().height(1.dp).background(AcesColors.Border))
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(24.dp)) {
                Text("♡  Like", color = AcesColors.TextMuted, fontSize = 11.sp)
                Text("○  Comment", color = AcesColors.TextMuted, fontSize = 11.sp)
                Text("↗  Share", color = AcesColors.TextMuted, fontSize = 11.sp)
            }
        }
    }
}
