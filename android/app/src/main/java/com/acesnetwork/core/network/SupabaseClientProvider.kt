package com.acesnetwork.core.network

import com.acesnetwork.BuildConfig
import io.github.jan.supabase.SupabaseClient
import io.github.jan.supabase.createSupabaseClient
import io.github.jan.supabase.gotrue.GoTrue
import io.github.jan.supabase.postgrest.Postgrest
import io.github.jan.supabase.realtime.Realtime
import io.github.jan.supabase.storage.Storage

/**
 * Creates one app-wide Supabase client from local build configuration.
 *
 * The publishable key is designed for client use. Database access is still
 * controlled by Postgres grants and RLS. Never place a service-role/secret key here.
 */
object SupabaseClientProvider {
    val isConfigured: Boolean
        get() = BuildConfig.SUPABASE_URL.isNotBlank() &&
            BuildConfig.SUPABASE_PUBLISHABLE_KEY.isNotBlank()

    @Volatile
    private var instance: SupabaseClient? = null

    @Synchronized
    fun createClient(): SupabaseClient? {
        if (!isConfigured) return null
        instance?.let { return it }

        return createSupabaseClient(
            supabaseUrl = BuildConfig.SUPABASE_URL,
            supabaseKey = BuildConfig.SUPABASE_PUBLISHABLE_KEY
        ) {
            install(GoTrue)
            install(Postgrest)
            install(Storage)
            install(Realtime)
        }.also { instance = it }
    }
}
