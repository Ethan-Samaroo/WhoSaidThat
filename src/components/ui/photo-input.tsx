import type { ChangeEvent } from "react";

type PhotoInputProps = {
  label: string;
  disabled: boolean;
  /** The id of the element that shows problems with the photo. */
  describedBy: string;
  onPick: (file: File) => void;
};

/** A button that opens the device's photo picker. */
export function PhotoInput({
  label,
  disabled,
  describedBy,
  onPick,
}: PhotoInputProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    // Lets the same file be chosen again after an error.
    event.target.value = "";
    if (file) onPick(file);
  }

  return (
    <div className="relative">
      <input
        id="avatar"
        type="file"
        accept="image/*"
        disabled={disabled}
        onChange={handleChange}
        aria-describedby={describedBy}
        className="peer sr-only"
      />
      <label
        htmlFor="avatar"
        className="flex h-11 cursor-pointer items-center rounded-full border border-border bg-surface-raised px-5 text-sm font-semibold transition-colors peer-disabled:cursor-default peer-disabled:opacity-60 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent hover:border-muted"
      >
        {label}
      </label>
    </div>
  );
}
