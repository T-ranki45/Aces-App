package com.acesnetwork.feature.auth

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.slideInVertically
import androidx.compose.foundation.Canvas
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
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.acesnetwork.core.ui.theme.AcesColors
import com.acesnetwork.data.repository.SupabaseAuthRepository
import kotlinx.coroutines.launch
import kotlin.math.cos
import kotlin.math.sin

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
            AuthHeroOrb()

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


@Composable
private fun AuthHeroOrb() {
    val motion = rememberInfiniteTransition(label = "auth-3d-orb")
    val orbit by motion.animateFloat(
        initialValue = 0f, targetValue = 360f,
        animationSpec = infiniteRepeatable(tween(18_000), repeatMode = RepeatMode.Restart),
        label = "orb-orbit"
    )
    val counterOrbit by motion.animateFloat(
        initialValue = 360f, targetValue = 0f,
        animationSpec = infiniteRepeatable(tween(13_000), repeatMode = RepeatMode.Restart),
        label = "orb-counter-orbit"
    )
    Canvas(
        modifier = Modifier.fillMaxWidth().height(218.dp)
            .graphicsLayer { rotationX = 5f; cameraDistance = 22f * density }
    ) {
        val c = Offset(size.width / 2f, size.height / 2f)
        val radius = size.minDimension * .265f
        // Soft atmospheric glow behind the object.
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color(0x554F46E5), Color(0x229333EA), Color.Transparent),
                center = c, radius = radius * 2.35f
            ),
            radius = radius * 2.35f, center = c
        )
        // The sphere uses an off-centre highlight to create a rounded 3D surface.
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color(0xFFF5D0FE), Color(0xFFB66BFA), Color(0xFF54228F), Color(0xFF17102D)),
                center = Offset(c.x - radius * .38f, c.y - radius * .48f),
                radius = radius * 1.75f
            ),
            radius = radius, center = c
        )
        drawCircle(
            color = Color(0x66FFFFFF), radius = radius * .91f, center = c,
            style = Stroke(width = 1.2.dp.toPx())
        )
        // Two tilted orbital paths create the illusion of a rotating 3D gyroscope.
        rotate(orbit, pivot = c) {
            drawOval(
                color = Color(0xFFE9D5FF),
                topLeft = Offset(c.x - radius * 1.72f, c.y - radius * .57f),
                size = Size(radius * 3.44f, radius * 1.14f),
                style = Stroke(width = 2.1.dp.toPx())
            )
            val angle = Math.toRadians(orbit.toDouble())
            drawCircle(
                color = Color(0xFFFFFFFF), radius = 5.dp.toPx(),
                center = Offset(c.x + (radius * 1.72f * cos(angle)).toFloat(),
                    c.y + (radius * .57f * sin(angle)).toFloat())
            )
        }
        rotate(counterOrbit + 68f, pivot = c) {
            drawOval(
                color = Color(0x99A78BFA),
                topLeft = Offset(c.x - radius * 1.48f, c.y - radius * .43f),
                size = Size(radius * 2.96f, radius * .86f),
                style = Stroke(width = 1.35.dp.toPx())
            )
        }
        // Small orbiting satellites add depth without a heavy 3D rendering engine.
        val satelliteAngle = Math.toRadians((counterOrbit + 145f).toDouble())
        drawCircle(
            color = Color(0xFF67E8F9), radius = 3.5.dp.toPx(),
            center = Offset(c.x + (radius * 1.92f * cos(satelliteAngle)).toFloat(),
                c.y + (radius * .72f * sin(satelliteAngle)).toFloat())
        )
        drawCircle(color = Color(0x99E9D5FF), radius = 2.dp.toPx(),
            center = Offset(c.x - radius * 1.9f, c.y - radius * .82f))
        drawCircle(color = Color(0x66C4B5FD), radius = 1.6.dp.toPx(),
            center = Offset(c.x + radius * 1.95f, c.y + radius * .9f))
    }
}
