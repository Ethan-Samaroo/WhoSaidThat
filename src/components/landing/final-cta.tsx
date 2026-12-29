import { CtaLink } from "./cta-link";
import { Face, type FaceName } from "./face";

const CROWD: FaceName[] = ["smirk", "grin", "sideEye", "gasp"];

export function FinalCta() {
  return (
    // The gradient holds solid blue behind the text and only turns pink behind the faces.
    <section
      aria-labelledby="final-cta-title"
      className="overflow-hidden bg-linear-to-b from-blue from-80% to-pink text-white [&_a:focus-visible]:outline-white"
    >
      <div className="landing-container flex flex-col items-center pt-20 text-center lg:pt-28">
        <h2
          id="final-cta-title"
          className="mb-10 max-w-4xl font-display text-5xl leading-[0.95] font-extrabold tracking-tighter text-balance sm:text-7xl"
        >
          So, who do you think said it?
        </h2>
        <CtaLink />
        <div
          aria-hidden="true"
          className="mt-20 -mb-8 flex w-full max-w-3xl items-end justify-between gap-4 sm:-mb-14"
        >
          {CROWD.map((name, i) => (
            <div
              key={name}
              className="w-1/5 motion-safe:animate-bob"
              style={{ animationDelay: `${i * -0.9}s` }}
            >
              <Face name={name} className="w-full" />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
