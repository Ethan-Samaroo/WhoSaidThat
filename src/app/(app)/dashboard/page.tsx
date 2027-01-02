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

export default async function DashboardPage({
  searchParams,
}: PageProps<"/dashboard">) {
  await requireOnboardedProfile();
  const openRoom = await getOpenRoom();
  // Set when the host closes a room while this user is in it. Only used to pick a message.
  const { room } = await searchParams;

  return (
    <PageFrame title="Home">
      <div className="flex flex-col gap-10 lg:gap-12">
        {room === "closed" && !openRoom && (
          <p
            role="status"
            className="rounded-2xl border border-border bg-surface px-5 py-4 font-medium"
          >
            The host closed the room.
          </p>
        )}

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
          {/* Players can only be in one open room. */}
          {!openRoom && (
            <ActionCard
              icon={JoinIcon}
              title="Join Room"
              description="Jump into a friend's room."
              href="/rooms/join"
            />
          )}
        </section>
      </div>
    </PageFrame>
  );
}
