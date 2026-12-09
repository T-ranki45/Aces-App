package com.acesnetwork.feature.messages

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
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.acesnetwork.core.ui.theme.AcesColors
import com.acesnetwork.data.repository.DirectMessageRecord
import com.acesnetwork.data.repository.DmInboxConversation
import com.acesnetwork.data.repository.MessagesRepository
import kotlinx.coroutines.launch
import kotlinx.coroutines.delay

private val MessageMuted = AcesColors.TextSecondary
private val MessageAccent = AcesColors.PurpleBright
private val MessagePanel = AcesColors.Surface

@Composable
fun MessagesScreen(repository: MessagesRepository, currentUserId: String) {
    val scope = rememberCoroutineScope()
    var username by remember { mutableStateOf("") }
    var draft by remember { mutableStateOf("") }
    var threadId by remember { mutableStateOf<String?>(null) }
    var contactName by remember { mutableStateOf("") }
    var loading by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var inboxLoading by remember { mutableStateOf(true) }
    var inboxQuery by remember { mutableStateOf("") }
    val inbox = remember { mutableStateListOf<DmInboxConversation>() }
    val messages = remember { mutableStateListOf<DirectMessageRecord>() }

    fun refreshInbox() {
        scope.launch {
            inboxLoading = true
            runCatching { repository.loadInbox() }
                .onSuccess { conversations -> inbox.clear(); inbox.addAll(conversations) }
                .onFailure { error = it.message ?: "Unable to load conversations." }
            inboxLoading = false
        }
    }

    androidx.compose.runtime.LaunchedEffect(repository, currentUserId) {
        refreshInbox()
    }

    // Keep the open conversation fresh while this screen is visible.
    androidx.compose.runtime.LaunchedEffect(repository, threadId) {
        val activeThread = threadId
        if (activeThread != null) {
            while (true) {
                delay(4_000)
                runCatching { repository.loadMessages(activeThread) }
                    .onSuccess { latest ->
                        messages.clear()
                        messages.addAll(latest)
                        runCatching { repository.markRead(activeThread) }
                    }
                    .onFailure { error = it.message ?: "Messages could not be refreshed." }
            }
        }
    }

    // Refresh the inbox periodically when the user is on the conversation list.
    androidx.compose.runtime.LaunchedEffect(repository, threadId) {
        if (threadId == null) {
            while (true) {
                delay(12_000)
                runCatching { repository.loadInbox() }
                    .onSuccess { latest ->
                        inbox.clear()
                        inbox.addAll(latest)
                    }
            }
        }
    }

    fun refresh() {
        val id = threadId ?: return
        scope.launch {
            loading = true
            error = null
            try {
                messages.clear()
                messages.addAll(repository.loadMessages(id))
                repository.markRead(id)
            } catch (e: Exception) {
                error = e.message ?: "Unable to load messages."
            } finally { loading = false }
        }
    }

    Column(
        Modifier.fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFF130D1C), AcesColors.Background), endY = 420f))
            .padding(horizontal = 18.dp, vertical = 14.dp)
    ) {
        Surface(
            color = Color.Transparent,
            shape = RoundedCornerShape(22.dp),
            modifier = Modifier.fillMaxWidth().border(1.dp, Color(0x449333EA), RoundedCornerShape(22.dp))
        ) {
            Column(
                Modifier.background(Brush.linearGradient(listOf(Color(0xFF332044), Color(0xFF17131F), Color(0xFF18181B))))
                    .padding(17.dp)
            ) {
                Text("ACES DIRECT", color = AcesColors.PurpleSoft, fontSize = 9.sp,
                    fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
                Spacer(Modifier.height(6.dp))
                Text("Your conversations.", color = AcesColors.TextPrimary, fontSize = 23.sp,
                    fontWeight = FontWeight.ExtraBold, letterSpacing = (-.5).sp)
                Spacer(Modifier.height(4.dp))
                Text("Private spaces for real conversations.", color = Color(0xFFC9C1D2), fontSize = 11.sp)
            }
        }
        Spacer(Modifier.height(14.dp))

        if (threadId == null) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Text("Recent conversations", color = AcesColors.TextPrimary, fontSize = 14.sp, fontWeight = FontWeight.Bold, modifier = Modifier.weight(1f))
                TextButton(onClick = { refreshInbox() }) { Text("Refresh", color = AcesColors.PurpleSoft) }
            }
            if (inbox.isNotEmpty()) {
                OutlinedTextField(
                    value = inboxQuery,
                    onValueChange = { inboxQuery = it },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    placeholder = { Text("Search conversations or usernames…") },
                    shape = RoundedCornerShape(14.dp)
                )
                Spacer(Modifier.height(8.dp))
            }
            if (inboxLoading) {
                Box(Modifier.fillMaxWidth().padding(16.dp), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = AcesColors.PurpleSoft)
                }
            } else if (inbox.isNotEmpty()) {
                LazyColumn(
                    modifier = Modifier.weight(1f, fill = false).fillMaxWidth(),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    items(
                        inbox.filter {
                            val q = inboxQuery.trim().removePrefix("@").lowercase()
                            q.isBlank() || it.contactName.lowercase().contains(q) ||
                                it.username.orEmpty().lowercase().contains(q) ||
                                it.lastMessage.lowercase().contains(q)
                        },
                        key = { it.threadId }
                    ) { conversation ->
                        Surface(
                            color = MessagePanel,
                            shape = RoundedCornerShape(16.dp),
                            modifier = Modifier.fillMaxWidth()
                                .border(1.dp, AcesColors.Border, RoundedCornerShape(16.dp))
                                .clickable {
                                    threadId = conversation.threadId
                                    contactName = conversation.contactName
                                    refresh()
                                }
                        ) {
                            Row(
                                Modifier.padding(13.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Box(
                                    Modifier.size(42.dp).background(
                                        Brush.linearGradient(listOf(AcesColors.Purple, AcesColors.Indigo)),
                                        CircleShape
                                    ),
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text(conversation.contactName.take(1).uppercase(), color = Color.White, fontWeight = FontWeight.Bold)
                                }
                                Column(Modifier.weight(1f).padding(start = 11.dp)) {
                                    Text(conversation.contactName, color = AcesColors.TextPrimary, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                    Text(conversation.username?.let { "@$it" } ?: "Aces member", color = MessageMuted, fontSize = 10.sp)
                                    Spacer(Modifier.height(3.dp))
                                    Text(conversation.lastMessage, color = MessageMuted, fontSize = 11.sp, maxLines = 1)
                                }
                                if (conversation.hasUnread) {
                                    Surface(color = AcesColors.PurpleBright, shape = CircleShape) {
                                        Text("NEW", color = Color.White, fontSize = 8.sp,
                                            fontWeight = FontWeight.ExtraBold,
                                            modifier = Modifier.padding(horizontal = 7.dp, vertical = 4.dp))
                                    }
                                    Spacer(Modifier.width(5.dp))
                                }
                                Text("›", color = AcesColors.PurpleSoft, fontSize = 24.sp)
                            }
                        }
                    }
                }
            } else {
                Text("No conversations yet. Start one below.", color = MessageMuted, fontSize = 11.sp, modifier = Modifier.padding(bottom = 8.dp))
            }
            Surface(color = MessagePanel, shape = RoundedCornerShape(22.dp), modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(22.dp))) {
                Column(Modifier.padding(17.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Surface(color = Color(0x332E1C42), shape = RoundedCornerShape(13.dp)) {
                            Text("✉", color = AcesColors.PurpleSoft,
                                modifier = Modifier.padding(horizontal = 12.dp, vertical = 10.dp), fontSize = 18.sp)
                        }
                        Column(Modifier.weight(1f).padding(start = 11.dp)) {
                            Text("Start a conversation", color = AcesColors.TextPrimary,
                                fontWeight = FontWeight.Bold, fontSize = 15.sp)
                            Text("Find someone on Aces", color = MessageMuted, fontSize = 10.sp)
                        }
                    }
                    Spacer(Modifier.height(9.dp))
                    Text("Enter the exact username of an Aces member.", color = MessageMuted, fontSize = 11.sp)
                    Spacer(Modifier.height(12.dp))
                    OutlinedTextField(
                        value = username, onValueChange = { username = it },
                        modifier = Modifier.fillMaxWidth(), singleLine = true,
                        label = { Text("Username") }, placeholder = { Text("@username") }
                    )
                    Spacer(Modifier.height(10.dp))
                    Button(
                        onClick = {
                            scope.launch {
                                loading = true; error = null
                                try {
                                    val contact = repository.findUser(username)
                                    threadId = repository.createOrGetThread(contact.id)
                                    contactName = contact.displayName
                                    refreshInbox()
                                    refresh()
                                } catch (e: Exception) {
                                    error = e.message ?: "Could not start conversation."
                                } finally { loading = false }
                            }
                        },
                        enabled = username.isNotBlank() && !loading,
                        modifier = Modifier.fillMaxWidth()
                    ) { Text(if (loading) "Connecting…" else "Continue") }
                }
            }
        } else {
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                Column(Modifier.weight(1f)) {
                    Text(contactName, color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
                    Text("End-to-end account access is enforced by Supabase RLS", color = MessageMuted, fontSize = 10.sp)
                }
                TextButton(onClick = { threadId = null; messages.clear(); error = null; refreshInbox() }) { Text("Back") }
                TextButton(onClick = { refresh() }) { Text("Refresh") }
            }
            Spacer(Modifier.height(10.dp))
            LazyColumn(
                modifier = Modifier.weight(1f).fillMaxWidth(),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                items(messages, key = { it.id }) { message ->
                    val mine = message.senderId == currentUserId
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = if (mine) Arrangement.End else Arrangement.Start) {
                        Surface(
                            color = if (mine) MessageAccent.copy(alpha = .28f) else MessagePanel,
                            shape = RoundedCornerShape(16.dp)
                        ) {
                            Text(message.body, color = Color.White, modifier = Modifier.padding(horizontal = 13.dp, vertical = 10.dp), fontSize = 14.sp)
                        }
                    }
                }
                if (messages.isEmpty()) item {
                    Box(Modifier.fillMaxWidth().padding(25.dp), contentAlignment = Alignment.Center) {
                        Text("No messages yet. Say hello 👋", color = MessageMuted, fontSize = 13.sp)
                    }
                }
            }
            Row(verticalAlignment = Alignment.CenterVertically) {
                OutlinedTextField(
                    value = draft, onValueChange = { draft = it },
                    modifier = Modifier.weight(1f), placeholder = { Text("Write a message…") },
                    maxLines = 4, keyboardOptions = KeyboardOptions(capitalization = KeyboardCapitalization.Sentences)
                )
                Spacer(Modifier.width(8.dp))
                Button(enabled = draft.isNotBlank() && !loading, onClick = {
                    val text = draft
                    val id = threadId ?: return@Button
                    scope.launch {
                        loading = true; error = null
                        try {
                            repository.sendMessage(id, text)
                            draft = ""
                            refresh()
                        } catch (e: Exception) { error = e.message ?: "Message could not be sent." }
                        finally { loading = false }
                    }
                }) { Text("Send") }
            }
        }

        if (loading) {
            Spacer(Modifier.height(8.dp))
            CircularProgressIndicator(modifier = Modifier.align(Alignment.CenterHorizontally))
        }
        error?.let {
            Spacer(Modifier.height(8.dp))
            Text(it, color = MaterialTheme.colorScheme.error, fontSize = 12.sp)
        }
    }
}
