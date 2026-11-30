# Aces Network — Design Handoff & Feature Parity Matrix

**Branch:** `feat/native-android-foundation`  
**Purpose:** Give the design phase a stable product map without claiming the Firebase-to-Supabase migration is complete.

## Design can begin

The existing React app remains the visual/product reference. The native Android shell exists and the web and Android projects have Supabase client foundations. The Supabase schema already contains the major social-network entities. The design phase can now proceed against the screen and data contracts below while backend parity work continues.

## Product areas and design targets

| Area | Existing web surface | Android target | Data domain |
|---|---|---|---|
| Authentication | `AuthView` | Auth screens | Supabase Auth + profiles |
| Home / Pulse feed | `HomeView`, `PostCard`, `PostComposerModal` | Home tab | posts, post_media, post_likes, comments, polls, bookmarks |
| Stories | `StoryTray`, `StoryModal` | Home story rail | stories, story_views |
| Explore | `ExploreView` | Explore tab | profiles, posts, servers |
| Servers | `ServersView` | Servers tab | servers, server_members, channels, channel_messages, message_reactions |
| Messages | `MessagesView` | Messages tab | dm_threads, dm_participants, direct_messages |
| Profile | `ProfileView`, `ProfileSwitcherModal` | Profile tab | profiles, follows, device_tokens |
| Notifications | Existing context/UI affordances | Notifications surface | notifications |
| Installation / updates | `InstallAppModal` | APK update flow | GitHub Releases metadata (not yet implemented) |

## Current Firebase behavior that must be preserved or intentionally redesigned

### Authentication
- Email/password signup and login.
- Email verification gate for password accounts.
- Google OAuth.
- Login and password-reset lookup by username as well as email.
- Profile setup after Google OAuth or when a user profile is missing.
- Account deletion currently performs multiple separate Firestore deletes and then attempts Firebase Auth deletion.

### Feed and engagement
- Posts contain denormalized author display fields, content, optional media/code/poll data, tags, timestamps, engagement counts and embedded comments.
- Likes and bookmarks are currently written as flags/counts on the post document. This is not safe for multi-user shared state and must be moved to per-user relation rows.
- Comments and comment likes are embedded in post documents. The Supabase schema has normalized `comments` and `comment_likes` tables.
- Poll choices/votes are embedded in the post document today. Supabase has normalized `polls`, `poll_options` and `poll_votes`.
- The Supabase poll-vote insert policy was corrected to require the selected option to belong to the specified poll and the voter to be the authenticated user.

### Stories
- Current story records duplicate author display data, media URL, caption, media type, read state and view count.
- Supabase stores story owner, object path, caption, created/expiry timestamps, with individual story views in `story_views`.

### Servers and chat
- Current channel messages carry duplicated sender details, body, timestamp, optional code/signal/media and embedded reaction arrays.
- Supabase has normalized servers, memberships, channels, channel messages and message reactions.
- Server/channel discovery, role permissions, unread counters and message editing/deletion need UI and policy parity review.

### Direct messages
- Current DM records contain thread ID, sender, receiver, body, timestamp, optional media, delivery status and embedded reactions.
- Supabase has DM threads, participants, direct messages and message reactions.
- Read receipts, delivery state, attachment access and conversation creation must be verified before shipping.

## Supabase schema already present

The current public schema includes:
- `profiles`, `follows`
- `posts`, `post_media`, `post_likes`, `comments`, `comment_likes`, `bookmarks`
- `polls`, `poll_options`, `poll_votes`
- `stories`, `story_views`
- `servers`, `server_members`, `channels`, `channel_messages`
- `dm_threads`, `dm_participants`, `direct_messages`
- `message_reactions`, `notifications`, `device_tokens`

Four private Storage buckets are configured: `aces-avatars`, `aces-post-media`, `aces-story-media`, `aces-dm-media`. Current storage policies scope objects to a user's own UID folder. Media must be delivered through an authenticated or signed-URL design, not by treating object paths as public URLs.

## Important product/data-contract decisions for design

1. Keep profile identity separate from display badges and computed follower counts.
2. Treat likes, bookmarks, votes, comments and reactions as per-user relational records; do not design around a single mutable count/flag as the source of truth.
3. Design empty, loading, offline, permission-denied and retry states for every live-data surface.
4. Show clear media upload progress, retry and upload-failure states.
5. For DMs, design participant-only conversation states, read state and unavailable attachment states.
6. For servers, design role-aware controls (owner/admin/moderator/member) and membership-gated channels.
7. Avoid promising delivery/read receipts until the backend contract is implemented and tested.
8. Design username selection around 3–24 ASCII letters, digits and underscores; uniqueness is enforced by the database, not a frontend pre-check alone.

## Known backend blockers before production launch

- Firebase remains the active web authentication and data provider; Supabase Auth is not yet wired into the existing web auth flow.
- The Android app has a native shell and Supabase auth/feed foundations, but most tabs remain placeholders and cross-client parity is not complete.
- Existing Firebase account migration requires an explicit verified-email/password reset or account-linking plan. Firebase password hashes cannot simply be copied into Supabase.
- The full Firebase source inventory is not yet complete, including all nested payload fields, legacy seeded/demo entities, media uploads, deletion side effects and server/channel seed data.
- Review all table RLS policies, not just whether RLS is enabled. Poll vote option integrity has been fixed; remaining policies still need adversarial tests with at least two users.
- Enable Supabase leaked-password protection before public launch.
- Verify private Storage upload/download rules for every bucket and decide how recipients can access shared media.
- Implement and test realtime subscriptions and transaction-safe engagement actions before replacing Firestore.
- Add a real APK release/update workflow; GitHub Releases distribution and in-app update prompting are not yet implemented.
- Refresh and commit the Bun lockfile with the actual Bun toolchain; the successful web CI run is a build verification, not proof that the committed lockfile is current.

## Release gates

Do not switch production traffic away from Firebase until:
- a test account can sign up, verify, sign in and reset password using Supabase on web and Android;
- the same account sees the same profile and feed on both clients;
- two-user RLS tests prove private DMs, storage, follows and server membership boundaries;
- posts, media, comments, likes, bookmarks, polls, stories, reactions and notifications pass create/read/update/delete tests;
- a dry-run Firebase import has reconciliation counts and a rollback plan;
- the app can recover from network loss and expired sessions without data loss.

## Build status reference

Most recent observed successful workflows:
- Web typecheck and production build: run `46383894057`.
- Android debug APK build: run `46320433456`.

These were successful for the commits they built; rerun CI after subsequent source changes.
