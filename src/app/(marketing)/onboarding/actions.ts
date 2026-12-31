"use server";

import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth/session";
import {
  normalizeDisplayName,
  validateDisplayName,
} from "@/lib/profiles/display-name";
import { createClient } from "@/lib/supabase/server";

/** Returns a message to show under the field when the name can't be saved. */
export async function completeOnboarding(
  _previousError: string | undefined,
  formData: FormData,
): Promise<string | undefined> {
  if (!(await getProfile())) redirect("/login");

  const displayName = normalizeDisplayName(
    String(formData.get("displayName") ?? ""),
  );
  const problem = validateDisplayName(displayName);
  if (problem) return problem;

  const supabase = await createClient();
  // Users can't update onboarding_completed themselves. This function does it, and only for the
  // user in the current session.
  const { error } = await supabase.rpc("complete_onboarding", {
    new_display_name: displayName,
  });
  if (error) return "We couldn't save your name. Try again.";

  redirect("/dashboard");
}
