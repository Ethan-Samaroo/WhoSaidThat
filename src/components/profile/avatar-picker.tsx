"use client";

import { unstable_rethrow } from "next/navigation";
import { useState, useTransition, type ChangeEvent } from "react";
import { uploadAvatar } from "@/app/(app)/profile/actions";
import { Avatar } from "@/components/ui/avatar";
import { AVATAR_SIZE, AVATAR_TYPE } from "@/lib/profiles/avatar";

type AvatarPickerProps = {
  name: string;
  url?: string | null;
};

/** The person's photo, with a button that saves a new one as soon as it's chosen. */
export function AvatarPicker({ name, url }: AvatarPickerProps) {
  const [error, setError] = useState<string>();
  const [isPending, startTransition] = useTransition();

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Lets the same file be chosen again after an error.
    event.target.value = "";
    if (!file) return;

    setError(undefined);
    startTransition(async () => {
      const message = await save(file);
      startTransition(() => setError(message));
    });
  }

  return (
    <div className="flex shrink-0 flex-col items-start gap-3 sm:w-44 sm:items-center">
      <Avatar name={name} url={url} />
      <div className="relative">
        <input
          id="avatar"
          type="file"
          accept="image/*"
          disabled={isPending}
          onChange={handleChange}
          aria-describedby="avatar-note"
          className="peer sr-only"
        />
        <label
          htmlFor="avatar"
          className="flex h-11 cursor-pointer items-center rounded-full border border-border bg-surface-raised px-5 text-sm font-semibold transition-colors peer-disabled:cursor-default peer-disabled:opacity-60 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent hover:border-muted"
        >
          {isPending ? "Saving…" : url ? "Change photo" : "Add photo"}
        </label>
      </div>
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
    return "We couldn't open that file. Try a JPEG or PNG photo.";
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

/**
 * Crops to the center and shrinks, which keeps every photo well under the upload limit.
 * Redrawing the photo also removes hidden data such as the location where it was taken.
 */
async function toSquareJpeg(file: File): Promise<Blob> {
  const image = await createImageBitmap(file);
  const side = Math.min(image.width, image.height);

  const canvas = document.createElement("canvas");
  canvas.width = AVATAR_SIZE;
  canvas.height = AVATAR_SIZE;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas is not available.");

  // JPEG has no transparency, and see-through areas would turn black.
  context.fillStyle = "white";
  context.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);
  context.imageSmoothingQuality = "high";
  context.drawImage(
    image,
    (image.width - side) / 2,
    (image.height - side) / 2,
    side,
    side,
    0,
    0,
    AVATAR_SIZE,
    AVATAR_SIZE,
  );
  image.close();

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Could not create a JPEG.")),
      AVATAR_TYPE,
      0.85,
    );
  });
}
