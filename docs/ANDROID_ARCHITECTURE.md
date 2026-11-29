# Aces Network — Native Android Architecture

**Status:** Architecture proposal  
**Target:** Native Android companion application  
**Stack:** Kotlin, Jetpack Compose, Supabase  
**Existing web app:** React 19 + TypeScript + Vite  
**Existing web backend:** Firebase Authentication + Cloud Firestore  
**Branch:** `feat/native-android-foundation`

## 1. Repository findings

The existing application is a social/community product branded Aces Network. The native app must complement it; it must not replace or overwrite the web client.

Verified from the current `main` branch:

- React 19, TypeScript, Vite, Tailwind CSS v4, Motion and Lucide React.
- Firebase Authentication (email/password, Google sign-in, email verification and password reset).
- Cloud Firestore realtime listeners and writes.
- Google Gemini integration dependency (`@google/genai`).
- Core views: Home/feed, Servers, Explore, Messages and Profile.
- UI overlays: story viewer, post composer, profile switcher, install-app modal and toast notifications.
- Feed capabilities: stories, posts, media, polls, code snippets, likes, comments, bookmarks and filters.
- Community capabilities: servers, channels, channel messages, reactions and crypto-signal-shaped message payloads.
- Social graph: profiles, follows, profile discovery and direct-message threads.
- Mobile navigation includes a draggable create-post floating action button.
- PWA metadata and service-worker registration exist in `index.html`.

Important source files inspected:

- `src/App.tsx`
- `src/context/AppContext.tsx`
- `src/types.ts`
- `src/lib/firebase.ts`
- `src/components/AuthView.tsx`
- `src/components/HomeView.tsx`
- `src/components/ServersView.tsx`
- `src/components/MessagesView.tsx`
- `src/components/ExploreView.tsx`
- `src/components/ProfileView.tsx`
- `src/data/seedData.ts`
- `firestore.rules`
- `package.json`

The current web app uses Firebase. Supabase is not currently configured in the inspected application files. This is a backend migration, not simply an Android UI port.

## 2. Non-negotiable preservation rules

1. Keep the current web app working and retain its root Vite scripts and dependencies.
2. Put the Android project in a separate `android/` directory with its own Gradle settings.
3. Do not replace or rename existing React source files.
4. Do not point Android at production data until the Supabase schema, auth flow, access policies and migration are tested.
5. Do not silently discard Firebase users, posts, stories, messages, follows or media.
6. Keep feature parity tracked explicitly; do not mark a feature complete until its behavior is implemented and tested on Android.
7. Use migrations and reversible rollout steps for backend changes.

## 3. Backend decision and migration strategy

The requested target backend is Supabase, while the existing web app currently depends on Firebase Auth and Firestore. If Android alone uses Supabase, the web and Android apps will have separate accounts and data. That would break the expected shared Aces Network experience.

**Recommended target:** Supabase becomes the shared backend for both clients, but migration is staged.

- Phase A: Build Android against a development Supabase project/schema and synthetic test data.
- Phase B: Implement and test Supabase equivalents for the web app behind an adapter boundary; do not remove Firebase yet.
- Phase C: Export and transform Firebase data, validate record counts and relationships, and import into Supabase.
- Phase D: Cut over web and Android clients together after authentication, permissions, media and realtime behavior pass acceptance tests.
- Phase E: Keep Firebase read-only for a defined rollback window, then retire it only after verified sign-off.

Do not dual-write production records to Firebase and Supabase without an idempotency strategy and reconciliation process.

## 4. Proposed Android architecture

Use a feature-oriented, layered architecture:

- **Presentation:** Compose screens, reusable components, navigation and ViewModels.
- **Domain:** business models, repository contracts and use cases.
- **Data:** Supabase data sources, DTOs, mappers, repositories and local persistence.
- **Core:** app configuration, session handling, dispatchers, error/result types, media abstractions and design system.

Use unidirectional data flow: Compose UI emits events to ViewModels; ViewModels expose immutable UI state; repositories own data access. Keep Supabase SDK calls out of composables.

### Proposed directory structure

