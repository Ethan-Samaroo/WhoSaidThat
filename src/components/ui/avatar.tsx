import Image from "next/image";

type AvatarProps = {
  name: string;
  url?: string | null;
};

/** Decorative: always shown beside the person's name. Without a photo, shows their initial. */
export function Avatar({ name, url }: AvatarProps) {
  return (
    <span
      aria-hidden="true"
      className="flex size-24 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-raised text-4xl font-semibold text-muted"
    >
      {url ? (
        // Unoptimized because the link is private and changes often, and the file is small.
        <Image src={url} alt="" width={96} height={96} unoptimized />
      ) : (
        // Spreading keeps an emoji or other long character whole.
        [...name][0].toUpperCase()
      )}
    </span>
  );
}
