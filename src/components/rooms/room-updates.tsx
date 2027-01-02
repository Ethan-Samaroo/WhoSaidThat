"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

type RoomUpdatesProps = {
  /** This player's own channel. The database sends to it only while they're in the room. */
  channelName: string;
  isHost: boolean;
};

/**
 * Keeps the room up to date. Messages say only that something changed, so this loads the page
 * again, and the server decides what the user can still see.
 */
export function RoomUpdates({ channelName, isHost }: RoomUpdatesProps) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    let channel: ReturnType<typeof supabase.channel> | undefined;
    let isActive = true;

    function reload() {
      // Loading a page while offline would replace it with the browser's error page.
      if (isActive && navigator.onLine) router.refresh();
    }

    async function listen() {
      // Private channels need the user's session before they can be opened.
      await supabase.realtime.setAuth();
      if (!isActive) return;

      channel = supabase
        .channel(channelName, { config: { private: true } })
        .on("broadcast", { event: "players_changed" }, reload)
        .on("broadcast", { event: "room_closed" }, () => {
          // The host's own button already opens the dashboard.
          if (!isHost) router.replace("/dashboard?room=closed");
        })
        // Catches up on anything missed before connecting, reconnecting, or while it fails.
        .subscribe(reload);
    }

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") reload();
    }

    void listen();
    // Phones pause pages in the background, so messages can be missed there.
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      isActive = false;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      if (channel) void supabase.removeChannel(channel);
    };
  }, [channelName, isHost, router]);

  return null;
}
