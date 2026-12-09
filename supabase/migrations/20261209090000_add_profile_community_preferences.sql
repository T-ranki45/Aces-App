alter table public.profiles
  add column if not exists preference text not null default 'Gaming',
  add column if not exists preference_enabled boolean not null default true,
  add column if not exists preference_joined_at timestamptz not null default now();

alter table public.profiles
  add constraint profiles_preference_allowed
  check (preference = any (array['Gaming','Developers','Crypto','Novels & Study','Latest News']));

grant update (preference, preference_enabled) on table public.profiles to authenticated;

create or replace function public.enforce_profile_preference_cooldown()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.preference is distinct from old.preference then
    if old.preference_joined_at > now() - interval '30 days' then
      raise exception 'Your community can be changed again after the 30-day membership period.';
    end if;
    new.preference_joined_at := now();
  else
    new.preference_joined_at := old.preference_joined_at;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_preference_cooldown on public.profiles;
create trigger profiles_preference_cooldown
before update of preference, preference_enabled on public.profiles
for each row execute function public.enforce_profile_preference_cooldown();
