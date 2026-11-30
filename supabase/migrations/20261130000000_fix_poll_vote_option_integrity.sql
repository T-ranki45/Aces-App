-- Keep a vote's option and poll IDs consistent.
-- The authenticated user may vote only as themselves, and the selected option
-- must belong to the poll identified by the inserted vote row.

drop policy if exists poll_votes_insert_self on public.poll_votes;

create policy poll_votes_insert_self
on public.poll_votes
for insert
to authenticated
with check (
  user_id = (select auth.uid())
  and exists (
    select 1
    from public.poll_options as option_row
    where option_row.id = poll_votes.option_id
      and option_row.poll_id = poll_votes.poll_id
  )
);
