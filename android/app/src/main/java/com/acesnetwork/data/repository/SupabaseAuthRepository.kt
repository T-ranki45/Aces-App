package com.acesnetwork.data.repository

import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.gotrue.providers.builtin.Email

/**
 * Authentication boundary for the native client.
 * ViewModels should call this repository rather than invoking the SDK directly.
 */
class SupabaseAuthRepository(
    private val supabase: SupabaseClient
) {
    suspend fun signIn(email: String, password: String) {
        supabase.gotrue.loginWith(Email) {
            this.email = email.trim()
            this.password = password
        }
    }

    suspend fun signUp(email: String, password: String) {
        supabase.gotrue.signUpWith(Email) {
            this.email = email.trim()
            this.password = password
        }
    }

    suspend fun signOut() {
        supabase.gotrue.logout()
    }
}
