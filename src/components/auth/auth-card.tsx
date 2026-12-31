import type { ReactNode } from "react";

type AuthCardProps = {
  title: string;
  description: string;
  children: ReactNode;
};

/** Full page section with one card, for signing in and onboarding. */
export function AuthCard({ title, description, children }: AuthCardProps) {
  return (
    <section className="flex min-h-[calc(100dvh-4rem)] items-center bg-linear-135 from-coral from-30% to-pink">
      <div className="landing-container py-12 sm:py-20">
        <div className="mx-auto w-full max-w-lg rounded-3xl bg-surface p-6 text-foreground sm:p-10">
          <h1 className="font-display text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-5xl">
            {title}
          </h1>
          <p className="mt-4 leading-7 text-pretty text-muted">{description}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </section>
  );
}
