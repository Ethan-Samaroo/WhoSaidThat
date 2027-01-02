"use server";

import { redirect } from "next/navigation";
import { getProfile } from "@/lib/auth/session";
import {
  normalizeDisplayName,
  validateDisplayName,
} from "@/lib/profiles/display-name";
import { saveAvatar } from "@/lib/profiles/save-avatar";
import { forgetInvite, getInvitePath } from "@/lib/rooms/invite";
import { createClient } from "@/lib/supabase/server";

export type OnboardingErrors = {
  displayName?: string;
  photo?: string;
  form?: string;
};

/**
 * Saves the optional photo, then the name, and finishes onboarding last. If anything fails, the
 * user stays in onboarding and can safely try again. Returns what to fix.
 */
export async function completeOnboarding(
  formData: FormData,
): Promise<OnboardingErrors> {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  // Finished in another tab, so don't overwrite what was saved there.
  if (profile.onboarding_completed) redirect("/dashboard");

  const displayName = normalizeDisplayName(
    String(formData.get("displayName") ?? ""),
  );
  const problem = validateDisplayName(displayName);
  if (problem) return { displayName: problem };

  const supabase = await createClient();
  const photo = formData.get("avatar");
  if (photo) {
    const photoProblem = await saveAvatar(profile.id, photo);
    if (photoProblem) {
      return { photo: `${photoProblem} You can also continue without a photo.` };
    }
  } else if (profile.avatar_url) {
    // An earlier try saved a photo but didn't finish, and the user has since removed it.
    const { error } = await supabase
      .from("profiles")
      .update({ avatar_url: null })
      .eq("id", profile.id);
    if (error) return { form: "We couldn't save your profile. Try again." };
  }

  // Users can't update onboarding_completed themselves. This function does it, and only for the
  // user in the current session.
  const { error } = await supabase.rpc("complete_onboarding", {
    new_display_name: displayName,
  });
  if (error) return { form: "We couldn't save your profile. Try again." };

  const invitePath = await getInvitePath();
  await forgetInvite();
  redirect(invitePath ?? "/dashboard");
}
