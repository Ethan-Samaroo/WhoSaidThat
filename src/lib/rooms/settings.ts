/** These match the rooms table and create_room. Keep them in sync. */
export const GAME_MODES = [
  {
    value: "who_liked",
    title: "Who Liked?",
    description: "Guess who liked a video.",
  },
  {
    value: "who_said_that",
    title: "Who Said That?",
    description: "Guess who sent a message.",
  },
] as const;

export type GameMode = (typeof GAME_MODES)[number]["value"];

export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 12;
export const DEFAULT_MAX_PLAYERS = 8;

const CODE_FORMAT = /^[2-9A-HJ-NP-Z]{6}$/;

export function getGameModeTitle(mode: GameMode): string {
  return GAME_MODES.find(({ value }) => value === mode)!.title;
}

export function isGameMode(value: unknown): value is GameMode {
  return GAME_MODES.some((mode) => mode.value === value);
}

export function isMaxPlayers(value: number): boolean {
  return Number.isInteger(value) && value >= MIN_PLAYERS && value <= MAX_PLAYERS;
}

/** Accepts lowercase letters and spaces. Returns undefined when it can't be a room code. */
export function parseRoomCode(value: string): string | undefined {
  const code = value.replace(/\s/g, "").toUpperCase();
  return CODE_FORMAT.test(code) ? code : undefined;
}
