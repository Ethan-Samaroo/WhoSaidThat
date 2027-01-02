"use client";

import Image from "next/image";
import { useState } from "react";
import { UserIcon } from "./icons";

type AvatarProps = {
  /** Left out before the person has chosen a name. */
  name?: string;
  url?: string;
  size?: "small" | "large";
};

const SIZES = {
  small: { pixels: 48, className: "size-12 text-lg" },
  large: { pixels: 96, className: "size-24 text-4xl" },
};

/** Decorative: always shown beside text. Without a photo, shows an initial or an icon. */
export function Avatar({ name, url, size = "large" }: AvatarProps) {
  // Remembering which photo failed lets a new one show.
  const [failedUrl, setFailedUrl] = useState<string>();
  const { pixels, className } = SIZES[size];

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-raised font-semibold text-muted ${className}`}
    >
      {url && url !== failedUrl ? (
        // Unoptimized because the link is private and changes often, and the file is small.
        <Image
          src={url}
          alt=""
          width={pixels}
          height={pixels}
          unoptimized
          onError={() => setFailedUrl(url)}
        />
      ) : name ? (
        // Spreading keeps an emoji or other long character whole.
        [...name][0].toUpperCase()
      ) : (
        <UserIcon width={40} height={40} />
      )}
    </span>
  );
}
