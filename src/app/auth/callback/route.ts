import type { NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Where Supabase sends people after Google. The code only works in the browser that started
 * signing in, which holds the matching cookie.
 */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    // The dashboard sends people who haven't chosen a display name to onboarding.
    return redirectTo(error ? "/login?error=failed" : "/dashboard");
  }

  // Google reports a cancelled sign-in as access_denied. Supabase uses that value for its own
  // errors too, but adds an error_code.
  const isCancelled =
    searchParams.get("error") === "access_denied" &&
    !searchParams.has("error_code");
  return redirectTo(`/login?error=${isCancelled ? "cancelled" : "failed"}`);
}

/** Only ever called with fixed paths, so a crafted link can't send people to another site. */
function redirectTo(path: string) {
  return new Response(null, {
    status: 303,
    headers: {
      Location: path,
      // This response can set session cookies, so no cache may store it.
      "Cache-Control": "private, no-store",
    },
  });
}
