import "server-only";

import { redirect } from "next/navigation";
import { cache } from "react";
import { createClient } from "@/lib/supabase/server";

/**
 * The signed-in user's profile, or null when nobody is signed in. A session whose profile no
 * longer exists, such as a deleted account's, also counts as signed out.
 */
export const getProfile = cache(async () => {
  const supabase = await createClient();
  // getClaims verifies the session. Never use getSession here: it trusts the cookie as it is.
  const { data } = await supabase.auth.getClaims();
  if (!data) return null;

  const { data: profile, error } = await supabase
    .from("profiles")
    .select(
      "id, username, display_name, avatar_url, created_at, onboarding_completed",
    )
    .eq("id", data.claims.sub)
    .maybeSingle();
  // Show the error page instead of treating a database problem as signed out.
  if (error) throw new Error("Could not load the profile.", { cause: error });

  return profile;
});

/**
 * Call this in every page, Server Action, and Route Handler that needs a signed-in user who has
 * finished onboarding. A check in a layout alone isn't enough: Next.js can render a page
 * without rendering its layout again.
 */
export async function requireOnboardedProfile() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (!profile.onboarding_completed) redirect("/onboarding");
  return profile;
}
