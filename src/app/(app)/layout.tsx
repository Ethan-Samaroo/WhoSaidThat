import { AppShell } from "@/components/layout/app-shell";
import { requireOnboardedProfile } from "@/lib/auth/session";

export default async function AppLayout({ children }: LayoutProps<"/">) {
  // A safety net for the whole app area. Each page must also call this itself.
  await requireOnboardedProfile();

  return <AppShell>{children}</AppShell>;
}
