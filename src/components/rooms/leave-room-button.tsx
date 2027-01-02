"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { leaveRoom } from "@/app/(app)/rooms/actions";

/** For guests only. Hosts get CloseRoomButton instead, and the database refuses to let them leave. */
export function LeaveRoomButton({ code }: { code: string }) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleLeave() {
    setError(undefined);
    startTransition(async () => {
      const message = await leave(code);
      startTransition(() => setError(message));
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <button
        type="button"
        onClick={handleLeave}
        disabled={isPending}
        className="h-11 rounded-full border border-border bg-surface-raised px-5 text-sm font-semibold transition-colors hover:border-muted disabled:opacity-60"
      >
        {isPending ? "Leaving…" : "Leave Room"}
      </button>
      <p role="status" className="text-sm font-medium text-coral">
        {error}
      </p>
    </div>
  );
}

async function leave(code: string): Promise<string | undefined> {
  try {
    return await leaveRoom(code);
  } catch (error) {
    // Lets redirects through, such as to the dashboard after leaving.
    unstable_rethrow(error);
    return "We couldn't take you out of the room. Try again.";
  }
}
