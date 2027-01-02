"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { closeRoom } from "@/app/(app)/rooms/actions";

export function CloseRoomButton({ code }: { code: string }) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleClose() {
    setError(undefined);
    startTransition(async () => {
      const message = await close(code);
      startTransition(() => setError(message));
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
      <button
        type="button"
        onClick={handleClose}
        disabled={isPending}
        className="h-11 rounded-full border border-border bg-surface-raised px-5 text-sm font-semibold transition-colors hover:border-muted disabled:opacity-60"
      >
        {isPending ? "Closing…" : "Close room"}
      </button>
      <p role="status" className="text-sm font-medium text-coral">
        {error}
      </p>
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
