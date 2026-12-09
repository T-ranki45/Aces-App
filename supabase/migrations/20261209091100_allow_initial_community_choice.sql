-- Existing members with the original default community should be able to make their first choice.
alter table public.profiles alter column preference_joined_at drop not null;
alter table public.profiles alter column preference_joined_at drop default;
update public.profiles set preference_joined_at = null where preference = 'Gaming';
