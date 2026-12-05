package com.acesnetwork.feature.auth

import android.content.Context
import android.hardware.Sensor
import android.hardware.SensorEvent
import android.hardware.SensorEventListener
import android.hardware.SensorManager
import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.animateColorAsState
import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.spring
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.slideInVertically
import androidx.compose.foundation.Canvas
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
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.acesnetwork.core.ui.theme.AcesColors
import com.acesnetwork.data.repository.SupabaseAuthRepository
import kotlinx.coroutines.launch
import kotlin.math.cos
import kotlin.math.sin

private val AuthInk = Color(0xFF090711)
private val AuthPanel = Color(0xE8171422)
private val AuthMuted = Color(0xFFAAA3BB)
private val AuthAccent = Color(0xFFB78BFF)
private val AuthShape = RoundedCornerShape(28.dp)
private val FieldShape = RoundedCornerShape(16.dp)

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
            Brush.verticalGradient(
                listOf(Color(0xFF211331), Color(0xFF100D18), AuthInk, Color(0xFF08070D))
            )
        )
    ) {
        Canvas(Modifier.fillMaxSize()) {
            drawCircle(
                Brush.radialGradient(listOf(Color(0x304F46E5), Color.Transparent)),
                radius = size.width * .72f,
                center = Offset(size.width * .98f, size.height * .08f)
            )
            drawCircle(
                Brush.radialGradient(listOf(Color(0x1D9333EA), Color.Transparent)),
                radius = size.width * .56f,
                center = Offset(size.width * .02f, size.height * .72f)
            )
        }

        AuthHeroOrb(
            Modifier.align(Alignment.TopEnd)
                .padding(top = 44.dp, end = 4.dp)
                .size(154.dp)
                .graphicsLayer { alpha = 0.16f }
        )

        Column(
            modifier = Modifier.fillMaxSize()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 22.dp, vertical = 18.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Column(
                modifier = Modifier.fillMaxWidth().widthIn(max = 440.dp),
                horizontalAlignment = Alignment.Start
            ) {
                Row(
                    modifier = Modifier
                        .background(Color(0x331D1729), CircleShape)
                        .border(1.dp, Color(0x447E62A8), CircleShape)
                        .padding(horizontal = 13.dp, vertical = 8.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    Box(Modifier.size(7.dp).background(AuthAccent, CircleShape))
                    Text(
                        "ACES NETWORK",
                        color = Color(0xFFE8D9FF),
                        fontSize = 10.sp,
                        fontWeight = FontWeight.ExtraBold,
                        letterSpacing = 2.sp
                    )
                }

                Spacer(Modifier.height(27.dp))
                Text(
                    when {
                        isResettingPassword -> "Reset your password"
                        isCreatingAccount -> "Meet your people."
                        else -> "Welcome back."
                    },
                    color = Color.White,
                    fontSize = 30.sp,
                    lineHeight = 36.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = (-.6).sp
                )
                Spacer(Modifier.height(6.dp))
                Text(
                    when {
                        isResettingPassword -> "We'll email you a link to get back into your account."
                        isCreatingAccount -> "One account. Five worlds. Find the community that feels like yours."
                        else -> "Sign in and pick up where your communities left off."
                    },
                    color = AuthMuted,
                    fontSize = 13.sp,
                    lineHeight = 19.sp
                )

                Spacer(Modifier.height(23.dp))

                Surface(
                    color = Color(0xF014111D),
                    shape = RoundedCornerShape(25.dp),
                    shadowElevation = 12.dp,
                    modifier = Modifier.fillMaxWidth()
                        .border(1.dp, Color(0x557C63A5), RoundedCornerShape(25.dp))
                ) {
                    Column(
                        modifier = Modifier.fillMaxWidth().padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text(
                                    when {
                                        isResettingPassword -> "ACCOUNT RECOVERY"
                                        isCreatingAccount -> "GET STARTED"
                                        else -> "SIGN IN"
                                    },
                                    color = AuthAccent,
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    letterSpacing = 1.6.sp
                                )
                                Spacer(Modifier.height(3.dp))
                                Text(
                                    when {
                                        isResettingPassword -> "Let's get you back in"
                                        isCreatingAccount -> "Create your Aces account"
                                        else -> "Your account, all in one place"
                                    },
                                    color = Color.White,
                                    fontSize = 17.sp,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                            Box(
                                Modifier.size(38.dp)
                                    .background(Color(0x332D2140), CircleShape)
                                    .border(1.dp, Color(0x557C63A5), CircleShape),
                                contentAlignment = Alignment.Center
                            ) {
                                Text("✦", color = AuthAccent, fontSize = 18.sp)
                            }
                        }

                        AuthField(
                            value = email,
                            onValueChange = { email = it; feedback = null },
                            label = "Email address"
                        )

                        if (!isResettingPassword) {
                            AuthField(
                                value = password,
                                onValueChange = { password = it; feedback = null },
                                label = "Password",
                                password = true
                            )
                        }

                        if (isCreatingAccount) {
                            Column(
                                Modifier.fillMaxWidth().animateContentSize(),
                                verticalArrangement = Arrangement.spacedBy(9.dp)
                            ) {
                                Text(
                                    "CHOOSE YOUR FIRST COMMUNITY",
                                    color = AuthAccent,
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    letterSpacing = 1.2.sp
                                )
                                Text(
                                    "You can explore all five after joining.",
                                    color = AuthMuted,
                                    fontSize = 11.sp
                                )
                                val communities = listOf(
                                    Triple("Gaming", "🎮", "The Arena"),
                                    Triple("Developers", "⌘", "The Lab"),
                                    Triple("Crypto", "₿", "The Chain"),
                                    Triple("Novels & Study", "▤", "The Library"),
                                    Triple("Latest News", "◉", "The Press")
                                )
                                communities.chunked(2).forEach { group ->
                                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                        group.forEach { item ->
                                            val selected = selectedInterest == item.first
                                            val bg by animateColorAsState(
                                                if (selected) Color(0xFF302044) else Color(0xFF191622),
                                                label = "community-card-bg"
                                            )
                                            val stroke by animateColorAsState(
                                                if (selected) AuthAccent else Color(0xFF393244),
                                                label = "community-card-border"
                                            )
                                            Surface(
                                                color = bg,
                                                shape = RoundedCornerShape(14.dp),
                                                modifier = Modifier.weight(1f)
                                                    .border(
                                                        if (selected) 1.5.dp else 1.dp,
                                                        stroke,
                                                        RoundedCornerShape(14.dp)
                                                    )
                                                    .clickable { selectedInterest = item.first }
                                            ) {
                                                Column(
                                                    Modifier.padding(10.dp),
                                                    verticalArrangement = Arrangement.spacedBy(3.dp)
                                                ) {
                                                    Row(verticalAlignment = Alignment.CenterVertically) {
                                                        Text(item.second, fontSize = 17.sp)
                                                        Spacer(Modifier.weight(1f))
                                                        if (selected) Text("✓", color = AuthAccent, fontSize = 12.sp)
                                                    }
                                                    Text(
                                                        item.first,
                                                        color = Color.White,
                                                        fontSize = 10.sp,
                                                        fontWeight = FontWeight.Bold
                                                    )
                                                    Text(item.third, color = AuthMuted, fontSize = 9.sp)
                                                }
                                            }
                                        }
                                        if (group.size == 1) Spacer(Modifier.weight(1f))
                                    }
                                }
                            }
                        }

                        if (!isCreatingAccount && !isResettingPassword) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.End
                            ) {
                                TextButton(
                                    onClick = { isResettingPassword = true; feedback = null }
                                ) {
                                    Text("Forgot password?", color = Color(0xFFD4B9FF), fontSize = 11.sp)
                                }
                            }
                        }

                        feedback?.let {
                            Surface(
                                color = Color(0x2222B879),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(
                                    it,
                                    color = Color(0xFFB9F4D4),
                                    fontSize = 11.sp,
                                    lineHeight = 16.sp,
                                    modifier = Modifier.padding(11.dp)
                                )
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
                                        feedback = error.message?.take(180)
                                            ?: "Something went wrong. Please try again."
                                    } finally {
                                        isBusy = false
                                    }
                                }
                            },
                            enabled = !isBusy && email.contains("@") &&
                                (isResettingPassword || password.length >= 8),
                            shape = RoundedCornerShape(15.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = Color(0xFF8750D6),
                                disabledContainerColor = Color(0xFF49365F)
                            ),
                            modifier = Modifier.fillMaxWidth().height(51.dp)
                        ) {
                            if (isBusy) {
                                CircularProgressIndicator(
                                    Modifier.size(18.dp),
                                    strokeWidth = 2.dp,
                                    color = Color.White
                                )
                            } else {
                                Text(
                                    when {
                                        isResettingPassword -> "Send reset link  →"
                                        isCreatingAccount -> "Create account  →"
                                        else -> "Sign in  →"
                                    },
                                    fontSize = 13.sp,
                                    fontWeight = FontWeight.Bold
                                )
                            }
                        }

                        TextButton(
                            onClick = {
                                if (isResettingPassword) {
                                    isResettingPassword = false
                                } else {
                                    isCreatingAccount = !isCreatingAccount
                                }
                                feedback = null
                            },
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(
                                when {
                                    isResettingPassword -> "Back to sign in"
                                    isCreatingAccount -> "Already have an account?  Sign in"
                                    else -> "New to Aces?  Create an account"
                                },
                                color = Color(0xFFD4B9FF),
                                fontSize = 12.sp,
                                fontWeight = FontWeight.SemiBold
                            )
                        }
                    }
                }

                Spacer(Modifier.height(20.dp))
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.Center,
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(Modifier.size(5.dp).background(Color(0xFF8F67C7), CircleShape))
                    Spacer(Modifier.width(8.dp))
                    Text(
                        "YOUR PEOPLE. YOUR WORLD.",
                        color = Color(0xFF777184),
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.5.sp
                    )
                    Spacer(Modifier.width(8.dp))
                    Box(Modifier.size(5.dp).background(Color(0xFF8F67C7), CircleShape))
                }
                Spacer(Modifier.height(10.dp))
            }
        }
    }
}

