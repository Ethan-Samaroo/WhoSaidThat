import Link from "next/link";
import { PageFrame } from "@/components/layout/page-frame";

/** Looks the same for a room that doesn't exist and a room the user isn't in. */
export default function RoomNotFound() {
  return (
    <PageFrame title="Room">
      <div className="flex max-w-2xl flex-col items-start rounded-3xl border border-border bg-surface p-5 sm:p-6">
        <h2 className="text-2xl font-semibold tracking-tight">
          Room not found
        </h2>
        <p className="mt-2 leading-7 text-muted">
          It may have been closed, or you might not be in it.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 flex h-12 items-center rounded-full bg-accent px-7 font-bold text-accent-foreground transition-transform duration-200 active:scale-95"
        >
          Back to Home
        </Link>
      </div>
    </PageFrame>
  );
}
