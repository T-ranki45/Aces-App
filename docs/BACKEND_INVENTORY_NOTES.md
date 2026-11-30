# Aces Network — Backend Inventory Notes

**Branch:** `feat/native-android-foundation`  
**Supabase project:** `qtyurhbgakpgykhythds`  
**Scope:** Read-only inspection plus documentation. No auth cutover, user deletion, or data migration performed.

## Verified profile schema

`public.profiles` contains:
- `id uuid` — primary key, FK to `auth.users(id)` with `ON DELETE CASCADE`
- `username text NULL` — unique; when present must match 3–24 letters, digits or underscores
- `display_name text NOT NULL DEFAULT ''`
- `bio text NOT NULL DEFAULT ''`
- `avatar_path text NULL`
- `banner_path text NULL`
- `created_at`, `updated_at` — timestamptz defaults

RLS:
- Authenticated users can read profiles.
- Authenticated users can update only their own row.
- There is no client-facing profile INSERT policy. That is intentional and should not be replaced with a broad insert policy.

## Correction: profile provisioning trigger already exists

A deeper inspection found an existing auth trigger that was missed by the initial trigger search:

- Trigger: `auth.on_auth_user_created`
- Event: after insert on `auth.users`
- Function: `private.handle_new_user()`
- Function is `SECURITY DEFINER` and sets an empty search_path.
- It inserts `public.profiles(id, display_name)`, deriving display name from auth metadata `name`, then the email prefix, and does nothing on profile ID conflict.

The project currently has one Auth user and one matching profile row. This confirms profile provisioning is present; do not create a second trigger or alter this function without a specific requirement. The trigger does not set a username, so username setup/reservation still needs a secure, race-safe flow.

## Current Auth + profile helper compatibility

The web helper `src/lib/sharedProfile.ts` reads and updates the signed-in Supabase user's profile. Its field mapping matches the inspected columns. It is intentionally not wired into Firebase's active login flow.

Potential follow-up before production:
- Validate username normalization consistently with the database check.
- Handle unique-username conflicts with a user-friendly message.
- Ensure username reservation and profile update are atomic; a simple availability pre-check is not sufficient.
- Confirm the trigger's metadata keys match the final signup form before the Supabase auth cutover.

## Firebase source inventory — confirmed

The web app still actively uses Firebase Auth and Firestore. `src/context/AppContext.tsx` subscribes to:
- `users`
- `posts`
- `stories`
- `channelMessages`
- `directMessages`
- `follows`

Username availability and username-to-email login resolution use a separate `usernames` collection.

Observed auth/profile behavior:
- Password accounts must verify their email before normal authenticated access.
- Google OAuth is supported.
- Signup creates a Firebase Auth user, sends verification email, updates Firebase display name, then transactionally reserves the normalized username and creates `users/{uid}`.
- Login accepts email or username; username lookup resolves Firebase UID, then reads the user record to obtain email.
- Password reset is Firebase-managed.
- A signed-in account missing a Firestore profile is routed to profile setup.
- User deletion removes username/user records and separately removes related posts, stories and follows. This is multi-step and not a single atomic delete.
- Browser localStorage caches users, posts, stories, channel chat and DMs. It must not be treated as the canonical data source during migration.

The source inventory remains incomplete: inspect every mutation payload, nested fields, comments/reactions/bookmarks/polls, server/channel seed data, media upload path, and deletion side effect before any import or cutover.

## Shared schema and storage observations

The Supabase project contains the social data tables for profiles, follows, posts, post media, likes, comments, comment likes, bookmarks, polls/options/votes, stories/views, servers/members/channels/messages, DM threads/participants/messages, message reactions, notifications and device tokens.

All inspected public tables have RLS enabled. This alone does not prove policies are correct.

Four private Storage buckets exist: `aces-avatars`, `aces-post-media`, `aces-story-media`, and `aces-dm-media`. They are configured as private. Current object policies restrict access to a user's own UID folder. This is safe as a starting point but means shared/public media delivery requires a deliberate signed-URL or policy design; do not assume stored paths are public URLs.

### RLS review item — fixed

The original `poll_votes_insert_self` policy contained a tautological comparison equivalent to `o.poll_id = o.poll_id`, so it did not prove that the selected option belonged to the poll ID in the vote row. This was corrected in Supabase migration `20261130085359` (`fix_poll_vote_option_integrity`). The policy now requires `option_row.id = poll_votes.option_id` and `option_row.poll_id = poll_votes.poll_id`, in addition to `user_id = auth.uid()`. The exact migration is committed at `supabase/migrations/20261130000000_fix_poll_vote_option_integrity.sql`.

Still required before launch: test the policy using two authenticated users and deliberately mismatched poll/option IDs.

## Security advisor

Supabase currently reports `auth_leaked_password_protection` as a warning because leaked-password protection is disabled. Enable this in Auth security settings before public launch. It was not changed during this inspection.

## Build verification

- Android debug APK workflow run **46320433456** completed successfully.
- Web typecheck/production build workflow run **46383894057** completed successfully.
- These CI results verify compilation/build only, not live shared authentication, RLS isolation, data migration, or feature parity.

## Safety rules

- Keep Firebase active until account migration and data reconciliation are proven.
- Never copy Firebase password hashes into Supabase as if they were reusable credentials.
- Never ship Supabase service-role/secret keys in web or Android clients.
- Do not create a duplicate auth profile trigger.
- Do not weaken RLS with broad client INSERT policies.
- Do not delete or mutate Firebase records during a trial migration.
- Test RLS with at least two distinct test users before exposing private messaging or poll voting.
