create table if not exists public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  status text not null default 'pending'
    check (status in ('pending', 'accepted', 'declined', 'cancelled')),
  created_at timestamptz not null default now(),
  responded_at timestamptz,
  constraint friend_requests_no_self check (sender_id <> recipient_id)
);

create unique index if not exists friend_requests_one_pending_pair
  on public.friend_requests (sender_id, recipient_id)
  where status = 'pending';

create index if not exists friend_requests_recipient_pending
  on public.friend_requests (recipient_id, created_at desc)
  where status = 'pending';

create index if not exists friend_requests_sender_recent
  on public.friend_requests (sender_id, created_at desc);

alter table public.friend_requests enable row level security;

grant select, insert on public.friend_requests to authenticated;
revoke update, delete on public.friend_requests from authenticated;
grant update (status, responded_at) on public.friend_requests to authenticated;

create policy "Users can view their own friend requests"
  on public.friend_requests for select
  to authenticated
  using ((select auth.uid()) = sender_id or (select auth.uid()) = recipient_id);

create policy "Users can send friend requests as themselves"
  on public.friend_requests for insert
  to authenticated
  with check (
    (select auth.uid()) = sender_id
    and sender_id <> recipient_id
    and status = 'pending'
  );

create policy "Recipients can respond to friend requests"
  on public.friend_requests for update
  to authenticated
  using ((select auth.uid()) = recipient_id and status = 'pending')
  with check (
    (select auth.uid()) = recipient_id
    and status in ('accepted', 'declined')
  );

create or replace function public.set_friend_request_response_timestamp()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if old.status is distinct from new.status then
    new.responded_at := now();
  end if;
  return new;
end;
$$;

drop trigger if exists friend_request_response_timestamp on public.friend_requests;
create trigger friend_request_response_timestamp
before update of status on public.friend_requests
for each row execute function public.set_friend_request_response_timestamp();
