package com.acesnetwork.feature.auth

import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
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
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.acesnetwork.data.repository.SupabaseAuthRepository
import kotlinx.coroutines.launch

private val AuthInk = com.acesnetwork.core.ui.theme.AcesColors.Background
private val AuthPanel = com.acesnetwork.core.ui.theme.AcesColors.Surface
private val AuthMuted = com.acesnetwork.core.ui.theme.AcesColors.TextSecondary
private val AuthAccent = com.acesnetwork.core.ui.theme.AcesColors.PurpleBright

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
    val scope = rememberCoroutineScope()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(AuthInk)
            .verticalScroll(rememberScrollState())
            .padding(horizontal = 24.dp, vertical = 36.dp),
        verticalArrangement = Arrangement.Center
    ) {
        Text(
            text = "ACES NETWORK",
            color = AuthAccent,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = 2.sp
        )
        Spacer(Modifier.height(12.dp))
        Text(
            text = when { isResettingPassword -> "Reset your password."; isCreatingAccount -> "Create your space."; else -> "Welcome back." },
            color = Color.White,
            fontSize = 29.sp,
            fontWeight = FontWeight.Bold
        )
        Spacer(Modifier.height(8.dp))
        Text(
            text = "One Aces account. Your communities, conversations and profile across every device.",
            color = AuthMuted,
            fontSize = 14.sp
        )
        Spacer(Modifier.height(28.dp))

        Surface(color = AuthPanel, shape = RoundedCornerShape(24.dp)) {
            Column(
                modifier = Modifier.fillMaxWidth().padding(20.dp),
                verticalArrangement = Arrangement.spacedBy(14.dp)
            ) {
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
                    label = { Text(if (isResettingPassword) "Password" else "Password") },
                    singleLine = true,
                    visualTransformation = PasswordVisualTransformation()
                )

                feedback?.let {
                    Text(it, color = AuthMuted, fontSize = 12.sp)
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
                                        repository.signUp(email, password)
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
                        Text(when { isResettingPassword -> "Send reset link"; isCreatingAccount -> "Create account"; else -> "Sign in" })
                    }
                }

                if (!isCreatingAccount && !isResettingPassword) {
                    TextButton(onClick = { isResettingPassword = true; feedback = null }, modifier = Modifier.fillMaxWidth()) {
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
    }
}
