-- Joining rooms: join by code, leave, see who is in the room, and hear when that changes.
-- Adds to the existing tables. Their columns, constraints, policies, and grants don't change.

-- 1. Wrong codes ------------------------------------------------------------

-- Slows down guessing. Not exposed by the Data API, and only join_room uses it.
create table private.join_attempts (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  failures integer not null,
  window_started_at timestamptz not null
);

revoke all on table private.join_attempts
  from public, anon, authenticated, service_role;

-- 2. Join a room ------------------------------------------------------------

-- The only way to join. Like create_room, it takes the user from the verified session and runs as
-- the function's owner, because users can't insert into room_players.
--
-- Returns what happened: joined, not_found, started, full, in_another_room, or too_many_attempts.
-- These aren't errors, because an error would also undo the count of wrong codes.
create function public.join_room(room_code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id constant uuid := auth.uid();
  window_length constant interval := interval '10 minutes';
  max_failures constant integer := 10;
  room public.rooms;
begin
  -- Locks the user, so that two requests can't put them in two rooms. create_room does the same.
  perform
  from public.profiles
  where id = current_user_id and onboarding_completed
  for no key update;

  if not found then
    raise exception 'Only users who have finished onboarding can join rooms'
      using errcode = 'insufficient_privilege';
  end if;

  -- Opening a room again always works for the people in it, even when it's full or has started.
  if exists (
    select
    from public.room_players
    join public.rooms on rooms.id = room_players.room_id
    where room_players.user_id = current_user_id and rooms.code = room_code
  ) then
    return 'joined';
  end if;

  if exists (
    select
    from private.join_attempts
    where user_id = current_user_id
      and failures >= max_failures
      and window_started_at > now() - window_length
  ) then
    return 'too_many_attempts';
  end if;

  -- Locks the room, so that people joining at the same time are counted one after another.
  select *
  into room
  from public.rooms
  where code = room_code
  for update;

  if not found or room.status = 'finished' then
    insert into private.join_attempts as attempts (user_id, failures, window_started_at)
    values (current_user_id, 1, now())
    on conflict (user_id) do update
    set
      failures = case
        when attempts.window_started_at > now() - window_length then attempts.failures + 1
        else 1
      end,
      window_started_at = case
        when attempts.window_started_at > now() - window_length then attempts.window_started_at
        else now()
      end;
    return 'not_found';
  end if;

  if exists (
    select
    from public.room_players
    join public.rooms on rooms.id = room_players.room_id
    where room_players.user_id = current_user_id and rooms.status <> 'finished'
  ) then
    return 'in_another_room';
  end if;

  if room.status <> 'waiting' then
    return 'started';
  end if;

  if (
    select count(*)
    from public.room_players
    where room_id = room.id
  ) >= room.max_players then
    return 'full';
  end if;

  insert into public.room_players (room_id, user_id)
  values (room.id, current_user_id);

  return 'joined';
end;
$$;

revoke all on function public.join_room(text)
  from public, anon, authenticated, service_role;

grant execute on function public.join_room(text) to authenticated;

-- 3. Leave a room -----------------------------------------------------------

-- For guests only. Hosts close the room instead, so a room can never lose its host and stay open.
-- Returns what happened: left, is_host, started, or not_in_room.
create function public.leave_room(room_code text)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_user_id constant uuid := auth.uid();
  room public.rooms;
begin
  select rooms.*
  into room
  from public.rooms
  join public.room_players on room_players.room_id = rooms.id
  where rooms.code = room_code and room_players.user_id = current_user_id
  for update of rooms;

  if not found then
    return 'not_in_room';
  end if;

  if room.host_id = current_user_id then
    return 'is_host';
  end if;

  if room.status <> 'waiting' then
    return 'started';
  end if;

  delete from public.room_players
  where room_id = room.id and user_id = current_user_id;

  return 'left';
end;
$$;

revoke all on function public.leave_room(text)
  from public, anon, authenticated, service_role;

grant execute on function public.leave_room(text) to authenticated;

-- 4. See who is in a room ---------------------------------------------------

-- Returns players only to people who are in the same open room now. The profiles policies stay as
-- they are, so usernames and everything else in a profile remain private.
create function public.get_room_players(room_code text)
returns table (
  user_id uuid,
  display_name text,
  has_photo boolean,
  is_host boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    profiles.id,
    profiles.display_name,
    profiles.avatar_url is not null,
    profiles.id = rooms.host_id
  from public.rooms
  join public.room_players on room_players.room_id = rooms.id
  join public.profiles on profiles.id = room_players.user_id
  where rooms.code = room_code
    and rooms.status <> 'finished'
    and exists (
      select
      from public.room_players as viewer
      where viewer.room_id = rooms.id and viewer.user_id = (select auth.uid())
    )
  order by profiles.id = rooms.host_id desc, room_players.joined_at, profiles.id;
$$;

revoke all on function public.get_room_players(text)
  from public, anon, authenticated, service_role;

grant execute on function public.get_room_players(text) to authenticated;

-- 5. Photos of people in the same room --------------------------------------

-- Security definer, because users can't read each other's rows in room_players. The Data API
-- doesn't expose the private schema, so only the policy below uses this.
create function private.can_view_photo(photo_path text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select
    from public.room_players as viewer
    join public.room_players as photo_owner on photo_owner.room_id = viewer.room_id
    join public.rooms on rooms.id = viewer.room_id
    where viewer.user_id = (select auth.uid())
      and photo_owner.user_id::text || '/avatar.jpg' = photo_path
      and rooms.status <> 'finished'
  );
$$;

revoke all on function private.can_view_photo(text)
  from public, anon, authenticated, service_role;

grant execute on function private.can_view_photo(text) to authenticated;

-- Downloads only. A signed link would keep working after someone leaves the room, and would even
-- show photos that are uploaded later.
create policy "Players can download photos of people in their room"
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and (select storage.allow_only_operation('object.get_authenticated'))
    and private.can_view_photo(name)
  );

-- 6. Live updates -----------------------------------------------------------

-- Every player listens on their own private channel, "room:<room id>:<user id>". Realtime only
-- checks permission when someone starts listening, so with one channel per room, people who left
-- could keep listening. Here, each message goes only to the people who are in the room when it's
-- sent. Messages are empty: they tell the app to load the room again, which checks access again.
create policy "Players can listen on their own channel in their rooms"
  on realtime.messages
  for select
  to authenticated
  using (
    extension = 'broadcast'
    and exists (
      select
      from public.room_players
      where user_id = (select auth.uid())
        and 'room:' || room_id || ':' || user_id = (select realtime.topic())
    )
  );

-- There is no insert policy, so browsers can't send messages.

create function private.notify_players(notified_room_id uuid, event text)
returns void
language sql
security definer
set search_path = ''
as $$
  select realtime.send('{}', event, 'room:' || room_id || ':' || user_id, true)
  from public.room_players
  where room_id = notified_room_id;
$$;

create function private.handle_players_changed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  changed_room_id constant uuid := coalesce(new.room_id, old.room_id);
begin
  -- When a room closes, its players are removed too. They have already been told.
  if exists (select from public.rooms where id = changed_room_id) then
    perform private.notify_players(changed_room_id, 'players_changed');
  end if;

  return null;
end;
$$;

create function private.handle_room_closed()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform private.notify_players(old.id, 'room_closed');

  return old;
end;
$$;

revoke all on function
  private.notify_players(uuid, text),
  private.handle_players_changed(),
  private.handle_room_closed()
  from public, anon, authenticated, service_role;

create trigger room_players_changed
  after insert or delete on public.room_players
  for each row
  execute function private.handle_players_changed();

-- Before, not after, because deleting the room also removes the players to tell.
create trigger rooms_closed
  before delete on public.rooms
  for each row
  execute function private.handle_room_closed();

-- 7. One open room per player -----------------------------------------------

-- The same as before, except that it locks the user, like join_room, and also refuses someone who
-- is a guest in another open room. Replacing a function keeps its permissions.
create or replace function public.create_room(new_game_mode text, new_max_players integer)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  alphabet constant text := '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  current_user_id constant uuid := auth.uid();
  random_bytes bytea;
  new_code text;
  new_room_id uuid;
begin
  perform
  from public.profiles
  where id = current_user_id and onboarding_completed
  for no key update;

  if not found then
    raise exception 'Only users who have finished onboarding can create rooms'
      using errcode = 'insufficient_privilege';
  end if;

  if exists (
    select
    from public.room_players
    join public.rooms on rooms.id = room_players.room_id
    where room_players.user_id = current_user_id and rooms.status <> 'finished'
  ) then
    raise exception 'Already in an open room'
      using errcode = 'unique_violation';
  end if;

  -- With about a billion codes, even a second try is rare.
  for attempt in 1..10 loop
    -- The code is what keeps strangers out, so it must not be predictable. The alphabet has
    -- exactly 32 characters, so the lowest 5 bits of each byte pick one without favoring any.
    random_bytes := extensions.gen_random_bytes(6);
    select string_agg(
      substr(alphabet, (get_byte(random_bytes, i) & 31) + 1, 1), '' order by i
    )
    into new_code
    from generate_series(0, 5) as i;

    -- A code that is already used inserts nothing instead of failing, so the loop can try again.
    -- Everything else still fails, including settings that aren't allowed.
    insert into public.rooms (code, host_id, game_mode, max_players)
    values (new_code, current_user_id, new_game_mode, new_max_players)
    on conflict (code) do nothing
    returning id into new_room_id;

    if new_room_id is not null then
      insert into public.room_players (room_id, user_id)
      values (new_room_id, current_user_id);

      return new_code;
    end if;
  end loop;

  raise exception 'Could not find an unused room code';
end;
$$;
