# Aces Network — Shared Backend Migration Plan

**Branch:** `feat/native-android-foundation`  
**Target backend:** Supabase project `qtyurhbgakpgykhythds`  
**Rule:** Web and Android must use the same Supabase Auth users and the same Postgres/Storage records.

## Verified current state

- The React/Vite web client currently initializes Firebase Auth and Firestore in `src/lib/firebase.ts`.
- `src/context/AppContext.tsx` owns the web auth listener and most realtime Firestore subscriptions and writes.
- `src/components/AuthView.tsx` directly queries the Firestore `usernames` collection for username availability.
- The native Android client is already configured to use Supabase Auth/Postgres.
- The Supabase development project has 23 public tables, all with RLS enabled. The currently inspected tables report zero rows. This is not evidence that the Firebase project has no user data.
- The existing web authentication includes email/password, Google sign-in, email verification, password reset and profile setup.
- Existing web local storage caches some app state. Local cache data must not be mistaken for canonical shared records.

### Firestore collections discovered in AppContext

- `users`
- `posts`
- `stories`
- `channelMessages`
- `directMessages`
- `follows`

### Firebase Auth operations discovered

- `onAuthStateChanged`
- `signInWithPopup`
- `GoogleAuthProvider`
- `signOut`
- `createUserWithEmailAndPassword`
- `signInWithEmailAndPassword`
- `sendEmailVerification`
- `sendPasswordResetEmail`
- `updateProfile`

## Target architecture

Both clients connect to the same Supabase project using public/publishable client keys:

- Supabase Auth is the single identity provider.
- `auth.users.id` is the stable user ID used by both clients.
- `public.profiles` is the shared profile record.
- Postgres tables are the canonical source for feed, follows, stories, servers, channels, chat, DMs and notifications.
- Supabase Storage stores media; Postgres stores object paths and metadata.
- Realtime subscriptions are scoped by the authenticated user and protected by RLS.
- No service-role or secret key may be shipped in either client.

## Migration sequence

### Stage 0 — Baseline and safety (current)
- Keep Firebase operational.
- Do not change sign-up, sign-in, Firestore writes or existing account records.
- Keep Android and web changes isolated on this feature branch.
- Record schema and feature mappings before implementation.

### Stage 1 — Web Supabase foundation
- Add a pinned `@supabase/supabase-js` dependency and environment-based client configuration.
- Add a backend interface boundary so Firebase remains the active implementation while Supabase adapters are introduced.
- Add typed profile/auth adapters and tests.
- Verify the existing Vite build and lint remain healthy.
- Do not switch the login UI yet.

### Stage 2 — Auth compatibility and account migration
- Choose an account migration strategy before any cutover. Firebase password hashes cannot be treated as plaintext or copied as passwords.
- Decide how existing Firebase users will establish Supabase credentials (for example, verified email + password reset / account linking).
- Preserve unique handles and reconcile collisions before importing profiles.
- Test Google OAuth redirect configuration and email verification/reset flows.
- Do not create duplicate identities for existing users.

### Stage 3 — Data and media migration
- Inventory every Firestore query, write, transaction, subcollection and Storage object path across the entire web source.
- Build a repeatable export/transform/import process with stable ID mapping and idempotency.
- Dry-run import, compare counts and relationships, and validate ownership.
- Migrate media to the correct private/public Supabase Storage buckets and verify signed/public URL behavior.
- Do not enable dual writes without an idempotency and reconciliation plan.

### Stage 4 — Client cutover
- Test RLS with multiple users, including attempts to read another user's DMs and edit another user's records.
- Test web and Android signup/login with the same test account.
- Test profile, feed, reactions, follows, servers, chat, DMs, media and realtime cross-client.
- Switch both clients to Supabase only after acceptance tests pass.
- Keep Firebase available read-only for a rollback period.

### Stage 5 — Hosting and APK delivery
- Deploy the web frontend to a free static host after environment configuration and build verification.
- Publish APK builds as GitHub Releases from CI.
- Add an in-app update checker; Android will still require the user to approve installation.
- Backend content changes will sync without APK releases; native code changes require a new APK.

## Initial schema mapping (to be validated against every source write)

| Web/Firebase concept | Supabase target |
|---|---|
| `users` | `profiles` + `auth.users` |
| `usernames` | `usernames` |
| `follows` | `follows` |
| `posts` | `posts`, `post_media`, `polls`, `poll_options`, `poll_votes` |
| `stories` | `stories`, `story_views` |
| `channelMessages` | `channel_messages` |
| `directMessages` | `dm_threads`, `dm_participants`, `direct_messages` |
| Server/channel data | `servers`, `server_members`, `channels` |
| Message reactions | `message_reactions` |
| Notifications | `notifications` |
| Device registration | `device_tokens` |

This mapping is provisional. It must be checked against all collection references, nested data, transaction code and Storage uploads before migration.

## Release gates

A stage is not complete until:
1. Web build and lint pass.
2. Android build passes.
3. Same test identity signs in on both clients.
4. Cross-client writes are visible on both clients.
5. RLS isolation tests pass for at least two different users.
6. Existing Firebase data is reconciled and a rollback path is documented.
