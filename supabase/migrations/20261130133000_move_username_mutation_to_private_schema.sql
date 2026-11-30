-- Keep privileged username mutation in the non-exposed private schema.
-- The exposed RPC is SECURITY INVOKER and delegates only to this narrow function.

create or replace function private.set_my_username(p_username text)
returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_user_id uuid := auth.uid();
  v_username text := lower(btrim(coalesce(p_username, '')));
  v_profile public.profiles;
begin
  if v_user_id is null then
    raise exception 'Authentication required.' using errcode = '28000';
  end if;
  if v_username !~ '^[a-z0-9_]{3,24}$' then
    raise exception 'Username must be 3-24 characters and use only letters, numbers, or underscores.'
      using errcode = '22023';
  end if;

  update public.profiles
     set username = v_username, updated_at = now()
   where id = v_user_id
   returning * into v_profile;

  if not found then
    raise exception 'Profile not found.' using errcode = 'P0002';
  end if;
  return v_profile;
exception
  when unique_violation then
    raise exception 'That username is already taken.' using errcode = '23505';
end;
$$;
revoke all on function private.set_my_username(text) from public;
revoke all on function private.set_my_username(text) from anon;
grant execute on function private.set_my_username(text) to authenticated;

create or replace function public.set_my_username(p_username text)
returns public.profiles
language sql
security invoker
set search_path = ''
as $$
  select private.set_my_username(p_username);
$$;
revoke all on function public.set_my_username(text) from public;
revoke all on function public.set_my_username(text) from anon;
grant execute on function public.set_my_username(text) to authenticated;
