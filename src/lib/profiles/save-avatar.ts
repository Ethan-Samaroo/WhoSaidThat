import "server-only";

import { createClient } from "@/lib/supabase/server";
import {
  AVATAR_BUCKET,
  AVATAR_MAX_BYTES,
  AVATAR_TYPE,
  getAvatarPath,
} from "./avatar";
import { cleanAvatar } from "./clean-avatar";

/**
 * Checks an uploaded photo, stores it, and links it to the user's profile. Saving again replaces
 * the same file, so it's safe to retry. Returns a message when the photo can't be saved.
 *
 * Callers must take the user id from the session, never from the request. Keep this out of files
 * marked "use server", because browsers can call everything those files export.
 */
export async function saveAvatar(
  userId: string,
  file: FormDataEntryValue | null,
): Promise<string | undefined> {
  if (!(file instanceof File)) return "Choose a photo.";
  if (file.size > AVATAR_MAX_BYTES) {
    return "That photo is too large. Try another one.";
  }
  const photo = await cleanAvatar(new Uint8Array(await file.arrayBuffer()));
  if (!photo) return "We couldn't open that photo. Try another one.";

  // This client uses the user's own session, so the Storage policies apply to it.
  const supabase = await createClient();
  const path = getAvatarPath(userId);
  const { error: uploadError } = await supabase.storage
    .from(AVATAR_BUCKET)
    .upload(path, photo, { contentType: AVATAR_TYPE, upsert: true });
  if (uploadError) return "We couldn't save your photo. Try again.";

  const { data: saved, error } = await supabase
    .from("profiles")
    .update({ avatar_url: path })
    .eq("id", userId)
    .select("id");
  if (error || saved.length === 0) {
    return "We couldn't save your photo. Try again.";
  }
}
