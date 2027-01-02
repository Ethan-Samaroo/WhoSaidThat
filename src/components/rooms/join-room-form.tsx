"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition, type SubmitEvent } from "react";
import { joinRoom } from "@/app/(app)/rooms/actions";
import { TextField } from "@/components/ui/text-field";

/** The code is filled in already when someone opens an invite link. */
export function JoinRoomForm({ invitedCode = "" }: { invitedCode?: string }) {
  const [code, setCode] = useState(invitedCode);
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    setError(undefined);
    startTransition(async () => {
      const message = await join(formData);
      startTransition(() => setError(message));
    });
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col items-start gap-6"
    >
      <div className="w-full sm:max-w-xs">
        <TextField
          label="Room code"
          name="code"
          value={code}
          onChange={(value) => setCode(value.toUpperCase())}
          hint="Six letters and numbers."
          error={error}
          autoCapitalize="characters"
          required
        />
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="h-12 rounded-full bg-accent px-7 font-bold text-accent-foreground transition-transform duration-200 active:scale-95 disabled:opacity-60"
      >
        {isPending ? "Joining…" : "Join room"}
      </button>
    </form>
  );
}

async function join(formData: FormData): Promise<string | undefined> {
  try {
    return await joinRoom(formData);
  } catch (error) {
    // Lets redirects through, such as to the room.
    unstable_rethrow(error);
    return "We couldn't join the room. Try again.";
  }
}
