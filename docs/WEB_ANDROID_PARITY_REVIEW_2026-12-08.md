# Aces Network — Web to Android feature review
**Reviewed:** 2026-12-08  
**Branch:** `feat/native-android-foundation`  
**Scope:** React/Vite web client in the repository root compared with Kotlin/Jetpack Compose Android client under `android/`.

## Critical architecture finding

The two clients do not yet use one canonical data source for social content:

- Web authentication uses Supabase Auth, but `src/context/AppContext.tsx` still subscribes to and writes the Firestore collections `users`, `posts`, `stories`, `channelMessages`, `directMessages` and `follows`.
- Android repositories use Supabase Postgres and Supabase Storage.
- The Supabase `Aces-Network` project currently has the social tables and RLS enabled, but the inspected social tables are empty; only one profile row was present.
- The Firebase dataset was not accessible through this repository inspection, so its existing records and media cannot be assumed empty.

**Consequence:** adding more native UI against Supabase alone would make those features work in the APK but would not make their content appear in the existing web app. Do not cut over, dual-write, delete Firebase records, or claim cross-client parity until a repeatable migration and reconciliation process exists.

## Verified web feature inventory

### Home and feed
- Community-specific home headings for Gaming, Developers, Crypto, Novels & Study and Latest News.
- Stories tray with image upload, 24-hour story framing, story viewer, progress, pause, next/previous, view count, reply and like affordance.
- Post composer supports text, image URL/local image, polls (2–5 options), code snippets with language selection, category and tags.
- Feed filters: For you, Following, Media & code, VIP creators.
- Post cards support image media, code copy, poll voting, likes, comments, comment likes, bookmarks, share/copy link, author profile navigation, message author and delete-own-post.
- Trending topics and creator context are integrated into discovery.

### Explore
- Search across creator name/handle, post text, tags and category.
- Added-me/follow-back suggestions, quick-add suggestions, dismiss suggestions.
- Trending topics and media gallery.
- Follow/unfollow and profile navigation.

### Servers
- Server discovery and joining.
- Server channels and channel messaging.
- Channel typing indicator.
- Rich message composer including text, media, code and community-specific crypto signal UI.
- Message deletion and reactions in the app context.

### Direct messages
- Conversation list and search.
- Search within a conversation.
- New-chat contact search.
- Image attachment and voice-note recording affordances.
- Message sending, reactions, read/unread state and conversation navigation.

### Profile and global app chrome
- Rich profile editing and profile display, including avatar/banner, bio, location, portfolio and social links.
- Followers/following views and profile posts.
- Profile switcher, install-app modal, navbar/sidebar/mobile navigation, toast feedback and right rail.
- Notification affordances.

## Verified Android implementation and gaps

| Area | Present in native source | Material gaps against web |
|---|---|---|
| Auth | Supabase email/password sign-in, sign-up and reset | Complete Google OAuth and web account lifecycle parity still need verification |
| Feed | Supabase feed, text composer, likes, comments, bookmarks, story upload/view tracking | Composer is text-only; media posts, poll create/vote, code posts, functional filters, share, full comment interactions and in-app story viewer |
| Explore | Supabase profile discovery and follow actions | Search parity across posts/tags/categories, media gallery, suggestion dismissal and richer creator discovery |
| Servers | Discover/join, channels, send text messages | Realtime, channel typing, media/code attachments, reactions, management/moderation parity |
| Direct messages | Find by exact username, create/get thread, send text, mark read | Inbox/thread list, search, contact picker, realtime, attachments, voice notes, reactions and delivery states |
| Profile | Display name, username, bio editing and sign-out | Avatar/banner upload, profile links/location, followers/following, posts, badges and profile switching |
| Notifications | Supabase notification panel exists in app shell | Actor context, navigation/deep links, realtime and push registration/lifecycle |
| App shell | Core native tabs and update foundation | Full web navigation parity, unread badges, persistent navigation state and all modal/overlay affordances |

## Safe implementation order

1. **Preserve the shared-backend invariant.** Keep Firebase operational while documenting and implementing Supabase adapters. Do not make new native-only social features appear complete while web still writes to Firestore.
2. **Complete the shared feed contract.** Use existing Supabase tables `posts`, `post_media`, `polls`, `poll_options`, `poll_votes`, `post_likes`, `comments`, `comment_likes` and `bookmarks`. Verify RLS and ownership for each workflow before wiring both clients.
3. **Stories.** Complete in-app story viewing and replies using `stories` and `story_views`, plus private Storage signed URLs.
4. **Messaging.** Build the inbox and conversation search, then attachments/reactions/realtime using `dm_threads`, `dm_participants`, `direct_messages` and `message_reactions`.
5. **Explore, profiles, servers and notifications.** Fill each missing interaction against the existing Supabase schema.
6. **Migration and cutover.** Inventory all Firestore mutations and nested records, export/transform/import idempotently, reconcile counts and media, then test cross-client behavior with at least two accounts and RLS isolation before any production switch.

## Acceptance gate

A feature is not complete because its screen exists. It must have a working Supabase data path, correct loading/empty/error states, correct ownership/RLS, no inert controls, and a verified web-to-Android round trip using the same account. Run web typecheck/build and Android APK CI after each focused implementation slice, then test on a physical device.
