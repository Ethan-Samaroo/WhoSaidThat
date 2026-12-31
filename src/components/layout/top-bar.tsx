import { SignOutButton } from "@/components/auth/sign-out-button";
import { LogoIcon, UserIcon } from "@/components/ui/icons";
import { NavLink } from "./nav-link";

export function TopBar({ title }: { title: string }) {
  return (
    <header className="sticky top-0 z-10 border-b border-border bg-background pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-10">
        <div className="flex min-w-0 items-center gap-3">
          <LogoIcon className="shrink-0 md:hidden" />
          <h1 className="truncate text-lg font-semibold tracking-tight">
            {title}
          </h1>
        </div>
        <div className="flex shrink-0 items-center gap-4">
          <SignOutButton className="h-11 text-sm font-medium text-muted transition-colors hover:text-foreground" />
          <NavLink
            href="/profile"
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-border bg-surface text-muted transition-colors hover:text-foreground aria-[current=page]:bg-surface-raised aria-[current=page]:text-accent"
          >
            <UserIcon width={20} height={20} />
            <span className="sr-only">Profile</span>
          </NavLink>
        </div>
      </div>
    </header>
  );
}
