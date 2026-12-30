import { LogoIcon } from "@/components/ui/icons";
import { NAV_ITEMS } from "./nav-items";
import { NavLink } from "./nav-link";

/** Icon-only from md, full width with labels from lg. Hidden on mobile. */
export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh w-20 shrink-0 flex-col border-r border-border md:flex lg:w-64">
      <div className="flex h-16 shrink-0 items-center justify-center gap-3 lg:justify-start lg:px-6">
        <LogoIcon className="shrink-0" />
        <span className="sr-only font-semibold tracking-tight lg:not-sr-only">
          Who Said That?
        </span>
      </div>
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-4 py-4">
        <ul className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ label, icon: Icon, href }) => (
            <li key={label}>
              <NavLink
                href={href}
                className="group flex h-12 w-full items-center justify-center gap-3 rounded-2xl text-sm font-medium text-muted transition-colors hover:bg-surface hover:text-foreground aria-[current=page]:bg-surface-raised aria-[current=page]:text-foreground lg:justify-start lg:px-4"
              >
                <Icon className="shrink-0 group-aria-[current=page]:text-accent" />
                <span className="sr-only lg:not-sr-only">{label}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
