"use server";

import { redirect } from "next/navigation";
import { requireOnboardedProfile } from "@/lib/auth/session";
import { getOpenRoom } from "@/lib/rooms/queries";
import {
  isGameMode,
  isMaxPlayers,
  MAX_PLAYERS,
  MIN_PLAYERS,
} from "@/lib/rooms/settings";
import { createClient } from "@/lib/supabase/server";

const UNIQUE_VIOLATION = "23505";

/** Opens the new room, or returns a message when it can't be created. */
export async function createRoom(
  formData: FormData,
): Promise<string | undefined> {
  const { id } = await requireOnboardedProfile();

  const gameMode = formData.get("gameMode");
  if (!isGameMode(gameMode)) return "Choose a game mode.";
  const maxPlayers = Number(formData.get("maxPlayers"));
  if (!isMaxPlayers(maxPlayers)) {
    return `Choose ${MIN_PLAYERS} to ${MAX_PLAYERS} players.`;
  }

  // The database picks the code and takes the host from the session.
  const supabase = await createClient();
  const { data: code, error } = await supabase.rpc("create_room", {
    new_game_mode: gameMode,
    new_max_players: maxPlayers,
  });
  if (error?.code === UNIQUE_VIOLATION) {
    // They already have an open room, for example from a double click or another tab.
    const openRoom = await getOpenRoom(id);
    if (openRoom) redirect(`/rooms/${openRoom.code}`);
  }
  if (error) return "We couldn't create your room. Try again.";

  redirect(`/rooms/${code}`);
}

/** Deletes the room and opens the dashboard, or returns a message when it can't be closed. */
export async function closeRoom(code: string): Promise<string | undefined> {
  const { id } = await requireOnboardedProfile();

  // The database also checks that the user is the host and that the game hasn't started.
  const supabase = await createClient();
  const { data: closed, error } = await supabase
    .from("rooms")
    .delete()
    .eq("code", code)
    .eq("host_id", id)
    .eq("status", "waiting")
    .select("id");
  if (error) return "We couldn't close your room. Try again.";
  if (closed.length === 0) {
    return "This room is already closed, or its game has started.";
  }

  redirect("/dashboard");
}
