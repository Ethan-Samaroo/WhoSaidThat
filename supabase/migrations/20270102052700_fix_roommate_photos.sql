-- Lets players load photos of people in their room.
--
-- Before Storage sends a private file, it asks for permission as object.get_authenticated_info.
-- The policy only allowed the download itself, object.get_authenticated, so every photo was
-- refused. Nothing else about the policy changes: both people must still be in the same open
-- room, and a signed link, which would keep working after someone leaves, still isn't allowed.
alter policy "Players can download photos of people in their room"
  on storage.objects
  using (
    bucket_id = 'avatars'
    and (
      select storage.allow_any_operation(
        array['object.get_authenticated', 'object.get_authenticated_info']
      )
    )
    and private.can_view_photo(name)
  );