@Composable
private fun AuthField(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    password: Boolean = false
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        modifier = Modifier.fillMaxWidth(),
        label = { Text(label, fontSize = 12.sp) },
        singleLine = true,
        shape = FieldShape,
        visualTransformation = if (password) PasswordVisualTransformation()
            else androidx.compose.ui.text.input.VisualTransformation.None,
        colors = OutlinedTextFieldDefaults.colors(
            focusedTextColor = Color.White,
            unfocusedTextColor = Color(0xFFEAE5F1),
            focusedBorderColor = Color(0xFFB78BFF),
            unfocusedBorderColor = Color(0xFF484052),
            focusedLabelColor = Color(0xFFD4B9FF),
            unfocusedLabelColor = AuthMuted,
            cursorColor = Color(0xFFD4B9FF),
            focusedContainerColor = Color(0xFF100D18),
            unfocusedContainerColor = Color(0xFF100D18)
        )
    )
}

/**
 * Uses the rotation-vector sensor when available, then the accelerometer as a
 * fallback. Devices without either sensor retain the animated idle movement.
 */
@Composable
private fun rememberDeviceTilt(): Pair<Float, Float> {
    val context = LocalContext.current
    var tiltX by remember { mutableFloatStateOf(0f) }
    var tiltY by remember { mutableFloatStateOf(0f) }

    DisposableEffect(context) {
        val manager = context.getSystemService(Context.SENSOR_SERVICE) as SensorManager
        val sensor = manager.getDefaultSensor(Sensor.TYPE_ROTATION_VECTOR)
            ?: manager.getDefaultSensor(Sensor.TYPE_ACCELEROMETER)

        val listener = object : SensorEventListener {
            private val matrix = FloatArray(9)
            private val orientation = FloatArray(3)

            override fun onSensorChanged(event: SensorEvent) {
                if (event.sensor.type == Sensor.TYPE_ROTATION_VECTOR) {
                    SensorManager.getRotationMatrixFromVector(matrix, event.values)
                    SensorManager.getOrientation(matrix, orientation)
                    tiltX = (orientation[1] / .55f).coerceIn(-1f, 1f)
                    tiltY = (orientation[2] / .55f).coerceIn(-1f, 1f)
                } else if (event.sensor.type == Sensor.TYPE_ACCELEROMETER) {
                    tiltX = (-event.values[0] / 9.8f).coerceIn(-.8f, .8f)
                    tiltY = (event.values[1] / 9.8f).coerceIn(-.8f, .8f)
                }
            }

            override fun onAccuracyChanged(sensor: Sensor?, accuracy: Int) = Unit
        }

        if (sensor != null) manager.registerListener(listener, sensor, SensorManager.SENSOR_DELAY_GAME)
        onDispose {
            manager.unregisterListener(listener)
            tiltX = 0f
            tiltY = 0f
        }
    }
    return tiltX to tiltY
}

