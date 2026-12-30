import { Face, type FaceName } from "./face";

const SUSPECTS: { name: FaceName; className: string; delay: string }[] = [
  { name: "grin", className: "top-0 left-[4%] w-[27%]", delay: "0s" },
  { name: "gasp", className: "top-[3%] right-[2%] w-[24%]", delay: "-1.2s" },
  { name: "smirk", className: "bottom-[2%] left-0 w-[25%]", delay: "-2.1s" },
  { name: "sideEye", className: "right-[5%] bottom-0 w-[29%]", delay: "-3s" },
];

export function HeroVisual() {
  return (
    <div
      role="img"
      aria-label="Example round: a message with a hidden sender reads “ok who ate my leftovers”, surrounded by four suspicious-looking friends."
      className="relative mx-auto aspect-square w-full max-w-md lg:max-w-none"
    >
      <div className="absolute inset-x-[7%] top-[24%] -rotate-4">
        <div className="relative rounded-[2rem] bg-white p-6 shadow-2xl shadow-ink/25 motion-safe:animate-pop sm:p-8">
          <div className="flex items-center justify-between gap-3">
            <span className="rounded-full bg-ink px-3 py-1 text-sm font-bold text-white">
              From: ???
            </span>
            <span className="text-xs font-semibold">
              Example round
            </span>
          </div>
          <p className="mt-5 font-display text-[clamp(1.7rem,8.7vw,2.25rem)] leading-none font-extrabold tracking-tight sm:text-5xl">
            ok who ate my leftovers
          </p>
          <svg
            viewBox="0 0 40 32"
            className="absolute top-[calc(100%-1px)] left-1/3 w-10 text-white"
          >
            <path d="M0 0h40C34 14 20 28 4 32 8 22 6 10 0 0Z" fill="currentColor" />
          </svg>
        </div>
      </div>
      {SUSPECTS.map(({ name, className, delay }) => (
        <div
          key={name}
          className={`absolute motion-safe:animate-bob ${className}`}
          style={{ animationDelay: delay }}
        >
          <Face name={name} className="w-full" />
        </div>
      ))}
    </div>
  );
}
