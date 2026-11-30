# Aces Network security and integration audit — 2026-11-30

Scope: read-only review of the connected Supabase project and the `feat/native-android-foundation` branch of `T-ranki45/Aces-App`. No production database policies or Auth settings were changed during this review.

## Confirmed baseline

- The 23 tables in the exposed `public` schema have RLS enabled.
- Four private Storage buckets exist: `aces-avatars`, `aces-post-media`, `aces-story-media`, and `aces-dm-media`.
- Storage currently has owner-folder-only SELECT/INSERT/UPDATE/DELETE policies. This prevents a user from directly reading another user's media, even when the related profile/post/story/message is visible to them.
- The Auth trigger `auth.on_auth_user_created` already creates a profile. Do not add a duplicate profile-creation trigger.
- The poll-vote insert policy now checks that the chosen option belongs to the submitted poll (migration `20261130000000_fix_poll_vote_option_integrity.sql`).
- Supabase Security Advisor currently reports `auth_leaked_password_protection` as disabled.

## Findings requiring design decisions or implementation

### High — Direct-message thread creation is not exposed safely yet

The current policies on `dm_threads` and `dm_participants` are SELECT-only. There are no authenticated INSERT policies for either table, so a client cannot safely create a new thread and its participants using ordinary table writes. Do not solve this by adding broad self-insert policies: a caller could create a thread with arbitrary participants or manipulate membership. Implement a narrowly scoped database operation that authenticates the caller, validates the other participant, creates/reuses a two-person thread atomically, and inserts only the permitted participant rows. Then test attempts to add a third party and read another user's thread.

### High — Shared media is currently unreadable across accounts

All four Storage buckets are private, and the current SELECT policy permits reads only when the first object path segment equals the caller's UID. That blocks normal cross-user rendering of avatars, post media, stories, and DM attachments. Do not make the buckets public as a shortcut. Implement per-bucket read authorization tied to the corresponding visible database record (including post visibility/follow rules, story expiry/visibility, and DM thread participation), or use short-lived signed URLs issued only after equivalent authorization. Keep writes/deletes restricted to the owner's UID folder and validate that the metadata path belongs to the caller.

### High — Story visibility is broader than the social graph

The `stories_select_active` policy currently allows every authenticated user to read every unexpired story. The post visibility model already distinguishes public posts, authors, and followed authors, but stories do not. Decide the intended story audience and align the policy with it before launch. If stories are intended to be follower-only, the current policy is too broad. Do not change this until the intended audience is confirmed against the product UX.

### Medium — Username updates bypass a reservation workflow

`src/lib/sharedProfile.ts` updates `profiles.username` directly. The unique constraint prevents duplicate values, but this does not provide a complete username reservation contract (normalization, format validation, consistent errors, and any reserved-name rules). Replace direct username writes with a race-safe database function and keep ordinary profile edits separate. Test concurrent attempts to claim the same username.

### Medium — DM participant read-state cannot currently be updated

`dm_participants` has a SELECT policy only. The app will need a narrowly scoped update operation for a participant to update only their own `last_read_at`; avoid allowing changes to `thread_id` or `user_id`.

### Medium — Dependency lockfile is stale

`package.json` includes `@supabase/supabase-js` (`^2.57.4`), but the root workspace dependency list in `bun.lock` does not include it. Regenerate the lockfile using the repository's Bun version, then run a frozen-lockfile install, lint, tests, and build. Do not hand-edit lockfile package metadata.

## Positive controls observed

- Post and comment visibility policies check the related post's visibility and deletion state.
- Direct-message reads and message writes are participant-scoped; message inserts also require the sender to be the authenticated user.
- Server channel reads/writes check membership and administrative roles through private helper functions.
- Server self-join is limited to discoverable servers and forces the inserted role to `member`.
- User profile updates are restricted to the row owner.
- The poll-vote integrity policy checks both `option_id` and `poll_id`.

## Auth hardening

Enable Supabase leaked-password protection in the Auth password security settings before public signup. This checks candidate passwords against known compromised-password data. After enabling, test signup, password change, and reset flows. The current advisor warning is the only Auth security advisor finding observed in this run.

## Release gates still outstanding

1. Review every RLS policy against real product access requirements; test with two or more separate authenticated users and an unauthenticated client.
2. Implement safe DM thread creation and participant read-state updates.
3. Implement cross-user media reads without making private buckets public.
4. Decide and enforce story audience rules.
5. Implement atomic username reservation.
6. Regenerate and verify the Bun lockfile.
7. Test poll-vote cross-poll tampering, follow visibility, server membership escalation, DM IDOR, storage path traversal/ownership, and account deletion/session revocation.
8. Review Firebase Security Rules and Google API-key restrictions while Firebase remains active.
9. Run Supabase Security Advisor again after changes and retain evidence of successful tests.

This document is an engineering review, not a claim that the application is production-secure.

## Follow-up implementation — 30 November 2026

The following hardening changes were applied to the connected Supabase project and committed as migrations:

- Username mutation now runs through a narrow function in the non-exposed `private` schema. The exposed `public.set_my_username(text)` RPC is `SECURITY INVOKER`; it delegates to the private function. The case-insensitive unique index remains in place.
- Direct-message creation now uses `public.create_or_get_dm_thread(uuid)`, a `SECURITY INVOKER` RPC delegating to a private, authenticated-only implementation. The implementation rejects unauthenticated calls, self-DMs, and unknown profile IDs; it serializes concurrent requests for the same pair and reuses an existing two-person thread.
- DM read receipts can be updated only on the caller's own participant row, and only the `last_read_at` column is granted for authenticated updates. Participant identity columns remain non-updatable.

Verification performed:
- Authenticated role can execute the two public RPCs; anon cannot.
- Authenticated role can update `dm_participants.last_read_at`, but cannot update `user_id`.
- Security Advisor no longer reports an exposed SECURITY DEFINER function. The remaining warning is disabled leaked-password protection in Supabase Auth.
- A real two-account DM creation/read-receipt integration test remains outstanding because the project currently has only one profile. Do not treat DM creation as fully end-to-end tested until a second test account is available.
