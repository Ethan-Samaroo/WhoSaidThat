import Link from "next/link";
import type { ReactNode } from "react";

type NavLinkProps = {
  href?: string;
  className: string;
  children: ReactNode;
};

/**
 * Renders a nav item as a link, or as an inert button while it has no page.
 * Home is the only app page, so any real link is the current one. Once more pages
 * exist, compare `href` with `usePathname()` in a Client Component instead.
 */
export function NavLink({ href, className, children }: NavLinkProps) {
  if (!href) {
    return (
      <button type="button" aria-disabled="true" className={className}>
        {children}
      </button>
    );
  }

  return (
    <Link href={href} aria-current="page" className={className}>
      {children}
    </Link>
  );
}
