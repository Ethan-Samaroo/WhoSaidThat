import type { IconComponent } from "./icons";

type EmptyStateProps = {
  icon: IconComponent;
  title: string;
  description: string;
};

export function EmptyState({ icon: Icon, title, description }: EmptyStateProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center rounded-3xl border border-border bg-surface px-6 py-12 text-center">
      <span className="flex size-12 items-center justify-center rounded-2xl bg-surface-raised text-muted">
        <Icon />
      </span>
      <p className="mt-4 font-medium">{title}</p>
      <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
    </div>
  );
}
