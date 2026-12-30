import { NAV_ITEMS } from "./nav-items";
import { NavLink } from "./nav-link";

/** Bottom tab bar shown below md, where the sidebar is hidden. */
export function MobileNav() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {NAV_ITEMS.map(({ label, icon: Icon, href }) => (
          <li key={label} className="min-w-0">
            <NavLink
              href={href}
              className="group flex h-16 w-full flex-col items-center justify-center gap-1 text-[10px] font-medium text-muted min-[360px]:text-[11px] -outline-offset-2 transition-colors hover:text-foreground aria-[current=page]:text-foreground"
            >
              <Icon className="group-aria-[current=page]:text-accent" />
              <span>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
