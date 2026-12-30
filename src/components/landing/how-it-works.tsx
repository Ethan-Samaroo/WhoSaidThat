import type { ReactNode } from "react";
import { PlusIcon } from "@/components/ui/icons";
import { Face } from "./face";
import { SectionHeading } from "./section-heading";

const STEPS: {
  title: string;
  description: string;
  visualClassName: string;
  visual: ReactNode;
}[] = [
  {
    title: "Get your group in a room",
    description: "One person starts a private room and invites everyone else.",
    visualClassName: "items-center bg-coral",
    visual: (
      <>
        <Face name="grin" className="w-14 lg:w-16" />
        <Face name="sideEye" className="-ml-2 w-14 lg:w-16" />
        <span className="ml-3 flex size-14 items-center justify-center rounded-full border-3 border-dashed border-ink text-ink lg:size-16">
          <PlusIcon />
        </span>
      </>
    ),
  },
  {
    title: "Everyone guesses",
    description:
      "A video or message appears. Pick the friend you think it belongs to.",
    visualClassName: "items-center gap-2 bg-pink lg:gap-3",
    visual: (
      <>
        <Face name="smirk" className="w-10 opacity-50 lg:w-13" />
        <span className="rounded-3xl bg-white p-3 transition-transform motion-safe:group-hover:scale-110">
          <Face name="gasp" className="w-16" />
        </span>
        <Face name="grin" className="w-10 opacity-50 lg:w-13" />
      </>
    ),
  },
  {
    title: "Reveal and score",
    description:
      "Find out whose it was. Right answers earn points, and the most points wins.",
    visualClassName: "items-end gap-2 bg-blue",
    visual: (
      <>
        <Podium name="gasp" height="h-6" />
        <Podium name="sideEye" height="h-16" />
        <Podium name="smirk" height="h-10" />
      </>
    ),
  },
];

function Podium({
  name,
  height,
}: {
  name: "gasp" | "sideEye" | "smirk";
  height: string;
}) {
  return (
    <span className="flex w-13 flex-col items-center gap-1 lg:w-16">
      <Face name={name} className="w-12" />
      <span className={`w-full rounded-t-xl bg-white ${height}`} />
    </span>
  );
}

export function HowItWorks() {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-title"
      className="scroll-mt-25 bg-paper text-ink sm:scroll-mt-16"
    >
      <div className="landing-container py-20 lg:py-28">
        <SectionHeading id="how-it-works-title" title="How it works" />
        <ol className="mt-12 grid gap-5 md:grid-cols-3">
          {STEPS.map(({ title, description, visualClassName, visual }, i) => (
            <li
              key={title}
              className="group rounded-4xl bg-white p-3"
            >
              <div
                aria-hidden="true"
                className={`flex h-40 justify-center overflow-hidden rounded-3xl ${visualClassName}`}
              >
                {visual}
              </div>
              <div className="px-3 pt-6 pb-5">
                <h3 className="font-display text-2xl leading-tight font-extrabold tracking-tight">
                  {i + 1}. {title}
                </h3>
                <p className="mt-2 leading-7 text-ink/75">{description}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
