import type { ReactNode } from "react";
import { HeartIcon } from "@/components/ui/icons";
import { SectionHeading } from "./section-heading";

type ModePanelProps = {
  title: string;
  description: string;
  className: string;
  children: ReactNode;
};

function ModePanel({ title, description, className, children }: ModePanelProps) {
  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-[2.5rem] p-7 sm:p-10 ${className}`}
    >
      <div
        aria-hidden="true"
        className="flex h-64 items-center justify-center sm:h-72"
      >
        {children}
      </div>
      <h3 className="mt-8 font-display text-5xl leading-none font-extrabold tracking-tighter sm:text-6xl lg:text-[3.25rem] xl:text-6xl">
        {title}
      </h3>
      <p className="mt-4 max-w-md text-lg leading-8 font-medium text-pretty">
        {description}
      </p>
    </article>
  );
}

export function GameModes() {
  return (
    <section
      id="game-modes"
      aria-labelledby="game-modes-title"
      className="scroll-mt-25 bg-ink text-white sm:scroll-mt-16"
    >
      <div className="landing-container py-20 lg:py-28">
        <SectionHeading
          id="game-modes-title"
          title="Two ways to get caught"
          description="Each mode tests a different kind of knowing your friends."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-2">
          <ModePanel
            title="Who Liked?"
            description="Everyone watches a video that one of you liked. Guess who tapped the heart."
            className="bg-linear-160 from-coral to-pink text-ink"
          >
            <div className="relative flex h-full w-44 items-center justify-center rounded-3xl bg-ink transition-transform duration-300 motion-safe:group-hover:rotate-3">
              <svg viewBox="0 0 24 24" className="w-14 text-white">
                <path d="M7 4.5v15l12-7.5Z" fill="currentColor" />
              </svg>
              <span className="absolute -right-8 bottom-8 flex size-20 items-center justify-center rounded-full bg-white text-pink shadow-xl shadow-ink/25 transition-transform duration-300 motion-safe:group-hover:scale-115">
                <HeartIcon width={44} height={44} fill="currentColor" />
              </span>
            </div>
          </ModePanel>
          <ModePanel
            title="Who Said That?"
            description="A real message shows up with the name missing. Guess who sent it."
            className="bg-blue"
          >
            <div className="flex w-full max-w-80 flex-col gap-3 text-ink">
              <div className="flex items-center justify-between gap-3">
                <span className="rounded-full bg-ink px-4 py-1.5 font-bold text-white transition-transform duration-300 motion-safe:group-hover:-rotate-6">
                  From: ???
                </span>
                <span className="text-sm font-semibold text-white">
                  Example message
                </span>
              </div>
              <span className="rounded-4xl rounded-tl-lg bg-white px-6 py-5 font-display text-3xl leading-tight font-extrabold tracking-tight">
                wait, that was today??
              </span>
            </div>
          </ModePanel>
        </div>
      </div>
    </section>
  );
}
