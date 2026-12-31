import { AppShell } from "@/components/layout/app-shell";
import { AvatarLinkProvider } from "@/components/layout/profile-link";
import { requireOnboardedProfile } from "@/lib/auth/session";
import { createAvatarLink } from "@/lib/profiles/avatar-link";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  // A safety net for the whole app area. Each page must also call this itself.
  const profile = await requireOnboardedProfile();
  const avatarLink = await createAvatarLink(profile.avatar_url);

  return (
    <AvatarLinkProvider url={avatarLink}>
      <AppShell>{children}</AppShell>
    </AvatarLinkProvider>
  );
}
