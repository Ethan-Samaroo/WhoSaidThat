"use client";

import { unstable_rethrow } from "next/navigation";
import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
  type SubmitEvent,
} from "react";
import {
  completeOnboarding,
  type OnboardingErrors,
} from "@/app/(marketing)/onboarding/actions";
import { Avatar } from "@/components/ui/avatar";
import { PhotoInput } from "@/components/ui/photo-input";
import { TextField } from "@/components/ui/text-field";
import {
  normalizeDisplayName,
  validateDisplayName,
} from "@/lib/profiles/display-name";
import { toSquareJpeg, UNREADABLE_PHOTO } from "@/lib/profiles/square-jpeg";

type Photo = { file: Blob; previewUrl: string };

type FormState = {
  errors: OnboardingErrors;
  /** The photo that was sent, so its error disappears once another is chosen. */
  photo?: Photo;
};

/** The name starts empty on purpose, so nobody shares their Google name without choosing to. */
export function OnboardingForm() {
  const [displayName, setDisplayName] = useState("");
  const [nameError, setNameError] = useState<string>();
  const [photo, setPhoto] = useState<Photo>();
  const [openError, setOpenError] = useState<string>();
  const [isOpening, startOpening] = useTransition();
  const [state, submit, isSaving] = useActionState(save, { errors: {} });
  const nameRef = useRef<HTMLInputElement>(null);

  const isBusy = isOpening || isSaving;
  const photoError =
    openError ?? (state.photo === photo ? state.errors.photo : undefined);

  // Frees the preview's memory when the photo is replaced or removed, or the page closes.
  useEffect(() => {
    if (photo) return () => URL.revokeObjectURL(photo.previewUrl);
  }, [photo]);

  /** Nothing is uploaded until the form is sent. */
  async function save(
    _previous: FormState,
    formData: FormData,
  ): Promise<FormState> {
    if (photo) formData.set("avatar", photo.file);
    try {
      return { errors: await completeOnboarding(formData), photo };
    } catch (error) {
      // Lets redirects through, such as to the dashboard when everything was saved.
      unstable_rethrow(error);
      return {
        errors: { form: "We couldn't save your profile. Try again." },
        photo,
      };
    }
  }

  function handlePick(picked: File) {
    setOpenError(undefined);
    startOpening(async () => {
      try {
        const file = await toSquareJpeg(picked);
        const previewUrl = URL.createObjectURL(file);
        startOpening(() => setPhoto({ file, previewUrl }));
      } catch {
        startOpening(() => setOpenError(UNREADABLE_PHOTO));
      }
    });
  }

  function handleRemove() {
    setPhoto(undefined);
    setOpenError(undefined);
  }

  /** Catches mistakes without a round trip. The server and the database check again. */
  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    const problem = validateDisplayName(normalizeDisplayName(displayName));
    setNameError(problem);
    if (problem) {
      event.preventDefault();
      nameRef.current?.focus();
    }
  }

  return (
    <form
      action={submit}
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6"
    >
      <TextField
        ref={nameRef}
        label="Display name"
        name="displayName"
        value={displayName}
        onChange={setDisplayName}
        hint="Up to 30 characters."
        error={nameError ?? state.errors.displayName}
        required
      />

      <div role="group" aria-labelledby="photo-label">
        <p id="photo-label" className="text-sm font-semibold">
          Profile photo (optional)
        </p>
        <div className="mt-3 flex items-center gap-5">
          <Avatar url={photo?.previewUrl} />
          <div className="flex flex-col items-start gap-1">
            <PhotoInput
              label={
                isOpening ? "Opening…" : photo ? "Change photo" : "Add photo"
              }
              disabled={isBusy}
              describedBy="photo-note"
              onPick={handlePick}
            />
            {photo && (
              <button
                type="button"
                onClick={handleRemove}
                disabled={isBusy}
                className="h-11 px-5 text-sm font-semibold text-muted transition-colors hover:text-foreground disabled:opacity-60"
              >
                Remove photo
              </button>
            )}
          </div>
        </div>
        <p
          id="photo-note"
          aria-live="polite"
          className={`mt-3 text-sm ${photoError ? "font-medium text-coral" : "text-muted"}`}
        >
          {photoError ?? "You can add or change it later on your profile."}
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <button
          type="submit"
          disabled={isBusy}
          className="h-14 rounded-full bg-accent px-9 text-lg font-bold text-ink transition-transform duration-200 active:scale-95 disabled:opacity-60"
        >
          {isSaving ? "Saving…" : "Continue"}
        </button>
        <p
          role="status"
          className="text-sm font-medium text-coral empty:hidden"
        >
          {state.errors.form}
        </p>
      </div>
    </form>
  );
}
