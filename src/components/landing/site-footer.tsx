import { LogoIcon } from "@/components/ui/icons";
import { ComingSoon } from "./coming-soon";

const FOOTER_ITEMS = ["Privacy", "Terms", "About"];

export function SiteFooter() {
  return (
    <footer className="bg-ink pb-[env(safe-area-inset-bottom)] text-foreground">
      <div className="landing-container flex flex-col gap-6 py-10 sm:flex-row sm:items-center sm:justify-between">
        <p className="flex items-center gap-2.5 font-display text-lg font-extrabold tracking-tight">
          <LogoIcon className="shrink-0 text-accent" />
          Who Said That?
        </p>
        <ul className="flex flex-wrap gap-x-6 gap-y-3">
          {FOOTER_ITEMS.map((label) => (
            <li key={label}>
              <ComingSoon label={label} />
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
