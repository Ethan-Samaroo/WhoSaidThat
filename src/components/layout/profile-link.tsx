"use client";

import Image from "next/image";
import { createContext, useContext, useState, type ReactNode } from "react";
import { UserIcon } from "@/components/ui/icons";
import { NavLink } from "./nav-link";

const AvatarLinkContext = createContext<string | undefined>(undefined);

type AvatarLinkProviderProps = {
  url?: string;
  children: ReactNode;
};

/**
 * Shares the user's photo with the header on every page. The app layout provides it, so the photo
 * stays in place between pages and while a page loads.
 */
export function AvatarLinkProvider({ url, children }: AvatarLinkProviderProps) {
  return <AvatarLinkContext value={url}>{children}</AvatarLinkContext>;
}

/** The header's link to the profile page: the user's photo, or an icon without one. */
export function ProfileLink() {
  const url = useContext(AvatarLinkContext);
  // Links expire. Remembering which one failed lets a new link show the photo again.
  const [failedUrl, setFailedUrl] = useState<string>();
  const showPhoto = url !== undefined && url !== failedUrl;

  return (
    <NavLink
      href="/profile"
      className={`flex size-11 shrink-0 items-center justify-center overflow-hidden rounded-full border border-border bg-surface text-muted transition-colors hover:text-foreground aria-[current=page]:bg-surface-raised aria-[current=page]:text-accent ${showPhoto ? "hover:border-muted aria-[current=page]:border-accent" : ""}`}
    >
      {showPhoto ? (
        // Unoptimized because the link is private and changes often, and the file is small.
        <Image
          src={url}
          alt=""
          width={44}
          height={44}
          unoptimized
          onError={() => setFailedUrl(url)}
        />
      ) : (
        <UserIcon width={20} height={20} />
      )}
      <span className="sr-only">Profile</span>
    </NavLink>
  );
}
