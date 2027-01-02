import "server-only";

import { createClient } from "@/lib/supabase/server";
import { parseRoomCode, type GameMode } from "./settings";

export type Room = {
  code: string;
  game_mode: GameMode;
  max_players: number;
};

const ROOM_COLUMNS = "code, game_mode, max_players";

/**
 * The room with this code, or null when it doesn't exist or the user isn't in it. The database
 * only returns rooms the user is in, so the two can't be told apart.
 */
export async function getRoom(code: string): Promise<Room | null> {
  const validCode = parseRoomCode(code);
  if (!validCode) return null;

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rooms")
    .select(ROOM_COLUMNS)
    .eq("code", validCode)
    .maybeSingle<Room>();
  if (error) throw new Error("Could not load the room.", { cause: error });

  return data;
}

/** The room this user is hosting that hasn't finished. The database allows only one. */
export async function getOpenRoom(hostId: string): Promise<Room | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rooms")
    .select(ROOM_COLUMNS)
    .eq("host_id", hostId)
    .neq("status", "finished")
    .maybeSingle<Room>();
  if (error) throw new Error("Could not load the open room.", { cause: error });

  return data;
}
