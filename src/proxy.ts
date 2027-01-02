import type { NextRequest } from "next/server";
import {
  getInvitedRoomCode,
  INVITE_COOKIE,
  INVITE_SECONDS,
} from "@/lib/rooms/invite";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  const { response, isSignedIn } = await updateSession(request);

  // The page sends signed-out visitors to sign in. Afterwards, they come back to this room.
  const code = getInvitedRoomCode(request.nextUrl.pathname);
  if (code && !isSignedIn) {
    response.cookies.set(INVITE_COOKIE, code, {
      httpOnly: true,
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
      maxAge: INVITE_SECONDS,
    });
  }

  return response;
}

export const config = {
  matcher: [
    // Every path except Next.js static files, optimized images, the favicon, and image files.
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
