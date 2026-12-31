"use client";

import { useSyncExternalStore } from "react";

/** The date in the visitor's own time zone, which only the browser knows. */
export function JoinDate({ date }: { date: string }) {
  // The server and the browser's first render both use UTC, so their text matches. React then
  // switches to the browser's time zone, which is what undefined means here.
  const timeZone = useSyncExternalStore(
    subscribe,
    () => undefined,
    () => "UTC",
  );
  const format = new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeZone,
  });

  return <time dateTime={date}>{format.format(new Date(date))}</time>;
}

/** The time zone doesn't change while the page is open, so there is nothing to listen to. */
function subscribe() {
  return () => {};
}
