import type { IconComponent } from "@/components/ui/icons";

type ActionCardProps = {
  icon: IconComponent;
  title: string;
  description: string;
  variant?: "primary" | "secondary";
};

const VARIANTS = {
  primary: {
    card: "border-transparent bg-accent text-accent-foreground hover:bg-accent/90",
    icon: "bg-accent-foreground/10",
    description: "text-accent-foreground/80",
  },
  secondary: {
    card: "border-border bg-surface hover:bg-surface-raised",
    icon: "bg-surface-raised",
    description: "text-muted",
  },
};

/** Placeholder: marked aria-disabled until creating and joining games is implemented. */
export function ActionCard({
  icon: Icon,
  title,
  description,
  variant = "secondary",
}: ActionCardProps) {
  const styles = VARIANTS[variant];

  return (
    <button
      type="button"
      aria-disabled="true"
      className={`flex items-center gap-4 rounded-3xl border p-5 text-left transition-colors sm:p-6 ${styles.card}`}
    >
      <span
        className={`flex size-12 shrink-0 items-center justify-center rounded-2xl ${styles.icon}`}
      >
        <Icon />
      </span>
      <span className="flex flex-col gap-1">
        <span className="text-lg font-semibold">{title}</span>
        <span className={`text-sm ${styles.description}`}>{description}</span>
      </span>
    </button>
  );
}
