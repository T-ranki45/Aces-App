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
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.imePadding
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.safeDrawingPadding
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
import java.io.IOException
import java.net.ConnectException
import java.net.NoRouteToHostException
import java.net.SocketTimeoutException
import java.net.UnknownHostException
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
    var passwordVisible by remember { mutableStateOf(false) }
    var isCreatingAccount by remember { mutableStateOf(false) }
    var isResettingPassword by remember { mutableStateOf(false) }
    var isBusy by remember { mutableStateOf(false) }
    var feedback by remember { mutableStateOf<String?>(null) }
    var feedbackIsError by remember { mutableStateOf(false) }
    var selectedInterest by remember { mutableStateOf("Gaming") }
    val scope = rememberCoroutineScope()

    val communities = listOf(
        Triple("Gaming", "🎮", "PLAY"),
        Triple("Developers", "⌘", "BUILD"),
        Triple("Crypto", "₿", "EXPLORE"),
        Triple("Novels & Study", "▤", "LEARN"),
        Triple("Latest News", "◉", "DISCOVER")
    )
    val validEmail = email.trim().let {
        it.contains("@") && it.substringAfter("@").contains(".") &&
            !it.startsWith("@") && !it.endsWith("@")
    }
    val validPassword = when {
        isResettingPassword -> true
        isCreatingAccount -> password.length >= 8
        else -> password.isNotBlank()
    }

    BoxWithConstraints(
        Modifier.fillMaxSize().background(
            Brush.verticalGradient(
                listOf(Color(0xFF171024), Color(0xFF0D0B15), Color(0xFF08070D))
            )
        )
    ) {
        val compactHeight = maxHeight < 720.dp
        val narrowWidth = maxWidth < 360.dp
        val horizontalInset = if (narrowWidth) 16.dp else 24.dp
        val verticalInset = if (compactHeight) 12.dp else 22.dp

        // The 3D artwork is a true background layer, never a separate content block.
        Canvas(Modifier.fillMaxSize()) {
            drawCircle(
                brush = Brush.radialGradient(
                    listOf(Color(0x354D2B75), Color(0x164A287A), Color.Transparent)
                ),
                radius = size.width * .78f,
                center = Offset(size.width * .98f, size.height * .16f)
            )
            drawCircle(
                brush = Brush.radialGradient(
                    listOf(Color(0x1C2D9BB4), Color.Transparent)
                ),
                radius = size.width * .62f,
                center = Offset(size.width * .02f, size.height * .84f)
            )
        }
        AuthHeroOrb(
            Modifier.align(Alignment.TopEnd)
                .padding(top = if (compactHeight) 24.dp else 52.dp, end = 4.dp)
                .size(if (narrowWidth) 210.dp else 270.dp)
                .graphicsLayer { alpha = .24f }
        )

        Column(
            modifier = Modifier.fillMaxSize()
                .safeDrawingPadding()
                .imePadding()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = horizontalInset, vertical = verticalInset),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Column(
                modifier = Modifier.fillMaxWidth().widthIn(max = 430.dp),
                horizontalAlignment = Alignment.Start
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(11.dp)
                ) {
                    Surface(
                        color = Color(0xFF8D5CE6),
                        shape = RoundedCornerShape(13.dp),
                        modifier = Modifier.size(42.dp)
                    ) {
                        Box(contentAlignment = Alignment.Center) {
                            Text(
                                "A",
                                color = Color.White,
                                fontSize = 25.sp,
                                fontWeight = FontWeight.Black,
                                letterSpacing = (-1).sp
                            )
                        }
                    }
                    Column(verticalArrangement = Arrangement.spacedBy(1.dp)) {
                        Text(
                            "ACES",
                            color = Color.White,
                            fontSize = 15.sp,
                            fontWeight = FontWeight.Black,
                            letterSpacing = 2.4.sp
                        )
                        Text(
                            "NETWORK",
                            color = Color(0xFFB9A6D5),
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 2.7.sp
                        )
                    }
                    Spacer(Modifier.weight(1f))
                    Surface(
                        color = Color(0x241CBAE8),
                        shape = CircleShape,
                        modifier = Modifier.border(1.dp, Color(0x553CC9E8), CircleShape)
                    ) {
                        Text(
                            "YOUR WORLD",
                            color = Color(0xFF9AE8F4),
                            fontSize = 9.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 1.1.sp,
                            modifier = Modifier.padding(horizontal = 11.dp, vertical = 8.dp)
                        )
                    }
                }

                Spacer(Modifier.height(if (compactHeight) 24.dp else 42.dp))

                Text(
                    when {
                        isResettingPassword -> "Back to your\nworld."
                        isCreatingAccount -> "Find your\npeople."
                        else -> "Good to see\nyou again."
                    },
                    color = Color(0xFFF9F6FF),
                    fontSize = if (narrowWidth) 32.sp else 37.sp,
                    lineHeight = if (narrowWidth) 35.sp else 40.sp,
                    fontWeight = FontWeight.ExtraBold,
                    letterSpacing = (-1.2).sp
                )
                Spacer(Modifier.height(11.dp))
                Text(
                    when {
                        isResettingPassword -> "Enter your email and we'll send you a secure reset link."
                        isCreatingAccount -> "One account opens the door to the communities you care about."
                        else -> "Sign in and pick up where your communities left off."
                    },
                    color = Color(0xFFB8AEC8),
                    fontSize = 14.sp,
                    lineHeight = 21.sp,
                    modifier = Modifier.fillMaxWidth(.92f)
                )

                Spacer(Modifier.height(if (compactHeight) 18.dp else 30.dp))

                Surface(
                    color = Color(0xE9161320),
                    shape = RoundedCornerShape(25.dp),
                    shadowElevation = 16.dp,
                    modifier = Modifier.fillMaxWidth()
                        .border(1.dp, Color(0x554E405F), RoundedCornerShape(25.dp))
                ) {
                    Column(
                        modifier = Modifier.fillMaxWidth().padding(if (narrowWidth) 16.dp else 20.dp),
                        verticalArrangement = Arrangement.spacedBy(15.dp)
                    ) {
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            Column(Modifier.weight(1f)) {
                                Text(
                                    when {
                                        isResettingPassword -> "ACCOUNT RECOVERY"
                                        isCreatingAccount -> "NEW HERE?"
                                        else -> "MEMBER ACCESS"
                                    },
                                    color = Color(0xFFBFA0F4),
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    letterSpacing = 1.8.sp
                                )
                                Spacer(Modifier.height(5.dp))
                                Text(
                                    when {
                                        isResettingPassword -> "Reset password"
                                        isCreatingAccount -> "Create your account"
                                        else -> "Log in"
                                    },
                                    color = Color.White,
                                    fontSize = 21.sp,
                                    fontWeight = FontWeight.Bold,
                                    letterSpacing = (-.35).sp
                                )
                            }
                            Surface(
                                color = Color(0xFF282037),
                                shape = RoundedCornerShape(11.dp)
                            ) {
                                Text(
                                    if (isCreatingAccount) "01 / 01" else "SECURE",
                                    color = Color(0xFFD9C6FA),
                                    fontSize = 9.sp,
                                    fontWeight = FontWeight.Bold,
                                    letterSpacing = 1.sp,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 8.dp)
                                )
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
                                password = true,
                                passwordVisible = passwordVisible,
                                onTogglePassword = { passwordVisible = !passwordVisible }
                            )
                        }

                        if (!isCreatingAccount && !isResettingPassword) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.End
                            ) {
                                TextButton(
                                    onClick = {
                                        isResettingPassword = true
                                        feedback = null
                                    }
                                ) {
                                    Text(
                                        "Forgot password?",
                                        color = Color(0xFFD0B8F7),
                                        fontSize = 12.sp,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                }
                            }
                        }

                        if (isCreatingAccount) {
                            Column(verticalArrangement = Arrangement.spacedBy(9.dp)) {
                                Text(
                                    "CHOOSE YOUR COMMUNITY",
                                    color = Color(0xFFBFA0F4),
                                    fontSize = 10.sp,
                                    fontWeight = FontWeight.ExtraBold,
                                    letterSpacing = 1.5.sp
                                )
                                Text(
                                    "Choose where you want to start. You can explore more later.",
                                    color = Color(0xFFAAA1B8),
                                    fontSize = 11.sp,
                                    lineHeight = 16.sp
                                )
                                communities.chunked(2).forEach { group ->
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(9.dp)
                                    ) {
                                        group.forEach { item ->
                                            val selected = selectedInterest == item.first
                                            val tileColor by animateColorAsState(
                                                if (selected) Color(0xFF35234B) else Color(0xFF211C2B),
                                                label = "community-tile-color"
                                            )
                                            val tileBorder by animateColorAsState(
                                                if (selected) Color(0xFFC39BFF) else Color(0xFF40384B),
                                                label = "community-tile-border"
                                            )
                                            Surface(
                                                color = tileColor,
                                                shape = RoundedCornerShape(15.dp),
                                                modifier = Modifier.weight(1f)
                                                    .border(
                                                        if (selected) 1.5.dp else 1.dp,
                                                        tileBorder,
                                                        RoundedCornerShape(15.dp)
                                                    )
                                                    .clickable { selectedInterest = item.first }
                                            ) {
                                                Column(
                                                    modifier = Modifier.padding(
                                                        horizontal = 11.dp,
                                                        vertical = 12.dp
                                                    ),
                                                    verticalArrangement = Arrangement.spacedBy(5.dp)
                                                ) {
                                                    Row(
                                                        verticalAlignment = Alignment.CenterVertically
                                                    ) {
                                                        Text(item.second, fontSize = 18.sp)
                                                        Spacer(Modifier.weight(1f))
                                                        if (selected) {
                                                            Text(
                                                                "✓",
                                                                color = Color(0xFFD8BFFF),
                                                                fontSize = 12.sp,
                                                                fontWeight = FontWeight.Bold
                                                            )
                                                        }
                                                    }
                                                    Text(
                                                        item.first,
                                                        color = Color.White,
                                                        fontSize = 11.sp,
                                                        lineHeight = 13.sp,
                                                        fontWeight = FontWeight.Bold
                                                    )
                                                    Text(
                                                        item.third,
                                                        color = Color(0xFFB4A6C7),
                                                        fontSize = 8.sp,
                                                        fontWeight = FontWeight.Bold,
                                                        letterSpacing = 1.sp
                                                    )
                                                }
                                            }
                                        }
                                        if (group.size == 1) Spacer(Modifier.weight(1f))
                                    }
                                }
                                Text(
                                    "Password must contain at least 8 characters.",
                                    color = Color(0xFF9F96AD),
                                    fontSize = 10.sp
                                )
                            }
                        }

                        feedback?.let { message ->
                            Surface(
                                color = if (feedbackIsError) Color(0x332D111B) else Color(0x2222B879),
                                shape = RoundedCornerShape(12.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(
                                    message,
                                    color = if (feedbackIsError) Color(0xFFFFB4C0) else Color(0xFFB9F4D4),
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
                                                feedbackIsError = false
                                                feedback = "If an account exists for that email, reset instructions have been sent."
                                            }
                                            isCreatingAccount -> {
                                                repository.signUp(email, password, selectedInterest)
                                                feedbackIsError = false
                                                feedback = "Check your inbox for an email confirmation to finish creating your account."
                                            }
                                            else -> {
                                                repository.signIn(email, password)
                                                onAuthenticated()
                                            }
                                        }
                                    } catch (error: Exception) {
                                        feedbackIsError = true
                                        feedback = error.toFriendlyAuthMessage(
                                            creatingAccount = isCreatingAccount,
                                            resettingPassword = isResettingPassword
                                        )
                                    } finally {
                                        isBusy = false
                                    }
                                }
                            },
                            enabled = !isBusy && validEmail && validPassword,
                            shape = RoundedCornerShape(15.dp),
                            colors = ButtonDefaults.buttonColors(
                                containerColor = Color(0xFF9561E8),
                                disabledContainerColor = Color(0xFF493A5F)
                            ),
                            modifier = Modifier.fillMaxWidth().height(55.dp)
                        ) {
                            if (isBusy) {
                                CircularProgressIndicator(
                                    Modifier.size(19.dp),
                                    strokeWidth = 2.dp,
                                    color = Color.White
                                )
                            } else {
                                Text(
                                    when {
                                        isResettingPassword -> "Send reset link"
                                        isCreatingAccount -> "Create account"
                                        else -> "Continue to Aces"
                                    },
                                    fontSize = 14.sp,
                                    fontWeight = FontWeight.Bold,
                                    letterSpacing = .15.sp
                                )
                            }
                        }

                        if (isResettingPassword) {
                            TextButton(
                                onClick = {
                                    isResettingPassword = false
                                    feedback = null
                                },
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text("Back to log in", color = Color(0xFFD9C4F8))
                            }
                        }
                    }
                }

                Spacer(Modifier.height(if (compactHeight) 14.dp else 25.dp))

                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(Modifier.weight(1f).height(1.dp).background(Color(0x443F354D)))
                    Text(
                        if (isCreatingAccount) "  ALREADY PART OF ACES?  " else "  NEW TO ACES?  ",
                        color = Color(0xFF938A9F),
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Bold,
                        letterSpacing = 1.1.sp
                    )
                    Box(Modifier.weight(1f).height(1.dp).background(Color(0x443F354D)))
                }

                TextButton(
                    onClick = {
                        isCreatingAccount = !isCreatingAccount
                        isResettingPassword = false
                        passwordVisible = false
                        feedback = null
                    },
                    modifier = Modifier.fillMaxWidth().height(50.dp)
                ) {
                    Text(
                        if (isCreatingAccount) "Log in to your account" else "Create an account",
                        color = Color(0xFFE0C9FF),
                        fontSize = 14.sp,
                        fontWeight = FontWeight.Bold
                    )
                }

                Spacer(Modifier.height(7.dp))
                Text(
                    "YOUR PEOPLE. YOUR WORLD.",
                    color = Color(0xFF777184),
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Bold,
                    letterSpacing = 1.7.sp
                )
                Spacer(Modifier.height(if (compactHeight) 8.dp else 16.dp))
            }
        }
    }
}

