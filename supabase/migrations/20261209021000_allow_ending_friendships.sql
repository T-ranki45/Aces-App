drop policy if exists "Friends can end accepted requests" on public.friend_requests;
create policy "Friends can end accepted requests"
  on public.friend_requests for update
  to authenticated
  using (
    status = 'accepted'
    and ((select auth.uid()) = sender_id or (select auth.uid()) = recipient_id)
  )
  with check (
    status = 'cancelled'
    and ((select auth.uid()) = sender_id or (select auth.uid()) = recipient_id)
  );
