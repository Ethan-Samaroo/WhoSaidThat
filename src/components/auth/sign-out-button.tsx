import { signOut } from "@/lib/auth/actions";

type SignOutButtonProps = {
  label?: string;
  className: string;
};

/** A form, not a link, so that nothing can sign people out just by loading a URL. */
export function SignOutButton({
  label = "Sign out",
  className,
}: SignOutButtonProps) {
  return (
    <form action={signOut}>
      <button type="submit" className={className}>
        {label}
      </button>
    </form>
  );
}
