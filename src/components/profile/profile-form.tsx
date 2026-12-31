"use client";

import { unstable_rethrow } from "next/navigation";
import { useActionState, useRef, useState, type SubmitEvent } from "react";
import { updateProfile, type ProfileErrors } from "@/app/(app)/profile/actions";
import { TextField } from "@/components/ui/text-field";
import {
  normalizeDisplayName,
  validateDisplayName,
} from "@/lib/profiles/display-name";
import { validateUsername } from "@/lib/profiles/username";

type ProfileFormProps = {
  /** The saved values. */
  displayName: string;
  username: string;
};

type FormState = { errors: ProfileErrors; isSaved: boolean };

async function save(_previous: FormState, formData: FormData): Promise<FormState> {
  try {
    const errors = await updateProfile(formData);
    return { errors, isSaved: Object.keys(errors).length === 0 };
  } catch (error) {
    // Lets redirects through, such as to the login page after the session ends.
    unstable_rethrow(error);
    return {
      errors: { form: "We couldn't save your profile. Try again." },
      isSaved: false,
    };
  }
}

export function ProfileForm(saved: ProfileFormProps) {
  const [displayName, setDisplayName] = useState(saved.displayName);
  const [username, setUsername] = useState(saved.username);
  const [browserErrors, setBrowserErrors] = useState<ProfileErrors>();
  const [state, submit, isPending] = useActionState(save, {
    errors: {},
    isSaved: false,
  });
  const displayNameRef = useRef<HTMLInputElement>(null);
  const usernameRef = useRef<HTMLInputElement>(null);

  const errors = browserErrors ?? state.errors;
  // Hides the message again as soon as there is something new to save.
  const showSaved =
    state.isSaved &&
    !browserErrors &&
    displayName === saved.displayName &&
    username === saved.username;

  /** Catches mistakes without a round trip. The server and the database check again. */
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    // Show the names the way they'll be saved.
    const cleanDisplayName = normalizeDisplayName(displayName);
    const cleanUsername = username.trim();
    setDisplayName(cleanDisplayName);
    setUsername(cleanUsername);

    const problems = {
      displayName: validateDisplayName(cleanDisplayName),
      username: validateUsername(cleanUsername),
    };
    if (problems.displayName || problems.username) {
      event.preventDefault();
      setBrowserErrors(problems);
      (problems.displayName ? displayNameRef : usernameRef).current?.focus();
    } else {
      setBrowserErrors(undefined);
    }
  }

  return (
    <form
      action={submit}
      onSubmit={handleSubmit}
      noValidate
      className="mt-6 flex flex-col gap-6"
    >
      <TextField
        ref={displayNameRef}
        label="Display name"
        name="displayName"
        value={displayName}
        onChange={setDisplayName}
        hint="Up to 30 characters."
        error={errors.displayName}
      />
      <TextField
        ref={usernameRef}
        label="Username (optional)"
        name="username"
        value={username}
        onChange={setUsername}
        hint="3 to 20 letters, numbers, or underscores."
        error={errors.username}
        autoCapitalize="none"
      />
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
        <button
          type="submit"
          disabled={isPending}
          className="h-12 rounded-full bg-accent px-7 font-bold text-accent-foreground transition-transform duration-200 active:scale-95 disabled:opacity-60"
        >
          {isPending ? "Saving…" : "Save changes"}
        </button>
        <p
          role="status"
          className={`text-sm font-medium ${errors.form ? "text-coral" : "text-muted"}`}
        >
          {errors.form ?? (showSaved && "Profile saved.")}
        </p>
      </div>
    </form>
  );
}
