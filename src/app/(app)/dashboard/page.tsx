import type { Metadata } from "next";
import { ActionCard } from "@/components/dashboard/action-card";
import { PageFrame } from "@/components/layout/page-frame";
import { JoinIcon, PlusIcon } from "@/components/ui/icons";
import { requireOnboardedProfile } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Home",
};

export default async function DashboardPage() {
  await requireOnboardedProfile();

  return (
    <PageFrame title="Home">
      <div className="flex flex-col gap-10 lg:gap-12">
        <section>
          <h2 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            Welcome to Who Said That?
          </h2>
          <p className="mt-3 max-w-xl text-base leading-7 text-muted sm:text-lg">
            Guess which friend liked the video or sent the message, and find out
            who knows the group best.
          </p>
        </section>

        <section aria-label="Start playing" className="grid gap-4 md:grid-cols-2">
          <ActionCard
            icon={PlusIcon}
            title="Create Game"
            description="Start a room for your group."
            variant="primary"
          />
          <ActionCard
            icon={JoinIcon}
            title="Join Game"
            description="Jump into a friend's room."
          />
        </section>
      </div>
    </PageFrame>
  );
}
