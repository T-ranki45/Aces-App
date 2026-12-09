-- Enforce the 30-day preference lock and release the old hub when a member changes worlds.
create or replace function public.enforce_profile_preference_cooldown()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.preference is distinct from old.preference then
    if old.preference_joined_at is not null
       and old.preference_joined_at > now() - interval '30 days' then
      raise exception 'Your community can be changed again after the 30-day membership period.';
    end if;

    new.preference_joined_at := now();

    delete from public.server_members sm
    using public.servers s
    where sm.server_id = s.id
      and sm.user_id = old.id
      and s.community_key is not null
      and s.community_key is distinct from new.preference;
  else
    new.preference_joined_at := old.preference_joined_at;
  end if;
  return new;
end;
$$;
