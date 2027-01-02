import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refreshes the Supabase session and passes new cookies to both the page and the browser.
 * This does not protect routes: pages and Server Actions must do their own auth checks.
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request });

  // Create a new client for every request so sessions are never shared between users.
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          // Update the request first so the page rendered now sees the new session.
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
          // Stops CDNs from caching one user's session cookies and serving them to others.
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value),
          );
        },
      },
    },
  );

  // Do not run code between createServerClient and getClaims, and do not remove this call:
  // it is what refreshes an expired session.
  const { data } = await supabase.auth.getClaims();

  // Return this exact response. A different one must copy its cookies and cache headers,
  // or the browser and server sessions fall out of sync.
  return { response: supabaseResponse, isSignedIn: data !== null };
}
