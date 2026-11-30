-- Secure one-to-one DM creation and participant-owned read receipts.
-- The privileged implementation stays in the non-exposed private schema.
-- The public RPC is SECURITY INVOKER and delegates only after checking auth.uid().

create or replace function private.create_or_get_dm_thread(p_other_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_me uuid := auth.uid();
  v_thread_id uuid;
  v_lock_key text;
begin
  if v_me is null then
    raise exception 'Authentication required.' using errcode = '28000';
  end if;
  if p_other_user_id is null or p_other_user_id = v_me then
    raise exception 'Choose another valid user.' using errcode = '22023';
  end if;
  if not exists (select 1 from public.profiles p where p.id = p_other_user_id) then
    raise exception 'User not found.' using errcode = 'P0002';
  end if;

  v_lock_key := least(v_me::text, p_other_user_id::text) || ':' ||
                greatest(v_me::text, p_other_user_id::text);
  perform pg_advisory_xact_lock(hashtextextended(v_lock_key, 0));

  select t.id into v_thread_id
  from public.dm_threads t
  where (
    select count(*) from public.dm_participants dp where dp.thread_id = t.id
  ) = 2
  and exists (
    select 1 from public.dm_participants dp
    where dp.thread_id = t.id and dp.user_id = v_me
  )
  and exists (
    select 1 from public.dm_participants dp
    where dp.thread_id = t.id and dp.user_id = p_other_user_id
  )
  order by t.created_at
  limit 1;

  if v_thread_id is not null then
    return v_thread_id;
  end if;

  insert into public.dm_threads default values returning id into v_thread_id;
  insert into public.dm_participants (thread_id, user_id)
  values (v_thread_id, v_me), (v_thread_id, p_other_user_id);

  return v_thread_id;
end;
$$;

revoke all on function private.create_or_get_dm_thread(uuid) from public;
revoke all on function private.create_or_get_dm_thread(uuid) from anon;
grant execute on function private.create_or_get_dm_thread(uuid) to authenticated;

create or replace function public.create_or_get_dm_thread(p_other_user_id uuid)
returns uuid
language sql
security invoker
set search_path = ''
as $$
  select private.create_or_get_dm_thread(p_other_user_id);
$$;
revoke all on function public.create_or_get_dm_thread(uuid) from public;
revoke all on function public.create_or_get_dm_thread(uuid) from anon;
grant execute on function public.create_or_get_dm_thread(uuid) to authenticated;

create policy dm_participants_update_own_read_receipt
on public.dm_participants
for update
to authenticated
using (
  user_id = (select auth.uid())
  and private.is_thread_participant(thread_id)
)
with check (
  user_id = (select auth.uid())
  and private.is_thread_participant(thread_id)
);

revoke update on table public.dm_participants from authenticated;
grant update (last_read_at) on table public.dm_participants to authenticated;
