import Link from "next/link";
import { LogoIcon } from "@/components/ui/icons";

const SECTION_LINKS = [
  { label: "How It Works", href: "/#how-it-works" },
  { label: "Game Modes", href: "/#game-modes" },
];

/** Linked sections offset their scroll position by this header's height (100px, 64px from sm). */
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 bg-ink pt-[env(safe-area-inset-top)] text-foreground">
      <div className="landing-container flex flex-wrap items-center justify-between sm:h-16 sm:flex-nowrap sm:gap-8">
        <Link
          href="/"
          className="my-1.5 flex h-11 items-center gap-2.5 font-display text-lg font-extrabold tracking-tight"
        >
          <LogoIcon className="shrink-0 text-accent" />
          Who Said That?
        </Link>
        <nav
          aria-label="Sections"
          className="order-last w-full sm:order-none sm:mr-auto sm:w-auto"
        >
          <ul className="flex gap-6">
            {SECTION_LINKS.map(({ label, href }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="flex h-11 items-center text-sm font-medium underline-offset-8 hover:text-accent hover:underline"
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link
          href="/login"
          className="flex h-11 items-center text-sm font-medium underline-offset-8 hover:text-accent hover:underline"
        >
          Sign In
        </Link>
      </div>
    </header>
  );
}