```text
Aces-App/
├── android/
│   ├── settings.gradle.kts
│   ├── build.gradle.kts
│   ├── gradle/libs.versions.toml
│   ├── gradle/wrapper/
│   └── app/
│       ├── build.gradle.kts
│       └── src/
│           ├── main/
│           │   ├── AndroidManifest.xml
│           │   ├── java/com/acesnetwork/
│           │   │   ├── AcesApplication.kt
│           │   │   ├── MainActivity.kt
│           │   │   ├── core/
│           │   │   │   ├── config/
│           │   │   │   ├── common/
│           │   │   │   ├── navigation/
│           │   │   │   ├── network/
│           │   │   │   ├── security/
│           │   │   │   └── ui/
│           │   │   │       ├── components/
│           │   │   │       └── theme/
│           │   │   ├── data/
│           │   │   │   ├── local/
│           │   │   │   ├── remote/supabase/
│           │   │   │   ├── dto/
│           │   │   │   ├── mapper/
│           │   │   │   └── repository/
│           │   │   ├── domain/
│           │   │   │   ├── model/
│           │   │   │   ├── repository/
│           │   │   │   └── usecase/
│           │   │   └── feature/
│           │   │       ├── auth/
│           │   │       ├── feed/
│           │   │       ├── stories/
│           │   │       ├── post/
│           │   │       ├── servers/
│           │   │       ├── chat/
│           │   │       ├── explore/
│           │   │       ├── profile/
│           │   │       └── settings/
│           │   └── res/
│           ├── test/
│           └── androidTest/
├── docs/
│   └── ANDROID_ARCHITECTURE.md
├── src/                  # Existing React web app — preserve
├── package.json          # Existing web scripts — preserve
└── ...
```

## 5. Android dependencies

Pin compatible stable versions centrally in `android/gradle/libs.versions.toml` when the Gradle project is initialized. Candidate libraries:

- Kotlin + Android Gradle Plugin
- Jetpack Compose BOM, Material 3 and Compose UI
- Navigation Compose
- Lifecycle ViewModel Compose
- Kotlin Coroutines
- kotlinx.serialization
- Supabase Kotlin modules: Auth, PostgREST, Realtime and Storage
- Ktor Android client engine
- Room for structured offline cache
- DataStore for small preferences
- Coil Compose for image loading
- Hilt for dependency injection (optional; use consistently if selected)
- JUnit, kotlinx-coroutines-test, Compose UI test and AndroidX test

Avoid adding libraries until a feature requires them. Keep the Android dependency graph independent of the root web `package.json`.

## 6. Supabase data model (initial proposal)

Use UUID primary keys, UTC timestamps, foreign keys, indexes for common lookups and RLS on every user-data table. The exact schema must be validated against all fields and behaviors in `src/types.ts` and the complete Firestore write paths before migration.

| Table | Purpose / key relationships |
|---|---|
| `profiles` | Public profile linked 1:1 to `auth.users`; handle, display name, avatar, bio and preferences |
| `usernames` | Unique normalized handle reservation; owner references auth user |
| `follows` | follower_id and following_id both reference profiles; unique pair |
| `posts` | author_id, content, category, timestamps and optional media |
| `post_media` | Media metadata and storage object path for a post |
| `post_likes` | Unique (post_id, user_id) |
| `comments` | Post comments, author and parent post |
| `comment_likes` | Unique (comment_id, user_id) |
| `bookmarks` | Unique (post_id, user_id) |
| `polls`, `poll_options`, `poll_votes` | Poll definition and one vote per user per poll |
| `stories` | Author, media object path, caption, expiry and creation time |
| `story_views` | Unique (story_id, viewer_id) |
| `servers` | Community definitions |
| `channels` | Server-owned channels |
| `server_members` | Membership and role |
| `channel_messages` | Channel, sender, content and timestamps |
| `message_reactions` | Reactions for channel and direct messages |
| `dm_threads` | Direct-message conversation metadata |
| `dm_participants` | Thread membership; only participants may read |
| `direct_messages` | Thread, sender, content, media path and delivery/read timestamps |
| `notifications` | Recipient, actor, event type and read state |
| `device_tokens` | Per-user push notification tokens, protected from other users |

Use Supabase Storage buckets for avatars, banners, post media and story media. Store object paths in database rows, not base64 image payloads. Validate upload MIME type, file size, ownership and bucket policies.

Do not store computed counters as trusted client-supplied values. Use safe database functions, triggers or server-side aggregation for likes, followers, unread counts and poll totals.

## 7. Security findings requiring remediation

The currently inspected `firestore.rules` file contains broad rules that allow unauthenticated reads or writes for several collections, including posts, stories, channel messages, direct messages and follows. Some delete operations are also insufficiently restricted. This is a serious privacy and integrity concern, especially for direct messages.

Before any production backend cutover:

- Restrict direct-message reads to authenticated thread participants.
- Require authenticated ownership for creating, editing and deleting user-owned content.
- Validate sender identity against the authenticated user, not a client-supplied field.
- Restrict server/channel operations to members with the appropriate role.
- Apply RLS policies and test them with multiple user identities.
- Never ship Supabase service-role credentials in the Android app or web bundle.
- Review Firebase rules and existing data exposure separately; this architecture document does not change those rules.

