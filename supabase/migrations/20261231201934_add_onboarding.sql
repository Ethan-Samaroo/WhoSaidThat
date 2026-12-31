-- Onboarding: new users choose a display name before they can use the app.
-- Adds to the existing profiles table. Its constraints, policies, and triggers don't change.

-- 1. Column -----------------------------------------------------------------

-- False until the user chooses a name, because the sign-up trigger only fills in a placeholder.
-- Users can read this column but have no update permission on it, so they can't set it directly.
alter table public.profiles
  add column onboarding_completed boolean not null default false;

-- 2. Function ---------------------------------------------------------------

-- The only way for a user to complete onboarding. It takes no user id: auth.uid() comes from the
-- verified session, so nobody can complete it for someone else.
--
-- Security definer: runs as the function's owner, because users can't update onboarding_completed.
-- It is in public so the app can call it through the Data API.
create function public.complete_onboarding(new_display_name text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  -- The table's constraints validate the name. If it is missing, blank, or too long, the whole
  -- update fails and onboarding stays incomplete.
  update public.profiles
  set
    display_name = btrim(regexp_replace(new_display_name, '\s+', ' ', 'g')),
    onboarding_completed = true
  where id = (select auth.uid());

  if not found then
    raise exception 'No profile for the current user'
      using errcode = 'insufficient_privilege';
  end if;
end;
$$;

-- New functions can be called by everyone by default, so start from nothing.
revoke all on function public.complete_onboarding(text)
  from public, anon, authenticated, service_role;

grant execute on function public.complete_onboarding(text) to authenticated;
