package com.acesnetwork.feature.feed

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.acesnetwork.data.repository.FeedPost
import com.acesnetwork.data.repository.FeedRepository
import kotlinx.coroutines.launch

private val FeedInk = Color(0xFF090B12)
private val FeedPanel = Color(0xFF141824)
private val FeedMuted = Color(0xFF9299AA)
private val FeedAccent = Color(0xFF8B7CFF)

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
            title = { Text("Create a post") },
            text = {
                OutlinedTextField(
                    value = draft,
                    onValueChange = { draft = it },
                    modifier = Modifier.fillMaxWidth(),
                    placeholder = { Text("What's happening in your world?") },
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
                ) { Text(if (isPublishing) "Publishing…" else "Publish") }
            },
            dismissButton = {
                TextButton(onClick = { showComposer = false }, enabled = !isPublishing) {
                    Text("Cancel")
                }
            }
        )
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().background(FeedInk).padding(horizontal = 20.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Spacer(Modifier.height(18.dp))
            Text("ACES NETWORK", color = FeedAccent, fontSize = 11.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
            Text("Your space. Your people.", color = Color.White, fontSize = 23.sp, fontWeight = FontWeight.Bold)
            Spacer(Modifier.height(18.dp))
            Surface(color = FeedPanel, shape = RoundedCornerShape(20.dp), modifier = Modifier.fillMaxWidth()) {
                Column(Modifier.padding(17.dp)) {
                    Text("Make something worth sharing.", color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
                    Spacer(Modifier.height(6.dp))
                    Text("Share an update with the Aces community.", color = FeedMuted, fontSize = 13.sp)
                    Spacer(Modifier.height(13.dp))
                    Button(onClick = { showComposer = true }) { Text("＋  Create a post") }
                }
            }
        }
        item {
            Text("LATEST FROM THE COMMUNITY", color = FeedMuted, fontSize = 10.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.6.sp)
        }
        if (isLoading) {
            item { CircularProgressIndicator(color = FeedAccent, modifier = Modifier.padding(24.dp)) }
        } else if (posts.isEmpty()) {
            item {
                Surface(color = FeedPanel, shape = RoundedCornerShape(18.dp)) {
                    Column(Modifier.fillMaxWidth().padding(20.dp)) {
                        Text("Your feed is quiet for now.", color = Color.White, fontWeight = FontWeight.SemiBold)
                        Spacer(Modifier.height(5.dp))
                        Text("Be the first to share something with the community.", color = FeedMuted, fontSize = 13.sp)
                    }
                }
            }
        } else {
            items(posts, key = { it.id }) { post ->
                Surface(color = FeedPanel, shape = RoundedCornerShape(20.dp)) {
                    Column(Modifier.fillMaxWidth().padding(17.dp)) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Surface(color = FeedAccent.copy(alpha = .2f), shape = CircleShape) {
                                Text(
                                    post.authorName.take(1).uppercase(),
                                    modifier = Modifier.padding(horizontal = 12.dp, vertical = 9.dp),
                                    color = Color.White,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                            Column(Modifier.padding(start = 10.dp)) {
                                Text(post.authorName, color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 13.sp)
                                Text(post.username?.let { "@$it" } ?: "Aces member", color = FeedMuted, fontSize = 11.sp)
                            }
                        }
                        Spacer(Modifier.height(14.dp))
                        Text(post.body, color = Color.White, fontSize = 14.sp, lineHeight = 21.sp)
                    }
                }
            }
        }
        error?.let { message ->
            item { Text(message, color = Color(0xFFFF9B9B), fontSize = 12.sp) }
        }
        item { Spacer(Modifier.height(20.dp)) }
    }
}
