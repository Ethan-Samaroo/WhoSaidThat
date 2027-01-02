import Link from "next/link";
import type { IconComponent } from "@/components/ui/icons";

type ActionCardProps = {
  icon: IconComponent;
  title: string;
  description: string;
  /** Omitted while the page doesn't exist yet; the card then says it's coming soon. */
  href?: string;
  variant?: "primary" | "secondary";
};

const VARIANTS = {
  primary: {
    card: "border-transparent bg-accent text-accent-foreground",
    icon: "bg-accent-foreground/10",
    badge: "bg-accent-foreground/10",
    description: "text-accent-foreground/80",
  },
  secondary: {
    card: "border-border bg-surface",
    icon: "bg-surface-raised",
    badge: "bg-surface-raised text-muted",
    description: "text-muted",
  },
};

export function ActionCard({
  icon: Icon,
  title,
  description,
  href,
  variant = "secondary",
}: ActionCardProps) {
  const styles = VARIANTS[variant];
  const className = `flex items-center gap-4 rounded-3xl border p-5 text-left sm:p-6 ${styles.card}`;

  const content = (
    <>
      <span
        className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${styles.icon}`}
      >
        <Icon />
      </span>
      <span className="flex flex-col gap-1">
        <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
          <span className="text-lg font-semibold">{title}</span>
          {!href && (
            <span
              className={`rounded-full px-2 py-0.5 text-xs font-medium ${styles.badge}`}
            >
              Coming soon
            </span>
          )}
        </span>
        <span className={`text-sm ${styles.description}`}>{description}</span>
      </span>
    </>
  );

  if (!href) {
    return (
      <button type="button" aria-disabled="true" className={className}>
        {content}
      </button>
    );
  }

  return (
    <Link
      href={href}
      className={`transition-transform duration-200 active:scale-98 ${className}`}
    >
      {content}
    </Link>
  );
}
