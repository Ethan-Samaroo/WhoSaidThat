"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

type NavLinkProps = {
  href?: string;
  className: string;
  children: ReactNode;
};

/** Renders a nav item as a link, or as an inert button while it has no page. */
export function NavLink({ href, className, children }: NavLinkProps) {
  const pathname = usePathname();

  if (!href) {
    return (
      <button type="button" aria-disabled="true" className={className}>
        {children}
      </button>
    );
  }

  return (
    <Link
      href={href}
      aria-current={pathname === href ? "page" : undefined}
      className={className}
    >
      {children}
    </Link>
  );
}
