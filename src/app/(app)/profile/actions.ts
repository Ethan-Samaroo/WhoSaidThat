"use server";

import { refresh } from "next/cache";
import { requireOnboardedProfile } from "@/lib/auth/session";
import {
  AVATAR_BUCKET,
  AVATAR_MAX_BYTES,
  AVATAR_TYPE,
  getAvatarPath,
} from "@/lib/profiles/avatar";
import { cleanAvatar } from "@/lib/profiles/clean-avatar";
import {
  normalizeDisplayName,
  validateDisplayName,
} from "@/lib/profiles/display-name";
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

  const file = formData.get("avatar");
  if (!(file instanceof File)) return "Choose a photo.";
  if (file.size > AVATAR_MAX_BYTES) {
    return "That photo is too large. Try another one.";
  }
  const photo = await cleanAvatar(new Uint8Array(await file.arrayBuffer()));
  if (!photo) return "We couldn't open that photo. Try another one.";

  // This client uses the user's own session, so the Storage policies apply to it.
  const supabase = await createClient();
  const path = getAvatarPath(id);
  const { error: uploadError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, photo, { contentType: AVATAR_TYPE, upsert: true });
  if (uploadError) return "We couldn't save your photo. Try again.";

  const { data: saved, error } = await supabase
    .from("profiles")
    .update({ avatar_url: path })
    .eq("id", id)
    .select("id");
  if (error || saved.length === 0) {
    return "We couldn't save your photo. Try again.";
  }

  refresh();
}