@Composable
private fun AuthField(
    value: String,
    onValueChange: (String) -> Unit,
    label: String,
    password: Boolean = false,
    passwordVisible: Boolean = false,
    onTogglePassword: (() -> Unit)? = null
) {
    OutlinedTextField(
        value = value,
        onValueChange = onValueChange,
        modifier = Modifier.fillMaxWidth(),
        label = { Text(label, fontSize = 12.sp) },
        singleLine = true,
        shape = RoundedCornerShape(14.dp),
        keyboardOptions = androidx.compose.foundation.text.KeyboardOptions(
            keyboardType = if (password) {
                androidx.compose.ui.text.input.KeyboardType.Password
            } else {
                androidx.compose.ui.text.input.KeyboardType.Email
            }
        ),
        visualTransformation = if (password && !passwordVisible) {
            PasswordVisualTransformation()
        } else {
            androidx.compose.ui.text.input.VisualTransformation.None
        },
        trailingIcon = if (password && onTogglePassword != null) {
            {
                TextButton(onClick = onTogglePassword) {
                    Text(
                        if (passwordVisible) "Hide" else "Show",
                        color = Color(0xFFD7BEFF),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.SemiBold
                    )
                }
            }
        } else null,
        colors = OutlinedTextFieldDefaults.colors(
            focusedTextColor = Color.White,
            unfocusedTextColor = Color(0xFFEAE5F1),
            focusedBorderColor = Color(0xFFB78BFF),
            unfocusedBorderColor = Color(0xFF484052),
            focusedLabelColor = Color(0xFFD4B9FF),
            unfocusedLabelColor = AuthMuted,
            cursorColor = Color(0xFFD4B9FF),
            focusedContainerColor = Color(0xFF15111D),
            unfocusedContainerColor = Color(0xFF15111D)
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


/**
 * Keep provider/SDK diagnostics private to the app and show only clear,
 * actionable messages in the authentication interface.
 */
private fun Throwable.toFriendlyAuthMessage(
    creatingAccount: Boolean,
    resettingPassword: Boolean
): String {
    val causes = generateSequence(this) { it.cause }.toList()
    val details = causes.joinToString(" ") { it.message.orEmpty() }.lowercase()

    val isNetworkFailure = causes.any {
        it is UnknownHostException ||
            it is ConnectException ||
            it is SocketTimeoutException ||
            it is NoRouteToHostException ||
            it is IOException
    } || listOf(
        "no internet", "network is unreachable", "unable to resolve host",
        "failed to connect", "connection refused", "connection reset",
        "timeout", "timed out", "no address associated"
    ).any(details::contains)

    if (isNetworkFailure) {
        return "No internet connection. Check your connection and try again."
    }

    return when {
        details.contains("invalid login credentials") ||
            details.contains("invalid email or password") ||
            details.contains("email or password is incorrect") ->
            "Incorrect email or password. Check your details and try again."

        details.contains("email not confirmed") ||
            details.contains("email_not_confirmed") ->
            "Please verify your email address before logging in."

        details.contains("already registered") ||
            details.contains("already been registered") ||
            details.contains("user already exists") ->
            "An account with this email already exists. Try logging in instead."

        details.contains("invalid email") ||
            details.contains("email address is invalid") ->
            "Enter a valid email address and try again."

        details.contains("password should be at least") ||
            details.contains("password is too short") ||
            details.contains("weak_password") ->
            "Choose a stronger password with at least 8 characters."

        details.contains("rate limit") ||
            details.contains("too many requests") ||
            details.contains("too many attempts") ->
            "Too many attempts. Please wait a little and try again."

        resettingPassword ->
            "We couldn't send the reset link. Please check your details and try again."

        creatingAccount ->
            "We couldn't create your account right now. Please try again."

        else ->
            "We couldn't complete that request. Please try again."
    }
}
