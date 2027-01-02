"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";
import { createRoom } from "@/app/(app)/rooms/actions";
import {
  DEFAULT_MAX_PLAYERS,
  GAME_MODES,
  MAX_PLAYERS,
  MIN_PLAYERS,
} from "@/lib/rooms/settings";

const PLAYER_COUNTS = Array.from(
  { length: MAX_PLAYERS - MIN_PLAYERS + 1 },
  (_, i) => MIN_PLAYERS + i,
);

export function CreateRoomForm() {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  /** Not a form action, because React would reset the choices after an error. */
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError(undefined);
    startTransition(async () => {
      const message = await create(formData);
      startTransition(() => setError(message));
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex max-w-2xl flex-col gap-8 rounded-3xl border border-border bg-surface p-5 sm:p-6"
    >
      <fieldset>
        <legend className="text-sm font-semibold">Game mode</legend>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {GAME_MODES.map(({ value, title, description }, i) => (
            <label
              key={value}
              className="flex cursor-pointer gap-3 rounded-2xl border border-border bg-background p-4 transition-colors has-checked:border-accent has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent hover:border-muted hover:has-checked:border-accent"
            >
              <input
                type="radio"
                name="gameMode"
                value={value}
                defaultChecked={i === 0}
                className="mt-1 size-4 shrink-0 accent-accent outline-none"
              />
              <span className="flex flex-col gap-1">
                <span className="font-semibold">{title}</span>
                <span className="text-sm leading-6 text-muted">
                  {description}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="maxPlayers" className="text-sm font-semibold">
          Player limit
        </label>
        <select
          id="maxPlayers"
          name="maxPlayers"
          defaultValue={DEFAULT_MAX_PLAYERS}
          aria-describedby="maxPlayers-note"
          className="h-12 w-full rounded-2xl border border-muted/60 bg-background px-4 text-base sm:w-48"
        >
          {PLAYER_COUNTS.map((count) => (
            <option key={count} value={count}>
              {count} players
            </option>
          ))}
        </select>
        <p id="maxPlayers-note" className="text-sm text-muted">
          Includes you.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          type="submit"
          disabled={isPending}
          className="h-12 rounded-full bg-accent px-7 font-bold text-accent-foreground transition-transform duration-200 active:scale-95 disabled:opacity-60"
        >
          {isPending ? "Creating…" : "Create room"}
        </button>
        <p role="status" className="text-sm font-medium text-coral">
          {error}
        </p>
      </div>
    </form>
  );
}

async function create(formData: FormData): Promise<string | undefined> {
  try {
    return await createRoom(formData);
  } catch (error) {
    // Lets redirects through, such as to the new room.
    unstable_rethrow(error);
    return "We couldn't create your room. Try again.";
  }
}
