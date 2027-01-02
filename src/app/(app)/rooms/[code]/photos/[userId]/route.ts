import type { NextRequest } from "next/server";
import { getProfile } from "@/lib/auth/session";
import { AVATAR_BUCKET, AVATAR_TYPE, getAvatarPath } from "@/lib/profiles/avatar";
import { cleanAvatar } from "@/lib/profiles/clean-avatar";
import { getRoomPlayers } from "@/lib/rooms/queries";
import { parseRoomCode } from "@/lib/rooms/settings";
import { createClient } from "@/lib/supabase/server";

/**
 * A player's photo, for people who are in the same open room right now. That's checked on every
 * request, and nothing may store the photo, so access ends as soon as someone leaves.
 *
 * Users can upload files to Storage without going through the app, so the photo is checked and
 * cleaned here too. Other players never get the stored file itself.
 */
export async function GET(
  _request: NextRequest,
  { params }: RouteContext<"/rooms/[code]/photos/[userId]">,
) {
  const { code: rawCode, userId } = await params;
  const code = parseRoomCode(rawCode);
  const viewer = await getProfile();
  if (!code || !viewer?.onboarding_completed) return photoNotFound();

  const players = await getRoomPlayers(code);
  const owner = players.find((player) => player.user_id === userId);
  if (!owner?.has_photo) return photoNotFound();

  // This uses the viewer's own session, so the Storage policies check the room again.
  const supabase = await createClient();
  const { data: file } = await supabase.storage
    .from(AVATAR_BUCKET)
    // Supabase's CDN can keep a file for people who have already loaded it. A new address each
    // time makes sure that the policies are always asked.
    .download(getAvatarPath(owner.user_id), {
      cacheNonce: crypto.randomUUID(),
    });
  const photo = file && (await cleanAvatar(new Uint8Array(await file.arrayBuffer())));
  if (!photo) return photoNotFound();

  return new Response(new Uint8Array(photo), {
    headers: {
      "Content-Type": AVATAR_TYPE,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Cross-Origin-Resource-Policy": "same-origin",
    },
  });
}

/** The same answer for every reason, so it doesn't reveal who is in which room. */
function photoNotFound() {
  return new Response(null, {
    status: 404,
    headers: { "Cache-Control": "private, no-store" },
  });
}
