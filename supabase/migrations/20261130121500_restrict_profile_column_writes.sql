-- Prevent clients from bypassing the username reservation RPC.
-- Profile creation is handled by the existing auth.users trigger.

revoke insert on table public.profiles from authenticated;
revoke update on table public.profiles from authenticated;
grant update (display_name, bio, avatar_path, banner_path)
  on table public.profiles to authenticated;