## 8. Feature parity matrix

| Existing web feature | Native Android destination |
|---|---|
| Email signup, login, verification, reset, Google login | Auth |
| Profile setup and profile editing | Profile |
| Home feed and filters | Feed |
| Stories and story viewer | Stories |
| Post composer, images, polls and code blocks | Post |
| Likes, comments, bookmarks | Feed / Post |
| Servers and channel navigation | Servers |
| Realtime channel chat, reactions and attachments | Chat |
| Direct messages and conversation search | Chat |
| Explore, search and follow suggestions | Explore |
| Profile switcher and user profiles | Profile |
| Notifications | Notifications (new native capability) |
| Draggable post FAB and mobile navigation | Compose navigation shell |

Voice/video call icons and simulated voice-note behavior found in the web UI must not be represented as working native calling until a real media/calling service is designed and implemented.

## 9. Delivery roadmap and acceptance criteria

1. **Baseline and inventory**
   - Record current web build/lint/test status and current main commit.
   - Inventory every Firestore collection, query, write, storage path and auth flow.
   - Capture web screenshots/behavior for feature parity.
2. **Android shell**
   - Add isolated Gradle project under `android/`.
   - Build launch activity, Compose theme, navigation shell and loading/error states.
   - Verify root Vite build remains unchanged.
3. **Supabase foundation**
   - Create development project and versioned SQL migrations.
   - Add profiles, usernames, follows and initial RLS tests.
   - Implement auth/session handling and profile bootstrap.
4. **Core social features**
   - Feed, post creation, likes, comments, bookmarks and explore.
   - Stories and media upload using Storage.
5. **Communities and messaging**
   - Servers, channels, membership, realtime channel messages and reactions.
   - Participant-scoped direct messages and unread/read state.
6. **Cross-client migration**
   - Build web Supabase adapters while retaining Firebase adapter until cutover.
   - Dry-run Firebase export/import and compare counts, IDs, ownership and relationships.
   - Validate auth migration strategy; Firebase passwords cannot simply be copied as plaintext.
7. **Release hardening**
   - Offline cache and retry behavior, accessibility, performance, crash reporting and privacy review.
   - Device testing, signed APK/AAB and staged rollout.

Definition of done: web client still builds; Android assembles; RLS tests prove cross-user isolation; no service-role secret is bundled; all migrated record counts reconcile; and critical flows pass on real devices.

## 10. Immediate next engineering tasks

1. Finish a full audit of Firestore collections and storage usage.
2. Confirm Supabase project availability and choose dev vs production project.
3. Confirm Android package ID and minimum Android version.
4. Initialize the isolated Gradle/Compose project on this feature branch.
5. Add a CI job that builds the web app and Android app independently.

No existing web application files are modified by this architecture proposal.


## 11. Implementation update — 2026-11-29

The separate Supabase project has now been created and is healthy:

- Project: `Aces-Network`
- Project ref: `qtyurhbgakpgykhythds`
- Region: `eu-west-1`
- Project URL: `https://qtyurhbgakpgykhythds.supabase.co`

The initial development schema is live. It contains 23 public tables covering profiles, follows, posts, media metadata, likes, comments, bookmarks, polls, stories, servers, channels, channel messages, direct-message threads/participants/messages, reactions, notifications and device tokens. RLS is enabled on all 23 tables. The schema includes profile bootstrap and server-owner membership triggers, private membership-check helpers, private Storage buckets, explicit authenticated Data API grants, and ownership/participant-scoped policies.

The Supabase security advisor returned no security lints after the initial policy pass. Performance advisor output still includes unused-index notices because the development tables are empty; index usefulness should be reviewed after realistic query patterns and test data exist.

Important implementation boundaries:

- No Firebase data has been copied or modified.
- The existing React web client still uses Firebase.
- No production cutover or dual-write has been enabled.
- Direct-message thread creation is intentionally not exposed to clients yet; it needs a reviewed server-side operation before messaging can be enabled.
- Storage buckets are private and currently restrict object access to the owner's folder. Shared media delivery needs a verified signed-URL/access design.
- Supabase migration history is not yet populated; the live bootstrap was applied directly and must be captured as a reproducible baseline before further production-oriented schema work.
- The Android client now has pinned Supabase Kotlin SDK dependencies, a client provider and an email-auth repository boundary. The authentication screens/session lifecycle are not yet connected.
- The Android project has not been compiled in this environment. The Gradle wrapper is still absent, so Android Studio/CI validation remains required.

The Supabase project is a separate resource. The existing `Ace_Edu` project has not been used or modified.
