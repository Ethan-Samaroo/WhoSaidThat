"use server";

import { refresh } from "next/cache";
import { requireOnboardedProfile } from "@/lib/auth/session";
import {
  normalizeDisplayName,
  validateDisplayName,
} from "@/lib/profiles/display-name";
import { saveAvatar } from "@/lib/profiles/save-avatar";
import { validateUsername } from "@/lib/profiles/username";
import { createClient } from "@/lib/supabase/server";

const UNIQUE_VIOLATION = "23505";

export type ProfileErrors = {
  displayName?: string;
  username?: string;
  form?: string;
};

/** Returns what to fix, or an empty object when the profile was saved. */
export async function updateProfile(formData: FormData): Promise<ProfileErrors> {
  // The user id always comes from the session, never from the request.
  const { id } = await requireOnboardedProfile();

  const displayName = normalizeDisplayName(
    String(formData.get("displayName") ?? ""),
  );
  const username = String(formData.get("username") ?? "").trim();
  const errors = {
    displayName: validateDisplayName(displayName),
    username: validateUsername(username),
  };
  if (errors.displayName || errors.username) return errors;

  const supabase = await createClient();
  const { data: saved, error } = await supabase
    .from("profiles")
    .update({ display_name: displayName, username: username || null })
    .eq("id", id)
    .select("id");
  // Only the database can tell, because users can't read each other's profiles. It ignores case.
  if (error?.code === UNIQUE_VIOLATION) {
    return { username: "That username is taken. Try another one." };
  }
  // Updating a profile that no longer exists isn't an error, but it saves nothing.
  if (error || saved.length === 0) {
    return { form: "We couldn't save your profile. Try again." };
  }

  refresh();
  return {};
}

/** Returns a message when the photo can't be saved. */
export async function uploadAvatar(
  formData: FormData,
): Promise<string | undefined> {
  const { id } = await requireOnboardedProfile();
  const problem = await saveAvatar(id, formData.get("avatar"));
  if (problem) return problem;

  // Also gives the header, which is in the app layout, a link to the new photo.
  refresh();
}
