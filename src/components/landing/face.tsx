import type { ReactNode } from "react";

const INK = "#0b0c0f";

const FACES = {
  grin: (
    <>
      <path d="M38 12 32-3l13 8 6-11 6 11 13-7-7 15Z" fill={INK} />
      <circle cx="50" cy="52" r="44" fill="#ffc62e" />
      <circle cx="35" cy="46" r="5" fill={INK} />
      <circle cx="65" cy="46" r="5" fill={INK} />
      <path d="M31 59h38a19 19 0 0 1-38 0Z" fill={INK} />
    </>
  ),
  smirk: (
    <>
      <rect x="6" y="10" width="88" height="86" rx="34" fill="#7fd8ff" />
      <path d="M4 38C4 12 24 0 50 0s46 12 46 38Z" fill={INK} />
      <path
        d="M27 52h15M58 52h15M38 74q18 6 28-8"
        fill="none"
        stroke={INK}
        strokeWidth="6"
        strokeLinecap="round"
      />
    </>
  ),
  gasp: (
    <>
      <circle cx="17" cy="17" r="15" fill="#8d72f5" />
      <circle cx="83" cy="17" r="15" fill="#8d72f5" />
      <circle cx="50" cy="52" r="44" fill="#c3b1ff" />
      <circle cx="34" cy="45" r="10" fill="#fff" />
      <circle cx="66" cy="45" r="10" fill="#fff" />
      <circle cx="34" cy="45" r="4.5" fill={INK} />
      <circle cx="66" cy="45" r="4.5" fill={INK} />
      <ellipse cx="50" cy="73" rx="8" ry="10" fill={INK} />
    </>
  ),
  sideEye: (
    <>
      <rect x="6" y="8" width="88" height="88" rx="40" fill="#46e0a8" />
      <g stroke={INK} strokeWidth="5">
        <circle cx="32" cy="47" r="15" fill="#fff" />
        <circle cx="68" cy="47" r="15" fill="#fff" />
        <path d="M47 47h6M36 77h24" strokeLinecap="round" />
      </g>
      <circle cx="39" cy="48" r="5" fill={INK} />
      <circle cx="75" cy="48" r="5" fill={INK} />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type FaceName = keyof typeof FACES;

/** Decorative illustrated player. */
export function Face({
  name,
  className = "",
}: {
  name: FaceName;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 100 100"
      aria-hidden="true"
      className={`overflow-visible ${className}`}
    >
      {FACES[name]}
    </svg>
  );
}
