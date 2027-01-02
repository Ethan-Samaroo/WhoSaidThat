-- Game rooms: a host creates a private room with a code to share. Joining comes later.

-- 1. Tables -----------------------------------------------------------------

create table public.rooms (
  id uuid primary key default gen_random_uuid(),
  code text not null,
  host_id uuid not null references public.profiles (id) on delete cascade,
  game_mode text not null,
  max_players integer not null,
  status text not null default 'waiting',
  created_at timestamptz not null default now(),

  constraint rooms_code_key unique (code),
  -- Leaves out 0, O, 1, and I, which are easy to confuse.
  constraint rooms_code_format
    check (code ~ '^[2-9A-HJ-NP-Z]{6}$'),
  constraint rooms_game_mode
    check (game_mode in ('who_liked', 'who_said_that')),
  constraint rooms_max_players
    check (max_players between 3 and 12),
  constraint rooms_status
    check (status in ('waiting', 'in_progress', 'finished'))
);

-- The host is a player too, so each room has at least one row here.
create table public.room_players (
  room_id uuid not null references public.rooms (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  joined_at timestamptz not null default now(),

  primary key (room_id, user_id)
);

-- 2. Indexes ----------------------------------------------------------------

-- Each host can have one open room, even if two requests arrive at the same time.
create unique index rooms_one_open_per_host
  on public.rooms (host_id)
  where status <> 'finished';

-- For finding a user's rooms. The primary key only helps when starting from a room.
create index room_players_user_id_idx
  on public.room_players (user_id);

-- 3. Permissions ------------------------------------------------------------

-- This project grants access to new tables automatically, so start from nothing.
revoke all on table public.rooms, public.room_players
  from public, anon, authenticated, service_role;

-- There is no insert or update permission on purpose. Rooms come from create_room below.
grant select on table public.rooms, public.room_players to authenticated;
grant delete on table public.rooms to authenticated;

-- 4. Row Level Security -----------------------------------------------------

alter table public.rooms enable row level security;
alter table public.room_players enable row level security;

create policy "Players can read their rooms"
  on public.rooms
  for select
  to authenticated
  using (
    id in (
      select room_id
      from public.room_players
      where user_id = (select auth.uid())
    )
  );

-- Once a game starts, its room can't be deleted. Deleting a room removes its players too.
create policy "Hosts can close their waiting rooms"
  on public.rooms
  for delete
  to authenticated
  using (host_id = (select auth.uid()) and status = 'waiting');

create policy "Players can read their own place in a room"
  on public.room_players
  for select
  to authenticated
  using (user_id = (select auth.uid()));

-- 5. Create a room ----------------------------------------------------------

-- The only way to create a room. It takes no user id: auth.uid() comes from the verified session,
-- so nobody can make someone else a host. Returns the new room's code.
--
-- Security definer: runs as the function's owner, because users can't insert into these tables.
-- The room and the host's place in it are saved together or not at all.
create function public.create_room(new_game_mode text, new_max_players integer)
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
  if not exists (
    select
    from public.profiles
    where id = current_user_id and onboarding_completed
  ) then
    raise exception 'Only users who have finished onboarding can create rooms'
      using errcode = 'insufficient_privilege';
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
    -- Everything else still fails, including a second open room and settings that aren't allowed.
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

-- New functions can be called by everyone by default, so start from nothing.
revoke all on function public.create_room(text, integer)
  from public, anon, authenticated, service_role;

grant execute on function public.create_room(text, integer) to authenticated;
