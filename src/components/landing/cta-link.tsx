import Link from "next/link";

/** The note stays with the button so nobody clicks through expecting a finished game. */
export function CtaLink() {
  return (
    <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-5">
      <Link
        href="/dashboard"
        className="inline-flex h-14 shrink-0 items-center rounded-full bg-accent px-9 text-lg font-bold text-ink shadow-lg shadow-ink/20 transition-transform duration-200 focus-visible:outline-ink active:scale-95 motion-safe:hover:-rotate-2 motion-safe:hover:scale-105"
      >
        Play Now
      </Link>
      <p className="max-w-45 text-center font-semibold text-balance sm:text-left">
        Early preview: games aren&apos;t playable yet.
      </p>
    </div>
  );
}
