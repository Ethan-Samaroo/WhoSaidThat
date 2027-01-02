import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageFrame } from "@/components/layout/page-frame";
import { CloseRoomButton } from "@/components/rooms/close-room-button";
import { JoinRoomForm } from "@/components/rooms/join-room-form";
import { LeaveRoomButton } from "@/components/rooms/leave-room-button";
import { PlayerList } from "@/components/rooms/player-list";
import { RoomCode } from "@/components/rooms/room-code";
import { RoomUpdates } from "@/components/rooms/room-updates";
import { requireOnboardedProfile } from "@/lib/auth/session";
import { getOpenRoom, getRoom, getRoomPlayers } from "@/lib/rooms/queries";
import {
  getGameModeTitle,
  MIN_PLAYERS,
  parseRoomCode,
} from "@/lib/rooms/settings";

export const metadata: Metadata = {
  title: "Room",
};

/** The lobby. Its address is also the room's invite link, so people who aren't in it can join. */
export default async function RoomPage({ params }: PageProps<"/rooms/[code]">) {
  const viewer = await requireOnboardedProfile();
  const code = parseRoomCode((await params).code);
  if (!code) notFound();

  const [room, players] = await Promise.all([
    getRoom(code),
    getRoomPlayers(code),
  ]);
  const host = players.find((player) => player.is_host);
  if (!room || !host) return <NotInRoom code={code} />;

  const isHost = host.user_id === viewer.id;
  const missingPlayers = MIN_PLAYERS - players.length;

  return (
    <PageFrame title="Room">
      <RoomUpdates
        channelName={`room:${room.id}:${viewer.id}`}
        isHost={isHost}
      />
      <div className="grid items-start gap-4 lg:grid-cols-2 lg:grid-rows-[auto_1fr]">
        <section
          aria-labelledby="room-title"
          className="min-w-0 rounded-3xl border border-border bg-surface p-5 sm:p-6"
        >
          <h2
            id="room-title"
            className="text-2xl font-semibold tracking-tight wrap-anywhere"
          >
            {host.display_name}&apos;s room
          </h2>
          <p className="mt-1 text-muted">{getGameModeTitle(room.game_mode)}</p>
          <RoomCode code={code} />
        </section>

        {/* Beside everything else on wide screens, and between the two on phones. */}
        <section
          aria-labelledby="players-title"
          className="min-w-0 rounded-3xl border border-border bg-surface p-5 sm:p-6 lg:col-start-2 lg:row-span-2 lg:row-start-1"
        >
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="players-title" className="text-lg font-semibold">
              Players
            </h2>
            <p role="status" className="text-sm text-muted">
              {players.length} of {room.max_players}
            </p>
          </div>
          <PlayerList code={code} players={players} viewerId={viewer.id} />
          <p className="mt-6 border-t border-border pt-5 text-sm leading-6 text-muted">
            {missingPlayers > 0
              ? `Waiting for at least ${missingPlayers} more ${missingPlayers === 1 ? "player" : "players"}.`
              : "You have enough players. Starting the game is coming soon."}
          </p>
        </section>

        {isHost ? (
          <CloseRoomButton code={code} hasGuests={players.length > 1} />
        ) : (
          <LeaveRoomButton code={code} />
        )}
      </div>
    </PageFrame>
  );
}

/** Looks the same for a room that doesn't exist, one that closed, and one the user isn't in. */
async function NotInRoom({ code }: { code: string }) {
  const openRoom = await getOpenRoom();

  return (
    <PageFrame title="Room">
      <section className="max-w-2xl rounded-3xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-2xl font-semibold tracking-tight">
          You&apos;re not in this room
        </h2>
        {openRoom ? (
          <>
            <p className="mt-2 leading-7 text-muted">
              You&apos;re already in another room. Leave it before you join a
              new one.
            </p>
            <Link
              href={`/rooms/${openRoom.code}`}
              className="mt-6 inline-flex h-12 items-center rounded-full bg-accent px-7 font-bold text-accent-foreground transition-transform duration-200 active:scale-95"
            >
              Go to your room
            </Link>
          </>
        ) : (
          <>
            <p className="mt-2 mb-6 leading-7 text-muted">
              If a friend invited you, join with this code. The room may also
              have been closed.
            </p>
            <JoinRoomForm invitedCode={code} />
          </>
        )}
      </section>
    </PageFrame>
  );
}
