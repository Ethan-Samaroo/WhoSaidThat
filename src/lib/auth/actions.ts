"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  // "local" ends the session on this device only, and works even if Supabase can't be reached.
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
