"use client";

import { useActionState, useRef, useState, type SubmitEvent } from "react";
import { completeOnboarding } from "@/app/(marketing)/onboarding/actions";
import {
  normalizeDisplayName,
  validateDisplayName,
} from "@/lib/profiles/display-name";

/** Starts empty on purpose, so nobody shares their Google name without choosing to. */
export function DisplayNameForm() {
  const [displayName, setDisplayName] = useState("");
  const [browserError, setBrowserError] = useState<string>();
  const [serverError, submit, isPending] = useActionState(
    completeOnboarding,
    undefined,
  );
  const inputRef = useRef<HTMLInputElement>(null);
  const error = browserError ?? serverError;

  /** Catches mistakes without a round trip. The server and the database check again. */
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    const problem = validateDisplayName(normalizeDisplayName(displayName));
    setBrowserError(problem);
    if (problem) {
      event.preventDefault();
      inputRef.current?.focus();
    }
  }

  return (
    <form
      action={submit}
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-2">
        <label htmlFor="displayName" className="text-sm font-semibold">
          Display name
        </label>
        <input
          ref={inputRef}
          id="displayName"
          name="displayName"
          type="text"
          required
          autoComplete="off"
          value={displayName}
          onChange={(event) => setDisplayName(event.target.value)}
          aria-invalid={error ? true : undefined}
          aria-describedby="displayName-note"
          className="h-12 w-full rounded-2xl border border-muted/60 bg-background px-4 text-base aria-invalid:border-coral"
        />
        <p
          id="displayName-note"
          aria-live="polite"
          className={`text-sm ${error ? "font-medium text-coral" : "text-muted"}`}
        >
          {error ?? "Up to 30 characters."}
        </p>
      </div>
      <button
        type="submit"
        disabled={isPending}
        className="h-14 rounded-full bg-accent px-9 text-lg font-bold text-ink transition-transform duration-200 active:scale-95 disabled:opacity-60"
      >
        {isPending ? "Saving…" : "Continue"}
      </button>
    </form>
  );
}
