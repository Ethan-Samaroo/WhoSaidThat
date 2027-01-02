"use client";

import { useState } from "react";

/** The code to share, with buttons that copy it or the room's invite link. */
export function RoomCode({ code }: { code: string }) {
  const [message, setMessage] = useState<string>();

  async function copy(text: string, success: string) {
    const isCopied = await copyText(text);
    setMessage(isCopied ? success : "Nothing was copied. Select the code instead.");
  }

  return (
    <div className="mt-6">
      <p className="text-sm font-semibold">Room code</p>
      <p className="mt-2 font-mono text-4xl font-bold tracking-widest text-accent select-all">
        {code}
      </p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <CopyButton label="Copy code" onClick={() => copy(code, "Code copied.")} />
        <CopyButton
          label="Copy link"
          onClick={() =>
            copy(`${window.location.origin}/rooms/${code}`, "Link copied.")
          }
        />
        <p role="status" className="text-sm font-medium text-muted">
          {message}
        </p>
      </div>
    </div>
  );
}

function CopyButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="h-11 rounded-full border border-border bg-surface-raised px-5 text-sm font-semibold transition-colors hover:border-muted"
    >
      {label}
    </button>
  );
}

async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Browsers only offer that on HTTPS and localhost, so not when testing on a local network.
    return copyFromField(text);
  }
}

/** The older way to copy, which needs the text to be selected on the page. */
function copyFromField(text: string): boolean {
  const button = document.activeElement;
  const field = document.createElement("textarea");
  field.value = text;
  // Keeps phones from opening the keyboard.
  field.readOnly = true;
  field.style.position = "fixed";
  field.style.opacity = "0";
  document.body.append(field);
  field.select();

  const isCopied = document.execCommand("copy");
  field.remove();
  if (button instanceof HTMLElement) button.focus();
  return isCopied;
}