@Composable
private fun AuthHeroOrb(modifier: Modifier = Modifier.size(226.dp)) {
    val (tiltX, tiltY) = rememberDeviceTilt()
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
    val idleFloat by motion.animateFloat(
        initialValue = -3f, targetValue = 3f,
        animationSpec = infiniteRepeatable(tween(3_600), repeatMode = RepeatMode.Reverse),
        label = "orb-idle-float"
    )
    Canvas(
        modifier = modifier.graphicsLayer {
                rotationX = 5f + tiltY * 10f
                rotationY = tiltX * 12f
                translationX = tiltX * 9.dp.toPx()
                translationY = tiltY * 7.dp.toPx() + idleFloat.dp.toPx()
                cameraDistance = 24f * density
            }
    ) {
        val c = Offset(size.width / 2f, size.height / 2f)
        val radius = size.minDimension * .255f
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color(0x664F46E5), Color(0x229333EA), Color.Transparent),
                center = c, radius = radius * 2.45f
            ),
            radius = radius * 2.45f, center = c
        )
        drawCircle(
            brush = Brush.radialGradient(
                colors = listOf(Color(0xFFFFE7FF), Color(0xFFBD83FF),
                    Color(0xFF7137B6), Color(0xFF17102D)),
                center = Offset(c.x - radius * .4f, c.y - radius * .48f),
                radius = radius * 1.75f
            ),
            radius = radius, center = c
        )
        drawCircle(
            color = Color(0x66FFFFFF), radius = radius * .91f, center = c,
            style = Stroke(width = 1.2.dp.toPx())
        )
        rotate(orbit + tiltX * 8f, pivot = c) {
            drawOval(
                color = Color(0xFFE9D5FF),
                topLeft = Offset(c.x - radius * 1.72f, c.y - radius * .57f),
                size = Size(radius * 3.44f, radius * 1.14f),
                style = Stroke(width = 2.1.dp.toPx())
            )
            val angle = Math.toRadians(orbit.toDouble())
            drawCircle(
                color = Color.White, radius = 5.dp.toPx(),
                center = Offset(c.x + (radius * 1.72f * cos(angle)).toFloat(),
                    c.y + (radius * .57f * sin(angle)).toFloat())
            )
        }
        rotate(counterOrbit + 68f + tiltY * 10f, pivot = c) {
            drawOval(
                color = Color(0x99A78BFA),
                topLeft = Offset(c.x - radius * 1.48f, c.y - radius * .43f),
                size = Size(radius * 2.96f, radius * .86f),
                style = Stroke(width = 1.35.dp.toPx())
            )
        }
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
