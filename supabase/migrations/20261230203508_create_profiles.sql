-- User profiles: one row per Supabase Auth user, created automatically at sign-up.

-- 1. Table ------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  username text,
  display_name text not null,
  -- Path of the file in Supabase Storage, not a full URL.
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- A null username passes this check, which keeps usernames optional.
  constraint profiles_username_format
    check (username ~ '^[A-Za-z0-9_]{3,20}$'),
  constraint profiles_display_name_length
    check (char_length(display_name) between 1 and 30),
  constraint profiles_display_name_not_blank
    check (display_name ~ '[^\s\u00A0\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180E\u2000-\u200F\u2028-\u202F\u205F-\u206F\u2800\u3000\u3164\uFEFF\uFFA0]')
);

-- 2. Index ------------------------------------------------------------------

-- Makes "Alex" and "alex" the same username. Multiple null usernames are allowed.
-- Lookups by id already use the primary key's index.
create unique index profiles_username_lower_key
  on public.profiles (lower(username));

-- 3. Permissions ------------------------------------------------------------

-- Some Supabase projects grant access to new tables automatically, so start from nothing.
revoke all on table public.profiles
  from public, anon, authenticated, service_role;

grant select on table public.profiles to authenticated;

-- Only these columns can be edited. id, created_at, and updated_at are left out on purpose.
grant update (username, display_name, avatar_url)
  on table public.profiles to authenticated;

-- 4. Row Level Security -----------------------------------------------------

alter table public.profiles enable row level security;

create policy "Users can read their own profile"
  on public.profiles
  for select
  to authenticated
  using ((select auth.uid()) = id);

create policy "Users can update their own profile"
  on public.profiles
  for update
  to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

-- There are no insert or delete policies. The sign-up trigger creates profiles, and
-- deleting the auth user removes them.

-- 5. Private schema for trigger functions -----------------------------------

-- The Data API does not expose this schema.
create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- 6. Keep updated_at current ------------------------------------------------

create function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

revoke all on function private.set_updated_at()
  from public, anon, authenticated, service_role;

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row
  when (old.* is distinct from new.*)
  execute function private.set_updated_at();

-- 7. Create a profile at sign-up --------------------------------------------

-- Security definer: runs as the function's owner, because the role that inserts into
-- auth.users has no access to public.profiles.
-- An error here blocks the sign-up, so the name is cleaned to always fit the constraints.
create function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  candidate text;
  clean_name text;
begin
  -- Use the first candidate that is not blank after cleaning.
  foreach candidate in array array[
    new.raw_user_meta_data ->> 'display_name',
    -- "sam+games@example.com" becomes "sam".
    split_part(split_part(new.email, '@', 1), '+', 1),
    'Player'
  ]
  loop
    -- Collapse whitespace, trim, cut to 30 characters, then trim any space left by the cut.
    clean_name := btrim(left(btrim(regexp_replace(candidate, '\s+', ' ', 'g')), 30));
    exit when clean_name ~ '[^\s\u00A0\u00AD\u034F\u061C\u115F\u1160\u17B4\u17B5\u180E\u2000-\u200F\u2028-\u202F\u205F-\u206F\u2800\u3000\u3164\uFEFF\uFFA0]';
  end loop;

  insert into public.profiles (id, display_name)
  values (new.id, clean_name);

  return new;
end;
$$;

revoke all on function private.handle_new_user()
  from public, anon, authenticated, service_role;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function private.handle_new_user();
