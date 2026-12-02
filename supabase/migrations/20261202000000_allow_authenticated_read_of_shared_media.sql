-- Permit authenticated members to read only media attached to content they can already access.
-- Upload, update, and delete remain restricted to each user's own UUID folder.
drop policy if exists aces_shared_media_read_by_relationship on storage.objects;

create policy aces_shared_media_read_by_relationship
on storage.objects
for select
to authenticated
using (
  (
    bucket_id = 'aces-avatars'
    and exists (
      select 1 from public.profiles p
      where p.avatar_path = name
    )
  )
  or
  (
    bucket_id = 'aces-post-media'
    and exists (
      select 1
      from public.post_media pm
      join public.posts p on p.id = pm.post_id
      where pm.object_path = name
        and p.deleted_at is null
        and (
          p.visibility = 'public'
          or p.author_id = (select auth.uid())
          or exists (
            select 1 from public.follows f
            where f.follower_id = (select auth.uid())
              and f.following_id = p.author_id
          )
        )
    )
  )
  or
  (
    bucket_id = 'aces-story-media'
    and exists (
      select 1 from public.stories s
      where s.object_path = name and s.expires_at > now()
    )
  )
  or
  (
    bucket_id = 'aces-dm-media'
    and exists (
      select 1 from public.direct_messages dm
      where dm.media_path = name
        and private.is_thread_participant(dm.thread_id)
    )
  )
);
