import "server-only";

import { cache } from "react";
import { createClient } from "@/lib/supabase/server";
import { AVATAR_BUCKET } from "./avatar";

const LINK_SECONDS = 60 * 60;

/**
 * A link to a private photo that expires, or undefined when there's no photo or it can't be
 * linked. Cached so that the header and the page share one link while they render together.
 */
export const createAvatarLink = cache(
  async (path: string | null): Promise<string | undefined> => {
    if (!path) return undefined;

    const supabase = await createClient();
    const { data } = await supabase.storage
      .from(AVATAR_BUCKET)
      .createSignedUrl(path, LINK_SECONDS);
    return data?.signedUrl;
  },
);
