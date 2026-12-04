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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.acesnetwork.core.ui.theme.AcesColors
import com.acesnetwork.data.repository.DirectMessageRecord
import com.acesnetwork.data.repository.MessagesRepository
import kotlinx.coroutines.launch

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
    val messages = remember { mutableStateListOf<DirectMessageRecord>() }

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

    Column(Modifier.fillMaxSize().background(AcesColors.Background).padding(horizontal = 18.dp, vertical = 14.dp)) {
        Text("MESSAGES", color = MessageAccent, fontSize = 11.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
        Text("Private conversations", color = Color.White, fontSize = 25.sp, fontWeight = FontWeight.Bold)
        Spacer(Modifier.height(14.dp))

        if (threadId == null) {
            Surface(color = MessagePanel, shape = RoundedCornerShape(20.dp), modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(20.dp))) {
                Column(Modifier.padding(17.dp)) {
                    Text("Start a conversation", color = Color.White, fontWeight = FontWeight.SemiBold, fontSize = 16.sp)
                    Spacer(Modifier.height(6.dp))
                    Text("Enter the exact username of an Aces member.", color = MessageMuted, fontSize = 12.sp)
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
                TextButton(onClick = { threadId = null; messages.clear(); error = null }) { Text("Back") }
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
