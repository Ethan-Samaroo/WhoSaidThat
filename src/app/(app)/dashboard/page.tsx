import type { Metadata } from "next";
import { ActionCard } from "@/components/dashboard/action-card";
import { PageFrame } from "@/components/layout/page-frame";
import { JoinIcon, PlayIcon, PlusIcon } from "@/components/ui/icons";
import { requireOnboardedProfile } from "@/lib/auth/session";
import { getOpenRoom } from "@/lib/rooms/queries";
import { getGameModeTitle } from "@/lib/rooms/settings";

export const metadata: Metadata = {
  title: "Home",
};

export default async function DashboardPage() {
  const { id } = await requireOnboardedProfile();
  const openRoom = await getOpenRoom(id);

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
          {openRoom ? (
            <ActionCard
              icon={PlayIcon}
              title="Return to your room"
              description={`${openRoom.code} · ${getGameModeTitle(openRoom.game_mode)}`}
              href={`/rooms/${openRoom.code}`}
              variant="primary"
            />
          ) : (
            <ActionCard
              icon={PlusIcon}
              title="Create Room"
              description="Start a room for your group."
              href="/rooms/new"
              variant="primary"
            />
          )}
          <ActionCard
            icon={JoinIcon}
            title="Join Room"
            description="Jump into a friend's room."
          />
        </section>
      </div>
    </PageFrame>
  );
}
