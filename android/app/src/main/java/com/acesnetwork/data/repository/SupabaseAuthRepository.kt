package com.acesnetwork.data.repository

import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.auth.auth
import io.github.jan.supabase.auth.providers.builtin.Email
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.put

/**
 * Authentication boundary for the native client.
 * ViewModels should call this repository rather than invoking the SDK directly.
 */
class SupabaseAuthRepository(
    private val supabase: SupabaseClient
) {
    suspend fun signIn(email: String, password: String) {
        supabase.auth.signInWith(Email) {
            this.email = email.trim()
            this.password = password
        }
    }

    suspend fun signUp(email: String, password: String, interest: String) {
        supabase.auth.signUpWith(Email) {
            this.email = email.trim()
            this.password = password
            data = buildJsonObject {
                put("preference", interest)
                put("preference_enabled", true)
            }
        }
    }

    suspend fun sendPasswordReset(email: String) {
        supabase.auth.resetPasswordForEmail(email.trim())
    }

    suspend fun signOut() {
        supabase.auth.signOut()
    }
}
