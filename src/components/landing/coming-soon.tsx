/** Something that isn't built yet. Plain text on purpose: not a link or a button. */
export function ComingSoon({ label }: { label: string }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-medium text-muted">
      {label}
      <span className="rounded-full border border-border px-2 py-0.5 text-xs">
        Soon
      </span>
    </span>
  );
}
