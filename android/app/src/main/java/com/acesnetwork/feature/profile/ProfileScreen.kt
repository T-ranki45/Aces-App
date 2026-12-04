package com.acesnetwork.feature.profile

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.acesnetwork.core.ui.theme.AcesColors
import com.acesnetwork.data.repository.ProfileRepository
import kotlinx.coroutines.launch

private val ProfilePanel = AcesColors.Surface
private val ProfileMuted = AcesColors.TextSecondary
private val ProfileAccent = AcesColors.PurpleBright

@Composable
fun ProfileScreen(
    repository: ProfileRepository,
    userId: String,
    email: String,
    onSignOut: () -> Unit
) {
    var displayName by remember { mutableStateOf("") }
    var username by remember { mutableStateOf("") }
    var bio by remember { mutableStateOf("") }
    var isLoading by remember { mutableStateOf(true) }
    var isSaving by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }
    var notice by remember { mutableStateOf<String?>(null) }
    val scope = rememberCoroutineScope()

    LaunchedEffect(repository, userId) {
        isLoading = true
        try {
            val profile = repository.load(userId)
            displayName = profile.displayName
            username = profile.username.orEmpty()
            bio = profile.bio
        } catch (exception: Exception) {
            error = exception.message ?: "Unable to load your profile."
        } finally {
            isLoading = false
        }
    }

    Column(
        modifier = Modifier.fillMaxSize().background(AcesColors.Background).padding(horizontal = 22.dp, vertical = 18.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("YOUR ACCOUNT", color = ProfileAccent, fontSize = 11.sp, fontWeight = FontWeight.Bold, letterSpacing = 2.sp)
        Text("Profile", color = Color.White, fontSize = 28.sp, fontWeight = FontWeight.Bold)
        Text("Manage how you appear across Aces Network.", color = ProfileMuted, fontSize = 13.sp)

        if (isLoading) {
            CircularProgressIndicator(color = ProfileAccent)
        } else {
            Surface(color = ProfilePanel, shape = RoundedCornerShape(22.dp), modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, RoundedCornerShape(22.dp))) {
                Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(13.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Surface(color = ProfileAccent.copy(alpha = .22f), shape = CircleShape) {
                            Text(displayName.take(1).ifBlank { "A" }.uppercase(), color = Color.White,
                                modifier = Modifier.padding(horizontal = 16.dp, vertical = 12.dp), fontWeight = FontWeight.Bold, fontSize = 20.sp)
                        }
                        Column(Modifier.padding(start = 12.dp)) {
                            Text(displayName.ifBlank { "Aces member" }, color = Color.White, fontWeight = FontWeight.SemiBold)
                            Text(email, color = ProfileMuted, fontSize = 11.sp)
                        }
                    }
                    OutlinedTextField(value = displayName, onValueChange = { displayName = it },
                        modifier = Modifier.fillMaxWidth(), label = { Text("Display name") }, singleLine = true)
                    OutlinedTextField(value = username, onValueChange = { username = it.removePrefix("@").replace(" ", "") },
                        modifier = Modifier.fillMaxWidth(), label = { Text("Username") }, prefix = { Text("@") }, singleLine = true)
                    OutlinedTextField(value = bio, onValueChange = { if (it.length <= 300) bio = it },
                        modifier = Modifier.fillMaxWidth(), label = { Text("About you") }, minLines = 3, maxLines = 5)
                    Text("Your email address is managed securely by account settings.", color = ProfileMuted, fontSize = 11.sp)
                    Button(
                        onClick = {
                            scope.launch {
                                isSaving = true
                                error = null
                                notice = null
                                try {
                                    repository.update(userId, displayName, username, bio)
                                    notice = "Profile changes saved."
                                } catch (exception: Exception) {
                                    error = exception.message ?: "Could not save your profile."
                                } finally {
                                    isSaving = false
                                }
                            }
                        },
                        enabled = !isSaving && !isLoading,
                        modifier = Modifier.fillMaxWidth()
                    ) { Text(if (isSaving) "Saving…" else "Save changes") }
                }
            }
        }

        error?.let { Text(it, color = Color(0xFFFF9B9B), fontSize = 12.sp) }
        notice?.let { Text(it, color = Color(0xFF8FE0B0), fontSize = 12.sp) }
        Spacer(Modifier.height(4.dp))
        TextButton(onClick = onSignOut, modifier = Modifier.fillMaxWidth()) {
            Text("Sign out of Aces Network", color = Color(0xFFFFA4A4), fontWeight = FontWeight.SemiBold)
        }
    }
}
