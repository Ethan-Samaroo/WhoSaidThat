import type { Ref } from "react";

type TextFieldProps = {
  ref?: Ref<HTMLInputElement>;
  label: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  hint: string;
  /** Replaces the hint while there's a problem. */
  error?: string;
  /** "none" stops phones from capitalizing the first letter. */
  autoCapitalize?: "none" | "characters";
  required?: boolean;
};

export function TextField({
  ref,
  label,
  name,
  value,
  onChange,
  hint,
  error,
  autoCapitalize,
  required,
}: TextFieldProps) {
  const noteId = `${name}-note`;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-sm font-semibold">
        {label}
      </label>
      <input
        ref={ref}
        id={name}
        name={name}
        type="text"
        required={required}
        autoComplete="off"
        autoCapitalize={autoCapitalize}
        spellCheck={false}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={noteId}
        className="h-12 w-full rounded-2xl border border-muted/60 bg-background px-4 text-base aria-invalid:border-coral"
      />
      <p
        id={noteId}
        aria-live="polite"
        className={`text-sm ${error ? "font-medium text-coral" : "text-muted"}`}
      >
        {error ?? hint}
      </p>
    </div>
  );
}
