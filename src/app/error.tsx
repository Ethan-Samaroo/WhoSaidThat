"use client";

/** Shown when a page can't load, for example because the database can't be reached. */
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 px-4 py-12 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">
        Something went wrong
      </h1>
      <p className="leading-7 text-muted">
        We couldn&apos;t load this page. Try again in a moment.
      </p>
      <button
        type="button"
        onClick={() => retry()}
        className="mt-3 h-12 rounded-full bg-accent px-7 font-bold text-accent-foreground"
      >
        Try again
      </button>
    </main>
  );
}
