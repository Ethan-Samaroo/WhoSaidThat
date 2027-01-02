import { Avatar } from "@/components/ui/avatar";
import type { Player } from "@/lib/rooms/queries";

type PlayerListProps = {
  code: string;
  players: Player[];
  /** The signed-in user. */
  viewerId: string;
};

export function PlayerList({ code, players, viewerId }: PlayerListProps) {
  return (
    <ul className="mt-5 flex flex-col gap-4">
      {players.map((player) => (
        <li key={player.user_id} className="flex items-center gap-4">
          <Avatar
            size="small"
            name={player.display_name}
            url={
              player.has_photo
                ? `/rooms/${code}/photos/${player.user_id}`
                : undefined
            }
          />
          <div className="min-w-0">
            <p className="font-semibold wrap-anywhere">
              {player.display_name}
              {player.user_id === viewerId && (
                <span className="font-normal text-muted"> (you)</span>
              )}
            </p>
            {player.is_host && <p className="text-sm text-muted">Host</p>}
          </div>
        </li>
      ))}
    </ul>
  );
}
