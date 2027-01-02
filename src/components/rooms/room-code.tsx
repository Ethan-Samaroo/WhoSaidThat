"use client";

import { useState } from "react";

/** The code to share, with a button that copies it. */
export function RoomCode({ code }: { code: string }) {
  const [message, setMessage] = useState<string>();

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setMessage("Copied.");
    } catch {
      // Browsers can block copying, for example on pages that don't use HTTPS.
      setMessage("Couldn't copy. Select the code instead.");
    }
  }

  return (
    <div className="mt-6">
      <p className="text-sm font-semibold">Room code</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-3">
        <p className="font-mono text-4xl font-bold tracking-widest text-accent select-all">
          {code}
        </p>
        <button
          type="button"
          onClick={handleCopy}
          className="h-11 rounded-full border border-border bg-surface-raised px-5 text-sm font-semibold transition-colors hover:border-muted"
        >
          Copy code
        </button>
        <p role="status" className="text-sm font-medium text-muted">
          {message}
        </p>
      </div>
    </div>
  );
}
