-- Platform-owned community hubs are discoverable but do not have a human owner.
create or replace function private.add_server_owner()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.owner_id is not null then
    insert into public.server_members (server_id, user_id, member_role)
    values (new.id, new.owner_id, 'owner')
    on conflict (server_id, user_id) do nothing;
  end if;
  return new;
end;
$$;

alter table public.servers alter column owner_id drop not null;
alter table public.servers add column if not exists community_key text;
do $$
begin
  if not exists (select 1 from pg_constraint where conrelid='public.servers'::regclass and conname='servers_community_key_allowed') then
    alter table public.servers add constraint servers_community_key_allowed
      check (community_key is null or community_key in ('Gaming','Developers','Crypto','Novels & Study','Latest News'));
  end if;
end $$;
create unique index if not exists servers_one_hub_per_community
  on public.servers (community_key) where community_key is not null;

insert into public.servers (owner_id, name, description, is_discoverable, community_key)
values
  (null, 'The Arena', 'Gaming community. Find your squad, share clips and talk games.', true, 'Gaming'),
  (null, 'The Lab', 'Developer community. Build projects, exchange ideas and learn together.', true, 'Developers'),
  (null, 'The Chain', 'Crypto community. Discuss blockchain, digital assets and Web3.', true, 'Crypto'),
  (null, 'The Library', 'Reading and study community for novels, learning and focused sessions.', true, 'Novels & Study'),
  (null, 'The Press', 'News community for current events, explainers and thoughtful discussion.', true, 'Latest News')
on conflict (community_key) where community_key is not null do nothing;

insert into public.channels (server_id, name, description, channel_type, position)
select s.id, c.name, c.description, 'text', c.position
from public.servers s
cross join (values
  ('Gaming', 'general', 'General gaming chat', 1), ('Gaming', 'looking-for-squad', 'Find teammates and squads', 2), ('Gaming', 'clips-and-highlights', 'Share your best moments', 3),
  ('Developers', 'general', 'Developer lounge', 1), ('Developers', 'showcase', 'Share what you are building', 2), ('Developers', 'help-and-learning', 'Ask questions and learn', 3),
  ('Crypto', 'general', 'Crypto community chat', 1), ('Crypto', 'market-talk', 'Discuss market developments', 2), ('Crypto', 'web3-and-builders', 'Blockchain and Web3 projects', 3),
  ('Novels & Study', 'reading-room', 'Books, novels and recommendations', 1), ('Novels & Study', 'study-hall', 'Study sessions and questions', 2), ('Novels & Study', 'writing-corner', 'Share writing and ideas', 3),
  ('Latest News', 'headlines', 'Current headlines and updates', 1), ('Latest News', 'world-and-local', 'World and local news discussion', 2), ('Latest News', 'fact-check-and-context', 'Context, sources and fact checking', 3)
) as c(community_key, name, description, position)
where s.community_key = c.community_key
and not exists (select 1 from public.channels existing where existing.server_id = s.id and existing.name = c.name);

create or replace function public.enforce_single_community_membership()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare target_key text; selected_key text;
begin
  select s.community_key into target_key from public.servers s where s.id = new.server_id;
  if target_key is null then return new; end if;
  select p.preference into selected_key from public.profiles p where p.id = new.user_id;
  if selected_key is distinct from target_key then
    raise exception 'Your selected Aces community is %.', coalesce(selected_key, 'not set');
  end if;
  if exists (
    select 1 from public.server_members sm
    join public.servers s on s.id = sm.server_id
    where sm.user_id = new.user_id and s.community_key is not null and sm.server_id <> new.server_id
  ) then raise exception 'You can belong to only one Aces community at a time.'; end if;
  return new;
end;
$$;
drop trigger if exists server_members_single_community on public.server_members;
create trigger server_members_single_community
before insert or update of server_id, user_id on public.server_members
for each row execute function public.enforce_single_community_membership();

grant select on public.servers to authenticated;
grant select on public.channels to authenticated;
