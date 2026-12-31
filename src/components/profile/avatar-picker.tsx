"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition } from "react";
import { uploadAvatar } from "@/app/(app)/profile/actions";
import { Avatar } from "@/components/ui/avatar";
import { PhotoInput } from "@/components/ui/photo-input";
import { toSquareJpeg, UNREADABLE_PHOTO } from "@/lib/profiles/square-jpeg";

type AvatarPickerProps = {
  name: string;
  url?: string;
};

/** The person's photo, with a button that saves a new one as soon as it's chosen. */
export function AvatarPicker({ name, url }: AvatarPickerProps) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handlePick(file: File) {
    setError(undefined);
    startTransition(async () => {
      const message = await save(file);
      startTransition(() => setError(message));
    });
  }

  return (
    <div className="flex shrink-0 flex-col items-start gap-3 sm:w-44 sm:items-center">
      <Avatar name={name} url={url} />
      <PhotoInput
        label={isPending ? "Saving…" : url ? "Change photo" : "Add photo"}
        disabled={isPending}
        describedBy="avatar-note"
        onPick={handlePick}
      />
      <p
        id="avatar-note"
        aria-live="polite"
        className="text-sm font-medium text-coral empty:hidden sm:text-center"
      >
        {error}
      </p>
    </div>
  );
}

/** Returns a message when the photo can't be saved. */
async function save(file: File): Promise<string | undefined> {
  let photo: Blob;
  try {
    photo = await toSquareJpeg(file);
  } catch {
    return UNREADABLE_PHOTO;
  }

  const formData = new FormData();
  formData.set("avatar", photo);
  try {
    return await uploadAvatar(formData);
  } catch (error) {
    // Lets redirects through, such as to the login page after the session ends.
    unstable_rethrow(error);
    return "We couldn't save your photo. Try again.";
  }
}
