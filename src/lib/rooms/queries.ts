import "server-only";

import { createClient } from "@/lib/supabase/server";
import type { GameMode } from "./settings";

export type Room = {
  id: string;
  code: string;
  game_mode: GameMode;
  max_players: number;
};

export type Player = {
  user_id: string;
  display_name: string;
  has_photo: boolean;
  is_host: boolean;
};

const ROOM_COLUMNS = "id, code, game_mode, max_players";

/**
 * The room with this code, or null when it doesn't exist or the user isn't in it. The database
 * only returns rooms the user is in, so the two can't be told apart.
 */
export async function getRoom(code: string): Promise<Room | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rooms")
    .select(ROOM_COLUMNS)
    .eq("code", code)
    .maybeSingle<Room>();
  if (error) throw new Error("Could not load the room.", { cause: error });

  return data;
}

/** The unfinished room this user is in, as host or guest. The database allows only one. */
export async function getOpenRoom(): Promise<Room | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("rooms")
    .select(ROOM_COLUMNS)
    .neq("status", "finished")
    .maybeSingle<Room>();
  if (error) throw new Error("Could not load the open room.", { cause: error });

  return data;
}

/** Everyone in an open room, host first. Empty unless the user is in it too. */
export async function getRoomPlayers(code: string): Promise<Player[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_room_players", {
    room_code: code,
  });
  if (error) throw new Error("Could not load the players.", { cause: error });

  return data;
}
