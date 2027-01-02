import { cookies } from "next/headers";
import { parseRoomCode } from "./settings";

/**
 * Remembers which room a signed-out visitor was invited to while they sign in with Google and
 * finish onboarding. It only ever holds a room code, so it can't send anyone to another site.
 */
export const INVITE_COOKIE = "room_invite";
export const INVITE_SECONDS = 60 * 60;

/** The code in a room's address, which is also its invite link. */
export function getInvitedRoomCode(pathname: string): string | undefined {
  const [, section, code, ...rest] = pathname.split("/");
  return section === "rooms" && code && rest.length === 0
    ? parseRoomCode(code)
    : undefined;
}

/** Where to go instead of the dashboard, if the user came from an invite link. */
export async function getInvitePath(): Promise<string | undefined> {
  const code = parseRoomCode((await cookies()).get(INVITE_COOKIE)?.value ?? "");
  return code && `/rooms/${code}`;
}

/** Only works in Server Actions and Route Handlers. */
export async function forgetInvite() {
  (await cookies()).delete(INVITE_COOKIE);
}
