import type { Metadata } from "next";
import { PageFrame } from "@/components/layout/page-frame";
import { AvatarPicker } from "@/components/profile/avatar-picker";
import { JoinDate } from "@/components/profile/join-date";
import { ProfileForm } from "@/components/profile/profile-form";
import { requireOnboardedProfile } from "@/lib/auth/session";
import { AVATAR_BUCKET } from "@/lib/profiles/avatar";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Profile",
};

const AVATAR_LINK_SECONDS = 60 * 60;

export default async function ProfilePage() {
  const profile = await requireOnboardedProfile();
  const avatarUrl =
    profile.avatar_url && (await createAvatarLink(profile.avatar_url));

  return (
    <PageFrame title="Profile">
      <div className="flex max-w-2xl flex-col gap-4">
        <section
          aria-label="Your profile"
          className="flex flex-col gap-6 rounded-3xl border border-border bg-surface p-5 sm:flex-row sm:items-center sm:p-6"
        >
          <AvatarPicker name={profile.display_name} url={avatarUrl} />
          <div className="min-w-0">
            <h2 className="text-2xl font-semibold tracking-tight wrap-anywhere">
              {profile.display_name}
            </h2>
            <p className="mt-1 text-muted">
              {profile.username ? `@${profile.username}` : "No username yet"}
            </p>
            <p className="mt-3 text-sm text-muted">
              Joined <JoinDate date={profile.created_at} />
            </p>
          </div>
        </section>

        <section
          aria-labelledby="edit-profile"
          className="rounded-3xl border border-border bg-surface p-5 sm:p-6"
        >
          <h2 id="edit-profile" className="text-lg font-semibold">
            Edit profile
          </h2>
          <ProfileForm
            displayName={profile.display_name}
            username={profile.username ?? ""}
          />
        </section>
      </div>
    </PageFrame>
  );
}

/** Photos are private, so this link expires. Without one, the page shows an initial instead. */
async function createAvatarLink(path: string) {
  const supabase = await createClient();
  const { data } = await supabase.storage
    .from(AVATAR_BUCKET)
    .createSignedUrl(path, AVATAR_LINK_SECONDS);
  return data?.signedUrl;
}
