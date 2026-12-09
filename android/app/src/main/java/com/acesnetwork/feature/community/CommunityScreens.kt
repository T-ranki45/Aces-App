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
import com.acesnetwork.core.ui.theme.CommunityIdentity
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
    var incomingRequests by remember { mutableStateOf<List<com.acesnetwork.data.repository.FriendRequestRecord>>(emptyList()) }
    var incomingProfiles by remember { mutableStateOf<Map<String, AccountProfile>>(emptyMap()) }
    var outgoingRequestIds by remember { mutableStateOf<Set<String>>(emptySet()) }
    var friendConnections by remember { mutableStateOf<List<com.acesnetwork.data.repository.FriendConnection>>(emptyList()) }
    var query by remember { mutableStateOf("") }
    var selectedFilter by remember { mutableStateOf("Discover") }
    var loading by remember { mutableStateOf(true) }
    var busyIds by remember { mutableStateOf<Set<String>>(emptySet()) }
    var dismissedIds by remember { mutableStateOf<Set<String>>(emptySet()) }
    var error by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()
    val context = androidx.compose.ui.platform.LocalContext.current

    suspend fun refresh() {
        loading = true
        error = null
        try {
            profiles = repository.loadExploreProfiles()
            following = repository.loadFollowingIds()
            incomingRequests = repository.loadIncomingFriendRequests()
            incomingProfiles = incomingRequests.mapNotNull { request ->
                runCatching { request.senderId to repository.loadProfile(request.senderId) }.getOrNull()
            }.toMap()
            outgoingRequestIds = repository.loadOutgoingFriendRequestIds()
            friendConnections = repository.loadFriendConnections()
        } catch (e: Exception) {
            error = e.message ?: "Could not load people right now."
        } finally {
            loading = false
        }
    }

    val normalizedQuery = query.trim().removePrefix("@").lowercase()
    val sourceProfiles = if (selectedFilter == "Friends") friendConnections.map { it.profile } else profiles
    val visible = sourceProfiles.filter { profile ->
        profile.id !in dismissedIds &&
            (selectedFilter != "Following" || profile.id in following) &&
            (normalizedQuery.isBlank() ||
                profile.displayName.lowercase().contains(normalizedQuery) ||
                profile.username.orEmpty().lowercase().contains(normalizedQuery))
    }

    Column(
        Modifier.fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFF120D1B), AcesColors.Background), endY = 520f))
            .padding(horizontal = 16.dp)
    ) {
        Spacer(Modifier.height(16.dp))
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text("YOUR CIRCLE  ·  ACES NETWORK", color = AcesColors.PurpleSoft,
                    fontSize = 9.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.7.sp)
                Spacer(Modifier.height(5.dp))
                Text("Add friends", color = AcesColors.TextPrimary,
                    fontSize = 27.sp, fontWeight = FontWeight.ExtraBold, letterSpacing = (-0.6).sp)
                Text("Find people and build your community.", color = HubMuted, fontSize = 11.sp)
            }
            Surface(
                color = Color(0xFF30213F), shape = CircleShape,
                modifier = Modifier.size(42.dp).clickable {
                    val send = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(android.content.Intent.EXTRA_TEXT, "Join me on Aces Network — let's connect!")
                    }
                    context.startActivity(android.content.Intent.createChooser(send, "Invite friends"))
                }
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Text("↗", color = AcesColors.PurpleSoft, fontSize = 21.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
        Spacer(Modifier.height(15.dp))
        OutlinedTextField(
            value = query, onValueChange = { query = it },
            modifier = Modifier.fillMaxWidth(), singleLine = true,
            placeholder = { Text("Search name or @username…", color = AcesColors.TextMuted, fontSize = 12.sp) },
            shape = RoundedCornerShape(18.dp)
        )
        Spacer(Modifier.height(12.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
            listOf("Discover", "Following", "Friends").forEach { filter ->
                val active = selectedFilter == filter
                Surface(
                    color = if (active) Color(0xFF563477) else HubPanel,
                    shape = RoundedCornerShape(30.dp),
                    modifier = Modifier.clickable { selectedFilter = filter }
                ) {
                    Text(
                        when (filter) {
                            "Following" -> "Following · ${following.size}"
                            "Friends" -> "Friends · ${friendConnections.size}"
                            else -> "Discover"
                        },
                        color = if (active) Color.White else HubMuted,
                        modifier = Modifier.padding(horizontal = 15.dp, vertical = 9.dp),
                        fontSize = 10.sp, fontWeight = FontWeight.Bold
                    )
                }
            }
            Spacer(Modifier.weight(1f))
            TextButton(onClick = { scope.launch { refresh() } }, enabled = !loading) {
                Text("Refresh", color = AcesColors.PurpleSoft, fontSize = 10.sp)
            }
        }
        Spacer(Modifier.height(9.dp))
        Surface(
            color = Color(0xFF241B30), shape = RoundedCornerShape(16.dp),
            modifier = Modifier.fillMaxWidth().border(1.dp, Color(0x555E3B7C), RoundedCornerShape(16.dp))
                .clickable {
                    val send = android.content.Intent(android.content.Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(android.content.Intent.EXTRA_TEXT, "Join me on Aces Network — let's connect!")
                    }
                    context.startActivity(android.content.Intent.createChooser(send, "Invite friends"))
                }
        ) {
            Row(Modifier.padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                Box(Modifier.size(38.dp).background(Color(0xFF563477), CircleShape), contentAlignment = Alignment.Center) {
                    Text("＋", color = Color.White, fontSize = 23.sp)
                }
                Column(Modifier.weight(1f).padding(start = 11.dp)) {
                    Text("Invite your friends", color = AcesColors.TextPrimary, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                    Text("Share Aces Network with your people", color = HubMuted, fontSize = 10.sp)
                }
                Text("Share  ›", color = AcesColors.PurpleSoft, fontSize = 10.sp, fontWeight = FontWeight.Bold)
            }
        }
        Spacer(Modifier.height(15.dp))
        if (selectedFilter == "Discover" && normalizedQuery.isBlank() && incomingRequests.isNotEmpty()) {
            Spacer(Modifier.height(13.dp))
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Added me", color = AcesColors.TextPrimary, fontSize = 15.sp,
                    fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                Text("${incomingRequests.size} pending", color = AcesColors.PurpleSoft, fontSize = 10.sp)
            }
            Spacer(Modifier.height(8.dp))
            incomingRequests.take(3).forEach { request ->
                val sender = incomingProfiles[request.senderId]
                Surface(color = HubPanel, shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(16.dp))) {
                    Row(Modifier.padding(11.dp), verticalAlignment = Alignment.CenterVertically) {
                        Box(Modifier.size(43.dp).background(Color(0xFF493354), CircleShape), contentAlignment = Alignment.Center) {
                            Text(sender?.displayName?.take(1)?.uppercase() ?: "A", color = Color.White,
                                fontWeight = FontWeight.Bold, fontSize = 16.sp)
                        }
                        Column(Modifier.weight(1f).padding(horizontal = 10.dp)) {
                            Text(sender?.displayName ?: "Aces member", color = AcesColors.TextPrimary,
                                fontSize = 12.sp, fontWeight = FontWeight.Bold, maxLines = 1)
                            Text(sender?.username?.let { "@$it" } ?: "Wants to connect with you",
                                color = HubMuted, fontSize = 10.sp, maxLines = 1)
                        }
                        Button(onClick = {
                            scope.launch {
                                busyIds = busyIds + request.id
                                runCatching { repository.respondToFriendRequest(request.id, true) }
                                    .onSuccess {
                                        incomingRequests = incomingRequests.filterNot { it.id == request.id }
                                    }
                                    .onFailure { error = it.message ?: "Could not accept request." }
                                busyIds = busyIds - request.id
                            }
                        }, enabled = request.id !in busyIds) {
                            Text(if (request.id in busyIds) "…" else "Accept", fontSize = 10.sp)
                        }
                        TextButton(onClick = {
                            scope.launch {
                                busyIds = busyIds + request.id
                                runCatching { repository.respondToFriendRequest(request.id, false) }
                                    .onSuccess { incomingRequests = incomingRequests.filterNot { it.id == request.id } }
                                    .onFailure { error = it.message ?: "Could not dismiss request." }
                                busyIds = busyIds - request.id
                            }
                        }, enabled = request.id !in busyIds) {
                            Text("×", color = HubMuted, fontSize = 17.sp)
                        }
                    }
                }
                Spacer(Modifier.height(7.dp))
            }
        }
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(when (selectedFilter) {
                    "Following" -> "People you follow"
                    "Friends" -> "Your friends"
                    else -> if (normalizedQuery.isBlank()) "People you may know" else "Search results"
                },
                    color = AcesColors.TextPrimary, fontSize = 15.sp, fontWeight = FontWeight.Bold)
                Text("${visible.size} people", color = HubMuted, fontSize = 10.sp)
            }
        }
        error?.let {
            Surface(color = Color(0x33FB7185), shape = RoundedCornerShape(12.dp)) {
                Text(it, color = Color(0xFFFFB4BE), fontSize = 11.sp, modifier = Modifier.padding(11.dp))
            }
            Spacer(Modifier.height(8.dp))
        }
        if (loading) {
            Box(Modifier.fillMaxWidth().weight(1f), contentAlignment = Alignment.Center) {
                CircularProgressIndicator(color = AcesColors.PurpleBright)
            }
        } else {
            LazyColumn(
                verticalArrangement = Arrangement.spacedBy(9.dp),
                modifier = Modifier.weight(1f),
                contentPadding = androidx.compose.foundation.layout.PaddingValues(bottom = 18.dp)
            ) {
                if (visible.isEmpty()) item {
                    EmptyHubCard(
                        if (normalizedQuery.isBlank()) "No people to show yet" else "No people found",
                        when (selectedFilter) {
                            "Following" -> "People you follow will appear here."
                            "Friends" -> "Accepted friend connections will appear here."
                            else -> "Try another name or username. New members will appear here as they join."
                        }
                    )
                }
                items(visible, key = { it.id }) { profile ->
                    Surface(color = HubPanel, shape = RoundedCornerShape(18.dp),
                        modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(18.dp))) {
                        Row(
                            Modifier.padding(horizontal = 12.dp, vertical = 12.dp),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Box(
                                Modifier.size(49.dp).background(
                                    Brush.linearGradient(listOf(AcesColors.Purple, AcesColors.Indigo, AcesColors.Pink)),
                                    CircleShape
                                ).padding(2.dp).background(AcesColors.BackgroundElevated, CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(profile.displayName.take(1).ifBlank { "A" }.uppercase(),
                                    color = AcesColors.PurpleSoft, fontWeight = FontWeight.ExtraBold, fontSize = 17.sp)
                            }
                            Column(Modifier.weight(1f).padding(start = 11.dp, end = 7.dp)) {
                                Text(profile.displayName.ifBlank { "Aces member" }, color = AcesColors.TextPrimary,
                                    fontWeight = FontWeight.Bold, fontSize = 12.sp, maxLines = 1)
                                Text(profile.username?.let { "@$it" } ?: "Aces member",
                                    color = AcesColors.PurpleSoft, fontSize = 10.sp, maxLines = 1)
                                if (profile.bio.isNotBlank()) {
                                    Spacer(Modifier.height(3.dp))
                                    Text(profile.bio, color = HubMuted, fontSize = 9.sp, maxLines = 2)
                                }
                            }
                            if (selectedFilter == "Friends") {
                                val connection = friendConnections.firstOrNull { it.profile.id == profile.id }
                                Surface(color = Color(0x223A3150), shape = RoundedCornerShape(30.dp),
                                    modifier = Modifier.clickable(enabled = connection != null && profile.id !in busyIds) {
                                        connection?.let { friend ->
                                            scope.launch {
                                                busyIds = busyIds + profile.id
                                                runCatching { repository.endFriendship(friend.requestId) }
                                                    .onSuccess {
                                                        friendConnections = friendConnections.filterNot { it.requestId == friend.requestId }
                                                    }
                                                    .onFailure { error = it.message ?: "Could not remove friend." }
                                                busyIds = busyIds - profile.id
                                            }
                                        }
                                    }) {
                                    Text(if (profile.id in busyIds) "…" else "Friends · Remove",
                                        color = AcesColors.PurpleSoft,
                                        modifier = Modifier.padding(horizontal = 10.dp, vertical = 9.dp),
                                        fontSize = 9.sp, fontWeight = FontWeight.Bold)
                                }
                            } else if (profile.id in following) {
                                Surface(color = Color(0x2222C58B), shape = RoundedCornerShape(30.dp),
                                    modifier = Modifier.clickable(enabled = profile.id !in busyIds) {
                                        scope.launch {
                                            busyIds = busyIds + profile.id
                                            runCatching { repository.unfollowUser(profile.id) }
                                                .onSuccess { following = following - profile.id }
                                                .onFailure { error = it.message ?: "Could not update connection." }
                                            busyIds = busyIds - profile.id
                                        }
                                    }) {
                                    Text(if (profile.id in busyIds) "…" else "Following ✓",
                                        color = Color(0xFF9AE6C2),
                                        modifier = Modifier.padding(horizontal = 11.dp, vertical = 9.dp),
                                        fontSize = 9.sp, fontWeight = FontWeight.Bold)
                                }
                            } else if (profile.id in outgoingRequestIds) {
                                Surface(color = Color(0x223A3150), shape = RoundedCornerShape(30.dp)) {
                                    Text("Requested", color = AcesColors.PurpleSoft,
                                        modifier = Modifier.padding(horizontal = 11.dp, vertical = 9.dp),
                                        fontSize = 9.sp, fontWeight = FontWeight.Bold)
                                }
                            } else {
                                Button(
                                    enabled = profile.id !in busyIds,
                                    onClick = {
                                        scope.launch {
                                            busyIds = busyIds + profile.id
                                            runCatching { repository.sendFriendRequest(profile.id) }
                                                .onSuccess { outgoingRequestIds = outgoingRequestIds + profile.id }
                                                .onFailure { error = it.message ?: "Could not send friend request." }
                                            busyIds = busyIds - profile.id
                                        }
                                    }
                                ) { Text(if (profile.id in busyIds) "…" else "+ Add", fontSize = 10.sp, fontWeight = FontWeight.Bold) }
                            }
                            TextButton(onClick = { dismissedIds = dismissedIds + profile.id }) {
                                Text("×", color = HubMuted, fontSize = 17.sp)
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ServersScreen(repository: CommunityRepository, preference: String) {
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
    val identity = remember(preference) { CommunityIdentity.fromPreference(preference) }

    suspend fun refresh() {
        loading = true
        error = null
        try {
            val selectedHub = repository.loadCommunityServer(preference)
            servers = listOfNotNull(selectedHub)
            joinedIds = repository.loadMyServerMemberships().map { it.serverId }.toSet()
        } catch (e: Exception) {
            error = e.message ?: "Could not load servers."
        } finally {
            loading = false
        }
    }
    LaunchedEffect(repository, preference) {
        selectedServer = null
        selectedChannel = null
        channels = emptyList()
        messages = emptyList()
        refresh()
    }

    LaunchedEffect(repository) { refresh() }

    Column(Modifier.fillMaxSize().background(AcesColors.Background).padding(horizontal = 16.dp, vertical = 16.dp)) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) {
                Text(identity.eyebrow, color = identity.accentSoft, fontSize = 10.sp,
                    fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
                Spacer(Modifier.height(5.dp))
                Text(selectedServer?.name ?: identity.worldName, color = AcesColors.TextPrimary,
                    fontSize = 27.sp, fontWeight = FontWeight.ExtraBold)
                Text(if (selectedChannel == null) identity.tagline else "#${selectedChannel?.name}",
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
                        Text("YOUR SELECTED COMMUNITY", color = identity.accentSoft, fontSize = 9.sp,
                            fontWeight = FontWeight.Bold, letterSpacing = 1.5.sp)
                        Spacer(Modifier.height(5.dp))
                        Text(identity.name, color = Color.White, fontSize = 16.sp,
                            fontWeight = FontWeight.ExtraBold)
                        Spacer(Modifier.height(3.dp))
                        Text("Your profile choice connects you to this community and its channels.", color = Color(0xFFD1C4E9),
                            fontSize = 10.sp)
                    }
                    Column(horizontalAlignment = Alignment.End) {
                        Text(servers.size.toString(), color = Color.White, fontSize = 21.sp,
                            fontWeight = FontWeight.ExtraBold)
                        Text("WORLD", color = Color(0xFFB9A6D8), fontSize = 8.sp,
                            fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
                        Spacer(Modifier.height(6.dp))
                        Text(if (joinedIds.isNotEmpty()) "Joined" else "Not joined", color = Color(0xFFD8B4FE), fontSize = 9.sp)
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
                if (servers.isEmpty()) EmptyHubCard("Community is being prepared", "Your selected community hub is not available yet. Please try again shortly.")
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
                                        Text(identity.glyph, color = Color.White, fontSize = 20.sp)
                                    }
                                    Column(Modifier.weight(1f).padding(start = 11.dp)) {
                                        Text(server.name, color = AcesColors.TextPrimary, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                        Text(if (joined) "Your community" else "Your selected community",
                                            color = HubMuted, fontSize = 10.sp)
                                    }
                                    Text(if (joined) "JOINED" else "READY", color = if (joined) AcesColors.Emerald else identity.accentSoft,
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
                                    Text(if (joined) "Open ${identity.name}" else "Join ${identity.name}", fontSize = 11.sp)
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
