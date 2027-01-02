"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { closeRoom } from "@/app/(app)/rooms/actions";

type CloseRoomButtonProps = {
  code: string;
  /** Asks first, because closing sends everyone else out too. */
  hasGuests: boolean;
};

/** For the host only. */
export function CloseRoomButton({ code, hasGuests }: CloseRoomButtonProps) {
  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleClose() {
    if (hasGuests && !isAsking) {
      setIsAsking(true);
      return;
    }

    setError(undefined);
    startTransition(async () => {
      const message = await close(code);
      startTransition(() => {
        setError(message);
        setIsAsking(false);
      });
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <p role="status" className="text-sm leading-6 text-muted">
        {isAsking
          ? "Close the room for everyone? All players will be sent out."
          : "Closing the room ends it for everyone."}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleClose}
          disabled={isPending}
          className={`h-11 rounded-full border px-5 text-sm font-semibold transition-colors disabled:opacity-60 ${isAsking ? "border-coral text-coral" : "border-border bg-surface-raised hover:border-muted"}`}
        >
          {isPending
            ? "Closing…"
            : isAsking
              ? "Yes, close for everyone"
              : "Close Room"}
        </button>
        {isAsking && !isPending && (
          <button
            type="button"
            onClick={() => setIsAsking(false)}
            className="h-11 rounded-full border border-border bg-surface-raised px-5 text-sm font-semibold transition-colors hover:border-muted"
          >
            Keep it open
          </button>
        )}
        <p role="status" className="text-sm font-medium text-coral">
          {error}
        </p>
      </div>
    </div>
  );
}

async function close(code: string): Promise<string | undefined> {
  try {
    return await closeRoom(code);
  } catch (error) {
    // Lets redirects through, such as to the dashboard after closing.
    unstable_rethrow(error);
    return "We couldn't close your room. Try again.";
  }
}
