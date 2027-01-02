import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/layout/page-frame";
import { CloseRoomButton } from "@/components/rooms/close-room-button";
import { RoomCode } from "@/components/rooms/room-code";
import { Avatar } from "@/components/ui/avatar";
import { requireOnboardedProfile } from "@/lib/auth/session";
import { createAvatarLink } from "@/lib/profiles/avatar-link";
import { getRoom } from "@/lib/rooms/queries";
import { getGameModeTitle } from "@/lib/rooms/settings";

export const metadata: Metadata = {
  title: "Room",
};

/** Joining doesn't exist yet, so the signed-in user is always the host and the only player. */
export default async function RoomPage({ params }: PageProps<"/rooms/[code]">) {
  const host = await requireOnboardedProfile();
  const { code } = await params;
  const room = await getRoom(code);
  if (!room) notFound();

  const avatarUrl = await createAvatarLink(host.avatar_url);

  return (
    <PageFrame title="Room">
      <div className="flex max-w-2xl flex-col gap-4">
        <section
          aria-labelledby="room-title"
          className="rounded-3xl border border-border bg-surface p-5 sm:p-6"
        >
          <h2
            id="room-title"
            className="text-2xl font-semibold tracking-tight wrap-anywhere"
          >
            {host.display_name}&apos;s room
          </h2>
          <p className="mt-1 text-muted">{getGameModeTitle(room.game_mode)}</p>
          <RoomCode code={room.code} />
          <p className="mt-4 text-sm leading-6 text-muted">
            Joining with a code is coming soon.
          </p>
        </section>

        <section
          aria-labelledby="players-title"
          className="rounded-3xl border border-border bg-surface p-5 sm:p-6"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="players-title" className="text-lg font-semibold">
              Players
            </h2>
            <p className="text-sm text-muted">1 of {room.max_players}</p>
          </div>
          <ul className="mt-5">
            <li className="flex items-center gap-4">
              <Avatar name={host.display_name} url={avatarUrl} />
              <div className="min-w-0">
                <p className="font-semibold wrap-anywhere">
                  {host.display_name}
                </p>
                <p className="mt-1 text-sm text-muted">Host</p>
              </div>
            </li>
          </ul>
        </section>

        <CloseRoomButton code={room.code} />
      </div>
    </PageFrame>
  );
}
