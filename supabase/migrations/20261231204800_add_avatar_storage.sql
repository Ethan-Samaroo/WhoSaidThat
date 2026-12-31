-- Profile photos: a private Storage bucket with one JPEG per user, at "<user id>/avatar.jpg".

-- 1. Bucket -----------------------------------------------------------------

-- Private, so photos have no public URL. The app shows them through signed links that expire.
-- Storage enforces the size limit (512 KB) and type for every upload, even outside the app.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('avatars', 'avatars', false, 524288, array['image/jpeg']);

-- 2. Policies ---------------------------------------------------------------

-- Each policy allows one exact path, so users can't reach other users' photos or store extra
-- files. Signed links need the select policy. Replacing a photo needs all three.

create policy "Users can read their own avatar"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and name = (select auth.uid())::text || '/avatar.jpg'
  );

create policy "Users can upload their own avatar"
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and name = (select auth.uid())::text || '/avatar.jpg'
  );

create policy "Users can replace their own avatar"
  on storage.objects
  for update
  to authenticated
  using (
    bucket_id = 'avatars'
    and name = (select auth.uid())::text || '/avatar.jpg'
  )
  with check (
    bucket_id = 'avatars'
    and name = (select auth.uid())::text || '/avatar.jpg'
  );

-- There is no delete policy, because the app can't remove photos yet.

-- 3. Profile column ---------------------------------------------------------

-- Users can update avatar_url, so only allow their own photo's path. A null value passes this
-- check, which keeps photos optional.
alter table public.profiles
  add constraint profiles_avatar_path
    check (avatar_url = id::text || '/avatar.jpg');
