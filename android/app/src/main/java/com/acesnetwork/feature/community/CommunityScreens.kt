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
import androidx.compose.foundation.layout.width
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

    val normalizedQuery = query.trim().removePrefix("@").lowercase()
    val visible = profiles.filter {
        normalizedQuery.isBlank() ||
            it.displayName.lowercase().contains(normalizedQuery) ||
            it.username.orEmpty().lowercase().contains(normalizedQuery)
    }

    Column(
        Modifier.fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFF120D1B), AcesColors.Background), endY = 460f))
            .padding(horizontal = 16.dp, vertical = 16.dp)
    ) {
        Surface(
            color = Color.Transparent,
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth().border(1.dp, Color(0x449333EA), RoundedCornerShape(24.dp))
        ) {
            Box(
                Modifier.background(Brush.linearGradient(listOf(Color(0xFF34204C), Color(0xFF191326), Color(0xFF111116))))
                    .padding(18.dp)
            ) {
                Column {
                    Text("DISCOVER ACES  ·  PEOPLE", color = AcesColors.PurpleSoft,
                        fontSize = 9.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.8.sp)
                    Spacer(Modifier.height(7.dp))
                    Text("Find your people.", color = AcesColors.TextPrimary,
                        fontSize = 27.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.6).sp)
                    Spacer(Modifier.height(5.dp))
                    Text("Meet creators, follow interesting voices and grow your circle.",
                        color = Color(0xFFC9C1D2), fontSize = 11.sp, lineHeight = 16.sp)
                    Spacer(Modifier.height(13.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Surface(color = Color(0x3322C58B), shape = RoundedCornerShape(30.dp)) {
                            Text("✦  COMMUNITY", color = Color(0xFF9AE6C2),
                                modifier = Modifier.padding(horizontal = 10.dp, vertical = 6.dp),
                                fontSize = 8.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
                        }
                        Spacer(Modifier.width(8.dp))
                        Text("${profiles.size} members to discover", color = Color(0xFFB8AFC2), fontSize = 9.sp)
                    }
                }
            }
        }

        Spacer(Modifier.height(14.dp))
        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            modifier = Modifier.fillMaxWidth(),
            singleLine = true,
            placeholder = { Text("Search people or @username…", color = AcesColors.TextMuted, fontSize = 12.sp) },
            shape = RoundedCornerShape(16.dp)
        )
        Spacer(Modifier.height(13.dp))
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
            Column(Modifier.weight(1f)) {
                Text(if (normalizedQuery.isBlank()) "People you can follow" else "Search results",
                    color = AcesColors.TextPrimary, fontSize = 14.sp, fontWeight = FontWeight.Bold)
                Text("${visible.size} profiles", color = HubMuted, fontSize = 10.sp)
            }
            TextButton(onClick = { scope.launch { refresh() } }, enabled = !loading) {
                Text("Refresh", color = AcesColors.PurpleSoft, fontSize = 10.sp)
            }
        }
        error?.let {
            Surface(color = Color(0x33FB7185), shape = RoundedCornerShape(12.dp)) {
                Text(it, color = Color(0xFFFFB4BE), fontSize = 11.sp,
                    modifier = Modifier.padding(11.dp))
            }
            Spacer(Modifier.height(8.dp))
        }
        if (loading) {
            Box(Modifier.fillMaxWidth().weight(1f), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = AcesColors.PurpleBright)
            }
        } else {
            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.weight(1f)
            ) {
                if (visible.isEmpty()) item {
                    EmptyHubCard(
                        if (normalizedQuery.isBlank()) "No creators yet" else "No people found",
                        if (normalizedQuery.isBlank()) "New members will appear here as they join Aces." else "Try a different name or username."
                    )
                }
                items(visible, key = { it.id }) { profile ->
                    Surface(
                        color = HubPanel,
                        shape = HubCard,
                        modifier = Modifier.fillMaxWidth()
                            .border(1.dp, AcesColors.Border, HubCard)
                    ) {
                        Row(
                            Modifier.padding(horizontal = 13.dp, vertical = 14.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                Modifier.size(48.dp)
                                    .background(
                                        Brush.linearGradient(listOf(AcesColors.Purple, AcesColors.Indigo, AcesColors.Pink)),
                                        CircleShape
                                    )
                                    .padding(2.dp)
                                    .background(AcesColors.BackgroundElevated, CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    profile.displayName.take(1).ifBlank { "A" }.uppercase(),
                                    color = AcesColors.PurpleSoft,
                                    fontWeight = FontWeight.ExtraBold,
                                    fontSize = 17.sp
                                )
                            }
                            Column(Modifier.weight(1f).padding(start = 11.dp, end = 8.dp)) {
                                Text(
                                    profile.displayName.ifBlank { "Aces member" },
                                    color = AcesColors.TextPrimary,
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 12.sp,
                                    maxLines = 1
                                )
                                Text(
                                    profile.username?.let { "@$it" } ?: "New member",
                                    color = AcesColors.PurpleSoft,
                                    fontSize = 10.sp
                                )
                                if (profile.bio.isNotBlank()) {
                                    Spacer(Modifier.height(4.dp))
                                    Text(profile.bio, color = HubMuted, fontSize = 10.sp, maxLines = 2)
                                }
                            }
                            if (following.contains(profile.id)) {
                                Surface(
                                    color = Color(0x2222C58B),
                                    shape = RoundedCornerShape(30.dp),
                                    modifier = Modifier.clickable {
                                        scope.launch {
                                            runCatching { repository.unfollowUser(profile.id) }
                                                .onSuccess { following = following - profile.id }
                                                .onFailure { error = it.message }
                                        }
                                    }
                                ) {
                                    Text("Following ✓", color = Color(0xFF9AE6C2),
                                        modifier = Modifier.padding(horizontal = 11.dp, vertical = 8.dp),
                                        fontSize = 9.sp, fontWeight = FontWeight.Bold)
                                }
                            } else {
                                Button(
                                    onClick = {
                                        scope.launch {
                                            runCatching { repository.followUser(profile.id) }
                                                .onSuccess { following = following + profile.id }
                                                .onFailure { error = it.message }
                                        }
                                    }
                                ) { Text("Follow", fontSize = 10.sp, fontWeight = FontWeight.Bold) }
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
        if (selectedServer == null) {
            Surface(
                color = Color.Transparent,
                shape = RoundedCornerShape(22.dp),
                modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Purple.copy(alpha = .32f), RoundedCornerShape(22.dp))
            ) {
                Row(
                    Modifier.background(Brush.linearGradient(listOf(Color(0xFF25143A), Color(0xFF17172A), Color(0xFF111827))))
                        .padding(horizontal = 16.dp, vertical = 14.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Column(Modifier.weight(1f)) {
                        Text("FIND YOUR SPACE", color = AcesColors.PurpleSoft, fontSize = 9.sp,
                            fontWeight = FontWeight.Bold, letterSpacing = 1.5.sp)
                        Spacer(Modifier.height(5.dp))
                        Text("Better together.", color = Color.White, fontSize = 16.sp,
                            fontWeight = FontWeight.ExtraBold)
                        Spacer(Modifier.height(3.dp))
                        Text("Join conversations built around what you love.", color = Color(0xFFD1C4E9),
                            fontSize = 10.sp)
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Text(servers.size.toString(), color = Color.White, fontSize = 21.sp,
                            fontWeight = FontWeight.ExtraBold)
                        Text("SPACES", color = Color(0xFFB9A6D8), fontSize = 8.sp,
                            fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
                        Spacer(Modifier.height(6.dp))
                        Text("${joinedIds.size} joined", color = Color(0xFFD8B4FE), fontSize = 9.sp)
                    }
                }
            }
            Spacer(Modifier.height(13.dp))
        }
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
