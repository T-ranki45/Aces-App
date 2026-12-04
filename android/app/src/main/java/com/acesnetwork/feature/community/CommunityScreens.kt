package com.acesnetwork.feature.community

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
import com.acesnetwork.data.repository.AccountProfile
import com.acesnetwork.data.repository.CommunityRepository
import com.acesnetwork.data.repository.CommunityServerRecord
import kotlinx.coroutines.launch

private val HubPanel = Color(0xE618181B)
private val HubMuted = AcesColors.TextSecondary
private val HubCard = RoundedCornerShape(20.dp)

@Composable
fun ExploreScreen(repository: CommunityRepository) {
    var profiles by remember { mutableStateOf<List<AccountProfile>>(emptyList()) }
    var following by remember { mutableStateOf<Set<String>>(emptySet()) }
    var query by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()

    suspend fun refresh() {
        loading = true
        error = null
        try {
            profiles = repository.loadExploreProfiles()
            following = repository.loadFollowingIds()
        } catch (e: Exception) {
            error = e.message ?: "Could not load Explore."
        } finally {
            loading = false
        }
    }
    LaunchedEffect(repository) { refresh() }

    Column(Modifier.fillMaxSize().background(AcesColors.Background).padding(horizontal = 16.dp, vertical = 16.dp)) {
        Text("DISCOVER ACES", color = AcesColors.PurpleSoft, fontSize = 10.sp,
            fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
        Spacer(Modifier.height(5.dp))
        Text("Explore", color = AcesColors.TextPrimary, fontSize = 27.sp, fontWeight = FontWeight.ExtraBold)
        Spacer(Modifier.height(4.dp))
        Text("Find creators and people across your community.", color = HubMuted, fontSize = 12.sp)
        Spacer(Modifier.height(16.dp))
        Surface(
            color = Color.Transparent,
            shape = RoundedCornerShape(22.dp),
            modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Purple.copy(alpha = .35f), RoundedCornerShape(22.dp))
        ) {
            Row(
                Modifier.background(Brush.linearGradient(listOf(Color(0xFF25143A), Color(0xFF17172A), Color(0xFF111827))))
                    .padding(horizontal = 16.dp, vertical = 15.dp),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column(Modifier.weight(1f)) {
                    Text("THE ACES NETWORK", color = AcesColors.PurpleSoft, fontSize = 9.sp,
                        fontWeight = FontWeight.Bold, letterSpacing = 1.6.sp)
                    Spacer(Modifier.height(5.dp))
                    Text("Your next connection starts here.", color = Color.White,
                        fontSize = 15.sp, fontWeight = FontWeight.Bold)
                    Spacer(Modifier.height(4.dp))
                    Text("Meet creators, follow ideas and grow together.", color = Color(0xFFC4B5FD),
                        fontSize = 10.sp)
                }
                Column(horizontalAlignment = Alignment.End) {
                    Text(profiles.size.toString(), color = Color.White, fontSize = 22.sp,
                        fontWeight = FontWeight.ExtraBold)
                    Text("MEMBERS", color = Color(0xFFB9A6D8), fontSize = 8.sp,
                        fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
                    Spacer(Modifier.height(7.dp))
                    Text("${following.size} following", color = Color(0xFFD8B4FE), fontSize = 9.sp)
                }
            }
        }
        Spacer(Modifier.height(14.dp))
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            modifier = Modifier.fillMaxWidth(), singleLine = true,
            placeholder = { Text("Search names and usernames…") },
            shape = RoundedCornerShape(16.dp)
        )
        Spacer(Modifier.height(15.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Text("PEOPLE TO DISCOVER", color = AcesColors.TextPrimary, fontSize = 10.sp,
                fontWeight = FontWeight.Bold, letterSpacing = 1.3.sp, modifier = Modifier.weight(1f))
            Text("${profiles.size} members", color = AcesColors.TextMuted, fontSize = 9.sp)
        }
        Spacer(Modifier.height(9.dp))
        error?.let { Text(it, color = Color(0xFFFDA4AF), fontSize = 11.sp) }
        if (loading) {
            Box(Modifier.fillMaxWidth().weight(1f), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = AcesColors.PurpleBright)
            }
        } else {
            val visible = profiles.filter {
                val q = query.trim().removePrefix("@").lowercase()
                q.isBlank() || it.displayName.lowercase().contains(q) || it.username.orEmpty().lowercase().contains(q)
            }
            LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.weight(1f)) {
                if (visible.isEmpty()) item {
                    EmptyHubCard("No creators found", "Try another name or username.")
                }
                items(visible, key = { it.id }) { profile ->
                    Surface(color = HubPanel, shape = HubCard,
                        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, HubCard)) {
                        Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                            Box(Modifier.size(44.dp).background(
                                Brush.linearGradient(listOf(AcesColors.Purple, AcesColors.Indigo)), CircleShape
                            ), contentAlignment = Alignment.Center) {
                                Text(profile.displayName.take(1).ifBlank { "A" }.uppercase(),
                                    color = Color.White, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                            }
                            Column(Modifier.weight(1f).padding(start = 11.dp)) {
                                Text(profile.displayName.ifBlank { "Aces member" }, color = AcesColors.TextPrimary,
                                    fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                Text(profile.username?.let { "@$it" } ?: "New member",
                                    color = HubMuted, fontSize = 10.sp)
                                if (profile.bio.isNotBlank()) {
                                    Spacer(Modifier.height(3.dp))
                                    Text(profile.bio, color = HubMuted, fontSize = 10.sp, maxLines = 2)
                                }
                            }
                            if (following.contains(profile.id)) {
                                TextButton(onClick = {
                                    scope.launch {
                                        runCatching { repository.unfollowUser(profile.id) }
                                            .onSuccess { following = following - profile.id }
                                            .onFailure { error = it.message }
                                    }
                                }) { Text("Following", color = AcesColors.PurpleSoft, fontSize = 10.sp) }
                            } else {
                                Button(onClick = {
                                    scope.launch {
                                        runCatching { repository.followUser(profile.id) }
                                            .onSuccess { following = following + profile.id }
                                            .onFailure { error = it.message }
                                    }
                                }) { Text("Follow", fontSize = 10.sp) }
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ServersScreen(repository: CommunityRepository) {
    var servers by remember { mutableStateOf<List<CommunityServerRecord>>(emptyList()) }
    var joinedIds by remember { mutableStateOf<Set<String>>(emptySet()) }
    var selectedServer by remember { mutableStateOf<CommunityServerRecord?>(null) }
    var channels by remember { mutableStateOf<List<com.acesnetwork.data.repository.CommunityChannelRecord>>(emptyList()) }
    var selectedChannel by remember { mutableStateOf<com.acesnetwork.data.repository.CommunityChannelRecord?>(null) }
    var messages by remember { mutableStateOf<List<com.acesnetwork.data.repository.ChannelMessageRecord>>(emptyList()) }
    var draft by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(true) }
    var error by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()

    suspend fun refresh() {
        loading = true
        error = null
        try {
            servers = repository.loadDiscoverableServers()
            joinedIds = repository.loadMyServerMemberships().map { it.serverId }.toSet()
        } catch (e: Exception) {
            error = e.message ?: "Could not load servers."
        } finally {
            loading = false
        }
    }
    LaunchedEffect(repository) { refresh() }

    Column(Modifier.fillMaxSize().background(AcesColors.Background).padding(horizontal = 16.dp, vertical = 16.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("YOUR COMMUNITIES", color = AcesColors.PurpleSoft, fontSize = 10.sp,
                    fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
                Spacer(Modifier.height(5.dp))
                Text(selectedServer?.name ?: "Servers", color = AcesColors.TextPrimary,
                    fontSize = 27.sp, fontWeight = FontWeight.ExtraBold)
                Text(if (selectedChannel == null) "Find your people and shared interests." else "#${selectedChannel?.name}",
                    color = HubMuted, fontSize = 11.sp)
            }
            if (selectedServer != null) TextButton(onClick = {
                selectedServer = null; selectedChannel = null; channels = emptyList(); messages = emptyList()
            }) { Text("All servers", color = AcesColors.PurpleSoft, fontSize = 10.sp) }
        }
        Spacer(Modifier.height(16.dp))
        error?.let { Text(it, color = Color(0xFFFDA4AF), fontSize = 11.sp) }

        when {
            loading -> Box(Modifier.fillMaxWidth().weight(1f), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = AcesColors.PurpleBright)
            }
            selectedServer == null -> {
                if (servers.isEmpty()) EmptyHubCard("No servers available", "New community spaces will appear here.")
                LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.weight(1f)) {
                    items(servers, key = { it.id }) { server ->
                        val joined = joinedIds.contains(server.id)
                        Surface(color = HubPanel, shape = HubCard,
                            modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, HubCard)) {
                            Column(Modifier.padding(15.dp)) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Box(Modifier.size(42.dp).background(
                                        Brush.linearGradient(listOf(AcesColors.Purple, AcesColors.Indigo)),
                                        RoundedCornerShape(14.dp)
                                    ), contentAlignment = Alignment.Center) {
                                        Text("⌗", color = Color.White, fontSize = 22.sp)
                                    }
                                    Column(Modifier.weight(1f).padding(start = 11.dp)) {
                                        Text(server.name, color = AcesColors.TextPrimary, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                        Text(if (joined) "Member" else "Discoverable community",
                                            color = HubMuted, fontSize = 10.sp)
                                    }
                                    Text(if (joined) "JOINED" else "OPEN", color = if (joined) AcesColors.Emerald else AcesColors.PurpleSoft,
                                        fontSize = 8.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
                                }
                                if (server.description.isNotBlank()) {
                                    Spacer(Modifier.height(9.dp))
                                    Text(server.description, color = HubMuted, fontSize = 11.sp)
                                }
                                Spacer(Modifier.height(10.dp))
                                Button(onClick = {
                                    scope.launch {
                                        if (!joined) {
                                            runCatching { repository.joinServer(server.id) }
                                                .onSuccess { joinedIds = joinedIds + server.id }
                                                .onFailure { error = it.message }
                                        }
                                        runCatching { repository.loadChannels(server.id) }
                                            .onSuccess { channels = it; selectedServer = server }
                                            .onFailure { error = it.message }
                                    }
                                }, modifier = Modifier.fillMaxWidth()) {
                                    Text(if (joined) "Open community" else "Join community", fontSize = 11.sp)
                                }
                            }
                        }
                    }
                }
            }
            selectedChannel == null -> {
                LazyColumn(verticalArrangement = Arrangement.spacedBy(9.dp), modifier = Modifier.weight(1f)) {
                    item { Text("CHANNELS", color = HubMuted, fontSize = 9.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.5.sp) }
                    items(channels, key = { it.id }) { channel ->
                        Surface(color = HubPanel, shape = RoundedCornerShape(15.dp),
                            modifier = Modifier.fillMaxWidth().clickable {
                                scope.launch {
                                    runCatching { repository.loadChannelMessages(channel.id) }
                                        .onSuccess { messages = it; selectedChannel = channel }
                                        .onFailure { error = it.message }
                                }
                            }) {
                            Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                                Text("#", color = AcesColors.PurpleSoft, fontSize = 18.sp)
                                Text(channel.name, color = AcesColors.TextPrimary, fontWeight = FontWeight.SemiBold,
                                    modifier = Modifier.weight(1f).padding(start = 10.dp), fontSize = 12.sp)
                                Text("Open  ›", color = HubMuted, fontSize = 10.sp)
                            }
                        }
                    }
                    if (channels.isEmpty()) item { EmptyHubCard("No channels yet", "This server has not created any channels.") }
                }
            }
            else -> {
                TextButton(onClick = { selectedChannel = null; messages = emptyList() }) {
                    Text("← Back to channels", color = AcesColors.PurpleSoft)
                }
                LazyColumn(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    items(messages, key = { it.id }) { message ->
                        Surface(color = HubPanel, shape = RoundedCornerShape(14.dp)) {
                            Column(Modifier.fillMaxWidth().padding(12.dp)) {
                                Text(message.body, color = AcesColors.TextPrimary, fontSize = 12.sp)
                                Spacer(Modifier.height(4.dp))
                                Text(message.createdAt, color = HubMuted, fontSize = 9.sp)
                            }
                        }
                    }
                    if (messages.isEmpty()) item { EmptyHubCard("Start the conversation", "No messages have been posted in this channel yet.") }
                }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    OutlinedTextField(value = draft, onValueChange = { draft = it },
                        modifier = Modifier.weight(1f), placeholder = { Text("Write a message…") },
                        maxLines = 3)
                    Spacer(Modifier.size(8.dp))
                    Button(enabled = draft.isNotBlank(), onClick = {
                        val channel = selectedChannel ?: return@Button
                        val body = draft
                        scope.launch {
                            runCatching { repository.sendChannelMessage(channel.id, body) }
                                .onSuccess {
                                    draft = ""
                                    messages = repository.loadChannelMessages(channel.id)
                                }
                                .onFailure { error = it.message }
                        }
                    }) { Text("Send", fontSize = 10.sp) }
                }
            }
        }
    }
}

@Composable
private fun EmptyHubCard(title: String, subtitle: String) {
    Surface(color = HubPanel, shape = HubCard,
        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, HubCard)) {
        Column(Modifier.padding(22.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Text("✦", color = AcesColors.PurpleSoft, fontSize = 22.sp)
            Spacer(Modifier.height(8.dp))
            Text(title, color = AcesColors.TextPrimary, fontWeight = FontWeight.Bold, fontSize = 13.sp)
            Spacer(Modifier.height(5.dp))
            Text(subtitle, color = HubMuted, fontSize = 10.sp)
        }
    }
}
