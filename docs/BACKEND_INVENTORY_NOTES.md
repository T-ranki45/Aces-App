# Aces Network — Backend Inventory Notes

**Branch:** `feat/native-android-foundation`  
**Supabase project:** `qtyurhbgakpgykhythds`  
**Scope:** Read-only inspection; no production auth cutover or data deletion performed.

## Verified `public.profiles` schema

| Column | Type | Nullable | Default |
|---|---|---:|---|
| `id` | uuid | no | none |
| `username` | text | yes | none |
| `display_name` | text | no | empty string |
| `bio` | text | no | empty string |
| `avatar_path` | text | yes | none |
| `banner_path` | text | yes | none |
| `created_at` | timestamptz | no | now() |
| `updated_at` | timestamptz | no | now() |

Constraints:
- `id` is the primary key and references `auth.users(id)` with `ON DELETE CASCADE`.
- `username` is unique when non-null.
- Username format is limited to 3–24 ASCII letters, digits or underscores.
- Indexes exist for the primary key and unique username.

Current RLS policies:
- Authenticated users can select profiles.
- Authenticated users can update only the row where `id = auth.uid()`.
- No profile INSERT policy was found.
- No profile-creation trigger was found in the inspected trigger/function inventory.

**Implementation implication:** the current client-side profile update helper cannot provision a first profile by itself. Profile creation needs a trusted server-side signup trigger or a narrowly scoped server-side provisioning path. Do not weaken RLS with a broad client INSERT policy.

## Firebase source inventory — confirmed so far

The current web app still treats Firebase as the active auth and data provider. The AppContext subscribes in realtime to:
- `users`
- `posts`
- `stories`
- `channelMessages`
- `directMessages`
- `follows`

It also performs writes/deletes against those collections and uses a Firestore transaction for user/profile creation. Username lookup is performed against the `usernames` collection in both AppContext and AuthView.

Observed behavior includes:
- Firebase auth session listener checks email verification for password accounts.
- A signed-in account without a Firestore `users/{uid}` profile is routed to profile setup.
- Profile creation writes both a `users/{uid}` record and a normalized `usernames/{handle}` reservation in a transaction.
- Login accepts an email or username; username login resolves the handle document to a Firebase UID.
- Email verification and password reset are Firebase-managed.
- User deletion removes the username reservation, user document and related posts/stories/follows in separate operations.
- Feed, stories, channel messages, DMs and follows are subscribed to separately.
- Some state is cached in browser localStorage; it is not a substitute for canonical database data.

The source inventory is not complete yet. Nested fields, every mutation payload, media upload locations, server/channel ownership, and the complete account-deletion semantics still need mapping before a data migration is safe.

## Build verification update

- Android debug APK workflow run **46320433456** completed successfully, including APK output verification and artifact upload.
- Web typecheck/production build workflow run **46383894057** completed successfully.
- These CI results verify builds only. They do not prove cross-client auth, RLS isolation, data migration, or feature parity.

## Safety rules

- Keep Firebase active until account migration and data reconciliation are proven.
- Never copy Firebase password hashes into Supabase as if they were reusable credentials.
- Never ship Supabase service-role/secret keys in web or Android clients.
- Do not add a broad profile INSERT policy to solve profile provisioning.
- Do not delete or mutate Firebase records as part of a trial migration.
- Test RLS using at least two distinct test users before exposing any private messaging data.
