"use server";

import { redirect } from "next/navigation";
import { requireOnboardedProfile } from "@/lib/auth/session";
import { getOpenRoom } from "@/lib/rooms/queries";
import {
  isGameMode,
  isMaxPlayers,
  MAX_PLAYERS,
  MIN_PLAYERS,
  parseRoomCode,
} from "@/lib/rooms/settings";
import { createClient } from "@/lib/supabase/server";

const UNIQUE_VIOLATION = "23505";

/** What join_room returns when it doesn't let someone in. */
const JOIN_PROBLEMS: Record<string, string> = {
  not_found: "We couldn't find an open room with that code.",
  started: "That game has already started.",
  full: "That room is full.",
  in_another_room: "You're already in another room. Leave it first.",
  too_many_attempts: "Too many wrong codes. Try again in 10 minutes.",
};

/** Opens the new room, or returns a message when it can't be created. */
export async function createRoom(
  formData: FormData,
): Promise<string | undefined> {
  await requireOnboardedProfile();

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
    const openRoom = await getOpenRoom();
    if (openRoom) redirect(`/rooms/${openRoom.code}`);
  }
  if (error) return "We couldn't create your room. Try again.";

  redirect(`/rooms/${code}`);
}

/** Opens the room, or returns a message when the user can't join it. */
export async function joinRoom(
  formData: FormData,
): Promise<string | undefined> {
  await requireOnboardedProfile();

  const code = parseRoomCode(String(formData.get("code") ?? ""));
  if (!code) return "Enter the six-character code. It never has 0, O, 1, or I.";

  const supabase = await createClient();
  const { data: result, error } = await supabase.rpc("join_room", {
    room_code: code,
  });
  if (error) return "We couldn't join the room. Try again.";
  if (result !== "joined") {
    return JOIN_PROBLEMS[result] ?? "We couldn't join the room. Try again.";
  }

  redirect(`/rooms/${code}`);
}

/** For guests. Opens the dashboard, or returns a message when the user can't leave. */
export async function leaveRoom(code: string): Promise<string | undefined> {
  await requireOnboardedProfile();

  const supabase = await createClient();
  const { data: result, error } = await supabase.rpc("leave_room", {
    room_code: code,
  });
  if (error) return "We couldn't take you out of the room. Try again.";
  if (result === "is_host") {
    return "You're the host, so close the room instead.";
  }
  if (result === "started") {
    return "The game has started, so you can't leave now.";
  }

  // Either they just left, or they had already left in another tab.
  redirect("/dashboard");
}

/**
 * For the host. Ends the room for everyone and opens the dashboard, or returns a message when it
 * can't be closed.
 */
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
