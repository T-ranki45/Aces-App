package com.acesnetwork.core.ui.theme

import androidx.compose.ui.graphics.Color

/**
 * Aces communities are separate product worlds, not simple accent-colour presets.
 * This identity is the shared visual contract used by native community surfaces.
 */
data class CommunityIdentity(
    val key: String,
    val name: String,
    val worldName: String,
    val tagline: String,
    val feedTitle: String,
    val eyebrow: String,
    val glyph: String,
    val accent: Color,
    val accentSoft: Color,
    val ambient: Color,
    val surface: Color,
    val visualStyle: String
) {
    companion object {
        fun fromPreference(preference: String?): CommunityIdentity = when (preference?.trim()) {
            "Developers" -> CommunityIdentity(
                "developers", "Developers", "THE LAB", "Build. Experiment. Ship.",
                "The build log", "DEVELOPER NETWORK", "</>", Color(0xFF4ADE80),
                Color(0xFF86EFAC), Color(0xFF052E24), Color(0xFF0C1714),
                "Terminal-inspired panels, syntax accents and subtle scan-line motion"
            )
            "Crypto" -> CommunityIdentity(
                "crypto", "Crypto", "THE CHAIN", "Ideas moving the digital economy.",
                "Market pulse", "WEB3 NETWORK", "₿", Color(0xFFFBBF24),
                Color(0xFFFDE68A), Color(0xFF38240A), Color(0xFF19150D),
                "Network-node glows, gold highlights and flowing connection lines"
            )
            "Novels & Study" -> CommunityIdentity(
                "reading", "Novels & Study", "THE LIBRARY", "Read deeply. Learn endlessly.",
                "The reading room", "BOOKS · STORIES · LEARNING", "✧", Color(0xFFF0B66D),
                Color(0xFFF7D7A8), Color(0xFF392416), Color(0xFF1C1712),
                "Editorial typography, warm paper tones and page-like transitions"
            )
            "Latest News" -> CommunityIdentity(
                "news", "Latest News", "THE PRESS", "The stories shaping right now.",
                "The latest briefing", "LIVE NEWSROOM", "◉", Color(0xFFFB7185),
                Color(0xFFFDA4AF), Color(0xFF3A111B), Color(0xFF1B1115),
                "Newsroom ticker accents, editorial dividers and urgent headline motion"
            )
            else -> CommunityIdentity(
                "gaming", "Gaming", "THE ARENA", "Find your squad. Enter the action.",
                "The arena feed", "GAMING NETWORK", "✦", Color(0xFFA78BFA),
                Color(0xFFC4B5FD), Color(0xFF251044), Color(0xFF15101F),
                "Esports HUD framing, neon energy and restrained pulse effects"
            )
        }
    }
}
