# Aces Network — Native/Web parity tracker

**Working branch:** feat/native-android-foundation  
**Reference client:** Existing React + Vite app in the repository root  
**Native client:** Kotlin + Jetpack Compose in android/  
**Target:** Same product identity, information architecture and user-visible capabilities on both platforms. Native Android may use platform-appropriate controls, but must not omit web features or substitute inert controls.

## Rules

- Treat the web implementation as the source of truth for existing product behavior and visual identity.
- Reuse the shared visual language: near-black surfaces, zinc text/borders, purple/indigo accents, rounded cards, subtle gradients and restrained glow.
- Every Android control must perform its advertised action. Do not ship decorative buttons that look interactive.
- A feature is not complete until its data path, loading/empty/error states, authorization behavior and real-device flow have been tested.
- Keep Firebase active until the web and Android clients are both migrated and data/auth migration is validated. Do not dual-write production data.
- Keep Android implementation under android/; do not alter unrelated projects or the existing Ace_Edu project.

## Backend inventory

- Supabase project Aces-Network is active and healthy.
- Android build configuration points to the project's URL and client-safe publishable key through android/local.properties.example; never use a service-role key in the app.
- The live database currently contains 23 public application tables. Row Level Security is enabled on all 23.
- Four private Storage buckets are configured: aces-avatars, aces-post-media, aces-story-media and aces-dm-media. Storage object policies scope uploads to the authenticated user's folder and shared reads to the relevant relationship.
- Android repositories are wired for Supabase Auth, profiles, feed posts, likes, comments, bookmarks, follows, servers, memberships, channels, channel messages, reactions, direct messages, notifications, stories and media storage.
- The web client still uses Firebase Auth/Firestore for its existing app state. Its optional Supabase client is not yet the active data source. Web-to-native shared-data parity is therefore **not complete**.

## Progress

| Area | Web reference | Native status | Remaining work |
|---|---|---|---|
| App chrome | Navbar, Sidebar, MobileNav | In progress | Exact tab set, responsive navigation, search, profile switcher, unread badges and create-post FAB |
| Design system | src/index.css and Tailwind classes | Shared palette and surfaces applied to core screens | Typography/spacing parity, pressed/disabled states, light/dark behavior and final visual QA |
| Authentication | AuthView | Email/password sign-in, sign-up and password reset wired to Supabase | Email verification UX, Google OAuth, username login, profile bootstrap and account lifecycle parity |
| Home/feed | HomeView, StoryTray, PostCard, PostComposerModal | Supabase feed, text and image posts, private media upload/rendering, poll creation/voting/results, likes, comments and bookmarks; in-app story viewer; For You and Following filters | Code posts, share links, menus, media galleries and realtime refresh |
| Friends / discovery | ExploreView | Redesigned as Add Friends: live profile search, Discover/Following filters, follow/unfollow actions, dismiss suggestions and native share-sheet invites | Contact matching, QR friend cards, mutual-friend ranking and deep-link invite URLs |
| Servers | ServersView | Supabase server discovery, join, channels and channel messaging wired | Create/manage channels, realtime, reactions, attachments and moderation |
| Direct messages | MessagesView | Supabase thread creation, participant-scoped inbox, latest-message previews, inbox search by name/username/message, unread badges, automatic 4-second open-chat refresh and 12-second inbox refresh | True Supabase push realtime, media, reactions and delivery state |
| Profile | ProfileView, ProfileSwitcherModal | Supabase profile load/update and sign-out wired; avatar and banner pickers upload to private storage, persist owned object paths and render signed media URLs; follower/following counts open live member lists; profile displays the account's latest posts with signed media previews | Badges, profile switching and account settings |
| Notifications | Web notification affordances | Supabase-backed notification list and mark-read panel added | Actor context, deep links, realtime updates and push-token lifecycle |
| Installation/update | InstallAppModal | Debug APK workflow and update foundation exist | Latest APK build verification, release signing continuity, update recovery and real-device installation test |

## Recent native implementation

- Added AcesDesignTokens.kt with shared dark surfaces, semantic text colours, borders and purple/indigo accents.
- Rebuilt the native feed hierarchy around the web HomeView: community eyebrow, “Your daily pulse”, stories, composer, filters and post cards.
- Connected story creation to the private story-media bucket and story records; story viewing now runs in-app with signed private media URLs, timed progress, pause/resume, tap-to-navigate, previous/next story navigation, view recording and back/close handling.
- Added a working native **Following** feed filter backed by the authenticated user's `follows` rows, with a dedicated empty state when the user follows nobody or their followed creators have not posted.
- Added Android image-post creation: photo picker, local preview, remove/change actions, upload to the private `aces-post-media` bucket, `posts` + `post_media` persistence, and signed-URL rendering in feed cards.
- Added native poll composer with 2–6 distinct options, persisted to `posts`, `polls` and `poll_options`; feed cards load vote totals and the signed-in user's selection, display result bars after voting, and allow a user to change their vote.
- Connected the notification panel to the recipient-scoped notifications table and mark-read operation.
- Updated auth, profile and messaging screens to use the shared ACES palette.
- Added profile avatar and cover image selection, 5 MB image validation, uploads to the private `aces-avatars` bucket, profile-path persistence and signed-URL rendering. The profile screen is vertically scrollable for smaller devices. Follower and following lists load linked member profiles from Supabase.
- Added an author-scoped feed query and a native profile activity section that displays the user's latest 30 posts, media previews, like totals and comment totals.
- Redesigned Explore as a dedicated Add Friends discovery screen with searchable profiles, Discover/Following filters, real Supabase follow/unfollow actions, dismissible suggestions and Android share-sheet invitations. Navigation label is now Friends. Added a dedicated `friend_requests` table with sender/recipient-scoped RLS, pending-pair uniqueness, recipient-only response permissions and response timestamps. Android now sends requests, displays an Added Me inbox preview, accepts/declines requests, lists accepted Friends and lets either party end an accepted friendship. Ending a friendship marks the accepted request cancelled; it does not alter the separate follow graph.
- Fixed the Compose border import and Supabase Kotlin Storage upload call identified by CI.
- Kept the web source and Firebase implementation intact. No Ace_Edu files were touched.

## Known gaps

- The Following feed filter is implemented; other feed filters such as VIP still need a trusted VIP/verification source in the schema.
- Add Friends now has Discover, Following and Friends filters. Accepted requests populate the Friends list; removing a friend closes the accepted relationship without silently changing follows.
- Code posts, comment likes and post sharing are not yet complete in the native UI.
- The native messages screen now has a participant-scoped recent conversation list, latest-message previews, local inbox search, unread badges derived from `last_read_at`, and automatic polling while the inbox/chat is open. True Supabase Realtime subscriptions remain.
- Story media is displayed in an in-app viewer; story replies and reaction interactions still need implementation.
- Push delivery and device-token registration are not yet wired.
- Web still uses Firebase while Android uses Supabase. A shared-backend cutover and any existing-data migration are separate work and must be validated before switching the website.
- The latest native changes must pass the Android APK workflow before being considered build-verified.

## Acceptance gate

The app is not parity-complete until every row above is implemented and tested against the web behavior, the same account sees the same data on both clients, RLS prevents cross-user access, and both web production build and Android release build pass. A successful CI build is not a substitute for installing and testing on a physical Android device.
