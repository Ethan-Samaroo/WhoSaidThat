import Image from "next/image";
import { UserIcon } from "./icons";

type AvatarProps = {
  /** Left out before the person has chosen a name. */
  name?: string;
  url?: string;
};

/** Decorative: always shown beside text. Without a photo, shows an initial or an icon. */
export function Avatar({ name, url }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-raised text-4xl font-semibold text-muted"
    >
      {url ? (
        // Unoptimized because the link is private and changes often, and the file is small.
        <Image src={url} alt="" width={96} height={96} unoptimized />
      ) : name ? (
        // Spreading keeps an emoji or other long character whole.
        [...name][0].toUpperCase()
      ) : (
        <UserIcon width={40} height={40} />
      )}
    </span>
  );
}
