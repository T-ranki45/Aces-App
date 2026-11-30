# Aces Network — Native/Web parity tracker

**Working branch:** `feat/native-android-foundation`  
**Reference client:** Existing React + Vite app in the repository root  
**Native client:** Kotlin + Jetpack Compose in `android/`  
**Target:** Same product identity, information architecture and user-visible capabilities on both platforms. Native Android may use platform-appropriate controls, but must not omit web features or substitute inert controls.

## Rules

- Treat the web implementation as the source of truth for existing product behavior and visual identity.
- Reuse the same design tokens: near-black surfaces, zinc text/borders, purple/indigo accents, Plus Jakarta Sans-like typography, rounded cards, subtle gradients and restrained glow.
- Every Android control must perform its advertised action. Do not ship decorative buttons that look interactive.
- A feature is not complete until its data path, loading/empty/error states, authorization behavior and real-device flow have been tested.
- Keep Firebase active until the web and Android clients are both migrated and data/auth migration is validated. Do not dual-write production data.
- Keep all Android implementation under `android/`; do not alter unrelated projects or the existing Ace_Edu project.

## Progress

| Area | Web reference | Native status | Required parity work |
|---|---|---|---|
| App chrome | `Navbar`, `Sidebar`, `MobileNav` | In progress | Shared brand/header, exact tab set, responsive navigation, search, profile switcher, unread badges and create-post FAB |
| Design system | `src/index.css` and Tailwind classes | First token layer added | Typography, spacing, component shapes, gradients, focus/pressed/disabled states, light/dark behavior |
| Authentication | `AuthView` | Partial | Email/password, email verification, Google OAuth, username login/reset, profile bootstrap and account lifecycle |
| Home/feed | `HomeView`, `StoryTray`, `PostCard`, `PostComposerModal` | Partial | Stories, filters, media/code/polls, full composer, likes, comments, comment likes, bookmarks, sharing, menus and realtime refresh |
| Explore | `ExploreView` | Not implemented | Search, discovery, recommendations, profile/post/server results and follow actions |
| Servers | `ServersView` | Not implemented | Server discovery, membership, role permissions, channels, realtime messages, reactions, attachments and moderation |
| Direct messages | `MessagesView` | Partial | Conversation list/search, thread creation, realtime messages, media, reactions, read/delivery state and participant-only access |
| Profile | `ProfileView`, `ProfileSwitcherModal` | Partial | Profile details, avatar/banner, edit, follow graph, posts, badges, switching and account settings |
| Notifications | Existing context/UI affordances | Not implemented | Notification list, unread state, deep links and push-token lifecycle |
| Installation/update | `InstallAppModal` | Foundation exists | Verify release channel, signing continuity, download/install permissions and update recovery |

## First implementation slice

- Added `AcesDesignTokens.kt` with the shared dark palette, semantic text colours, borders and accents.
- Reworked the native feed hierarchy to follow the web HomeView: community eyebrow, “Your daily pulse” heading, composer card, latest-post section and matching rounded post surfaces.
- Added native top app chrome with the ACES brand and community identity; replaced placeholder bottom-nav dots with tab glyphs.
- Preserved the web app source and Firebase integration.

## Known gaps after this slice

- The native story rail and story viewer are not implemented yet.
- Feed filters currently appear as a visual reference only and are not wired to data; they must be made functional before release.
- Native like/comment/share/bookmark actions are not implemented yet and must not be treated as complete.
- Servers and Explore remain placeholders.
- Web still uses Firebase while Android uses Supabase. A shared-backend cutover is a separate, staged migration and is not complete.
- The new Android UI changes must pass the Android APK workflow before being considered build-verified.

## Acceptance gate

The app is not parity-complete until every row above is implemented and tested against the web behavior, the same account sees the same data on both clients, RLS prevents cross-user access, and both web production build and Android release build pass.
