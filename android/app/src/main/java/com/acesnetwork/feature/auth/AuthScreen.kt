package com.acesnetwork.feature.auth

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.fadeIn
import androidx.compose.animation.slideInVertically
import androidx.compose.foundation.clickable
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.acesnetwork.core.ui.theme.AcesColors
import com.acesnetwork.data.repository.SupabaseAuthRepository
import kotlinx.coroutines.launch

private val AuthInk = AcesColors.Background
private val AuthPanel = AcesColors.Surface
private val AuthMuted = AcesColors.TextSecondary
private val AuthAccent = AcesColors.PurpleBright
private val AuthShape = RoundedCornerShape(26.dp)

@Composable
fun AuthScreen(
    repository: SupabaseAuthRepository,
    onAuthenticated: () -> Unit
) {
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var isCreatingAccount by remember { mutableStateOf(false) }
    var isResettingPassword by remember { mutableStateOf(false) }
    var isBusy by remember { mutableStateOf(false) }
    var feedback by remember { mutableStateOf<String?>(null) }
    var selectedInterest by remember { mutableStateOf("Gaming") }
    val scope = rememberCoroutineScope()

    Box(
        Modifier.fillMaxSize().background(
            Brush.verticalGradient(listOf(Color(0xFF21132F), Color(0xFF100D17), AuthInk))
        )
    ) {
        Column(
            modifier = Modifier.fillMaxSize().verticalScroll(rememberScrollState())
                .padding(horizontal = 22.dp, vertical = 30.dp),
            verticalArrangement = Arrangement.Center,
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Surface(
                color = Color(0x332E1C42),
                shape = CircleShape,
                modifier = Modifier.size(66.dp).border(1.dp, Color(0x669333EA), CircleShape)
            ) {
                Box(contentAlignment = Alignment.Center) {
                    Text("♠", color = AcesColors.PurpleSoft, fontSize = 35.sp, fontWeight = FontWeight.Bold)
                }
            }
            Spacer(Modifier.height(17.dp))
            Text("ACES NETWORK", color = AcesColors.PurpleSoft, fontSize = 10.sp,
                fontWeight = FontWeight.Bold, letterSpacing = 2.8.sp)
            Spacer(Modifier.height(9.dp))
            Text(
                text = when {
                    isResettingPassword -> "Reset your password."
                    isCreatingAccount -> "Create your space."
                    else -> "Your people. Your space."
                },
                color = AcesColors.TextPrimary,
                fontSize = 28.sp,
                lineHeight = 33.sp,
                fontWeight = FontWeight.ExtraBold
            )
            Spacer(Modifier.height(8.dp))
            Text(
                text = when {
                    isResettingPassword -> "We’ll send a secure reset link to your email."
                    isCreatingAccount -> "Join the network and start building your community."
                    else -> "Communities, conversations and your profile — all in one place."
                },
                color = AuthMuted,
                fontSize = 12.sp,
                lineHeight = 18.sp
            )
            Spacer(Modifier.height(25.dp))

            Surface(
                color = AuthPanel,
                shape = AuthShape,
                modifier = Modifier.fillMaxWidth().border(1.dp, AcesColors.Border, AuthShape)
            ) {
                Column(
                    modifier = Modifier.fillMaxWidth().padding(19.dp),
                    verticalArrangement = Arrangement.spacedBy(13.dp)
                ) {
                    Text(
                        when {
                            isResettingPassword -> "ACCOUNT RECOVERY"
                            isCreatingAccount -> "GET STARTED"
                            else -> "WELCOME BACK"
                        },
                        color = AuthAccent, fontSize = 9.sp,
                        fontWeight = FontWeight.Bold, letterSpacing = 1.8.sp
                    )
                    OutlinedTextField(
                        value = email,
                        onValueChange = { email = it; feedback = null },
                        modifier = Modifier.fillMaxWidth(),
                        label = { Text("Email address") },
                        singleLine = true
                    )
                    if (!isResettingPassword) OutlinedTextField(
                        value = password,
                        onValueChange = { password = it; feedback = null },
                        modifier = Modifier.fillMaxWidth(),
                        label = { Text("Password") },
                        singleLine = true,
                        visualTransformation = PasswordVisualTransformation()
                    )

                    AnimatedVisibility(
                        visible = isCreatingAccount,
                        enter = fadeIn() + slideInVertically(initialOffsetY = { it / 5 })
                    ) {
                        Column(Modifier.fillMaxWidth().animateContentSize(),
                            verticalArrangement = Arrangement.spacedBy(9.dp)) {
                            Column(verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                Text("PICK YOUR COMMUNITY", color = AuthAccent, fontSize = 10.sp,
                                    fontWeight = FontWeight.ExtraBold, letterSpacing = 1.5.sp)
                                Text("Choose the hub that feels like you. Explore the others anytime.",
                                    color = AuthMuted, fontSize = 11.sp, lineHeight = 16.sp)
                            }
                            val interests = listOf(
                                Triple("Gaming", "🎮", "Games, squads & esports"),
                                Triple("Developers", "💻", "Code, tech & building"),
                                Triple("Crypto", "₿", "Web3 & digital culture"),
                                Triple("Novels & Study", "📚", "Stories, books & learning"),
                                Triple("Latest News", "🗞️", "What's happening now")
                            )
                            interests.chunked(2).forEach { group ->
                                Row(horizontalArrangement = Arrangement.spacedBy(9.dp)) {
                                    group.forEach { item ->
                                        val selected = selectedInterest == item.first
                                        val bg by animateColorAsState(if (selected) Color(0xFF302044) else Color(0xFF17151D), label = "interest-bg")
                                        val border by animateColorAsState(if (selected) AuthAccent else AcesColors.Border, label = "interest-border")
                                        val scale by animateFloatAsState(if (selected) 1f else .98f,
                                            animationSpec = spring(dampingRatio = .72f, stiffness = 420f), label = "interest-scale")
                                        Surface(color = bg, shape = RoundedCornerShape(17.dp),
                                            modifier = Modifier.weight(1f).scale(scale)
                                                .border(if (selected) 1.5.dp else 1.dp, border, RoundedCornerShape(17.dp))
                                                .clickable { selectedInterest = item.first }) {
                                            Column(Modifier.padding(11.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                                Row(verticalAlignment = Alignment.CenterVertically) {
                                                    Text(item.second, fontSize = 19.sp)
                                                    Spacer(Modifier.weight(1f))
                                                    if (selected) Text("✓", color = AcesColors.PurpleSoft, fontWeight = FontWeight.Black)
                                                }
                                                Text(item.first, color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                                Text(item.third, color = AuthMuted, fontSize = 9.sp, lineHeight = 12.sp)
                                            }
                                        }
                                    }
                                    if (group.size == 1) Spacer(Modifier.weight(1f))
                                }
                            }
                        }
                    }

                    feedback?.let {
                        Surface(color = Color(0x221F9D68), shape = RoundedCornerShape(12.dp)) {
                            Text(it, color = Color(0xFFB8F2D0), fontSize = 11.sp,
                                modifier = Modifier.padding(11.dp))
                        }
                    }

                    Button(
                        onClick = {
                            scope.launch {
                                isBusy = true
                                feedback = null
                                try {
                                    when {
                                        isResettingPassword -> {
                                            repository.sendPasswordReset(email)
                                            feedback = "If an account exists for that email, password reset instructions have been sent."
                                        }
                                        isCreatingAccount -> {
                                            repository.signUp(email, password, selectedInterest)
                                            feedback = "Check your inbox to confirm your email, then sign in here."
                                        }
                                        else -> {
                                            repository.signIn(email, password)
                                            onAuthenticated()
                                        }
                                    }
                                } catch (error: Exception) {
                                    feedback = error.message?.take(180) ?: "Something went wrong. Please try again."
                                } finally {
                                    isBusy = false
                                }
                            }
                        },
                        enabled = !isBusy && email.contains("@") && (isResettingPassword || password.length >= 8),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        if (isBusy) {
                            CircularProgressIndicator(
                                modifier = Modifier.height(18.dp),
                                strokeWidth = 2.dp,
                                color = Color.White
                            )
                        } else {
                            Text(when {
                                isResettingPassword -> "Send reset link"
                                isCreatingAccount -> "Create account"
                                else -> "Sign in"
                            })
                        }
                    }

                    if (!isCreatingAccount && !isResettingPassword) {
                        TextButton(onClick = { isResettingPassword = true; feedback = null },
                            modifier = Modifier.fillMaxWidth()) {
                            Text("Forgot password?")
                        }
                    }
                    TextButton(
                        onClick = {
                            if (isResettingPassword) isResettingPassword = false
                            else isCreatingAccount = !isCreatingAccount
                            feedback = null
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(when {
                            isResettingPassword -> "Back to sign in"
                            isCreatingAccount -> "Already have an account? Sign in"
                            else -> "New to Aces Network? Create an account"
                        })
                    }
                }
            }
            Spacer(Modifier.height(18.dp))
            Text("A COMMUNITY THAT MOVES WITH YOU", color = AcesColors.TextMuted,
                fontSize = 8.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.5.sp)
        }
    }
}
