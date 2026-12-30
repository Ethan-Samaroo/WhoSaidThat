import { CtaLink } from "./cta-link";
import { HeroVisual } from "./hero-visual";

export function Hero() {
  return (
    <section className="overflow-hidden bg-linear-135 from-coral from-30% to-pink text-ink">
      <div className="landing-container grid items-center gap-14 py-14 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:gap-10 lg:py-24">
        <div className="flex flex-col items-center text-center sm:items-start sm:text-left">
          <h1 className="font-display text-[clamp(2.75rem,15vw,6rem)] leading-[0.9] font-extrabold tracking-tighter lg:text-[5rem] xl:text-[5.75rem]">
            <span className="block text-balance">You know your friends.</span>{" "}
            <span className="block">Prove it.</span>
          </h1>
          <p className="mt-6 mb-9 max-w-md text-lg leading-8 font-medium text-pretty sm:text-xl">
            A party game about the videos your friends like and the messages
            they send. See one, then guess whose it is.
          </p>
          <CtaLink />
        </div>
        <HeroVisual />
      </div>
    </section>
  );
}
