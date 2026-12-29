import {
  DeviceIcon,
  LockIcon,
  TrophyIcon,
  type IconComponent,
} from "@/components/ui/icons";
import { SectionHeading } from "./section-heading";

const FEATURES: {
  icon: IconComponent;
  iconClassName: string;
  title: string;
  description: string;
}[] = [
  {
    icon: LockIcon,
    iconClassName: "bg-blue text-white",
    title: "Private multiplayer rooms",
    description: "Rooms are invite-only, so it's just your group in there.",
  },
  {
    icon: DeviceIcon,
    iconClassName: "bg-coral",
    title: "Everyone plays at once",
    description: "Each player guesses on their own device, with no peeking.",
  },
  {
    icon: TrophyIcon,
    iconClassName: "bg-pink",
    title: "Points and a leaderboard",
    description: "Correct guesses score. The leaderboard settles the argument.",
  },
];

const APPROVAL_EXAMPLES = [
  { text: "be there in 5", approved: true },
  { text: "ok don't tell anyone but", approved: false },
  { text: "who invited the goose", approved: true },
];

export function Features() {
  return (
    <section
      aria-labelledby="features-title"
      className="bg-paper text-ink"
    >
      <div className="landing-container py-20 lg:py-28">
        <SectionHeading
          id="features-title"
          title="What we're building"
          description="Who Said That? is still in development. This is how it's designed to work."
        />
        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          <article className="flex flex-col justify-between gap-10 rounded-[2.5rem] bg-sun p-7 sm:p-10">
            <div>
              <h3 className="font-display text-4xl leading-none font-extrabold tracking-tight text-balance sm:text-5xl">
                You approve it before anyone sees it
              </h3>
              <p className="mt-5 max-w-md text-lg leading-8 font-medium text-pretty">
                You choose which of your videos and messages can appear in a
                game. Everything else stays private to you.
              </p>
            </div>
            <div aria-hidden="true">
              <p className="mb-3 text-sm font-semibold">Example messages</p>
              <ul className="flex flex-col gap-3">
                {APPROVAL_EXAMPLES.map(({ text, approved }) => (
                  <li
                    key={text}
                    className={`flex items-center justify-between gap-3 rounded-2xl px-4 py-3 font-medium ${approved ? "bg-white" : "border-2 border-dashed border-ink/50"}`}
                  >
                    {text}
                    <span
                      className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold ${approved ? "bg-ink text-white" : "border border-ink/50"}`}
                    >
                      {approved ? "Approved" : "Private"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </article>
          <ul className="flex flex-col gap-5">
            {FEATURES.map(
              ({ icon: Icon, iconClassName, title, description }) => (
                <li
                  key={title}
                  className="group flex flex-1 items-center gap-5 rounded-4xl bg-white p-6 sm:p-8"
                >
                  <span
                    className={`flex size-16 shrink-0 items-center justify-center rounded-3xl transition-transform duration-300 motion-safe:group-hover:-rotate-12 ${iconClassName}`}
                  >
                    <Icon width={30} height={30} />
                  </span>
                  <div>
                    <h3 className="font-display text-2xl leading-tight font-extrabold tracking-tight">
                      {title}
                    </h3>
                    <p className="mt-1.5 leading-7 text-ink/75">
                      {description}
                    </p>
                  </div>
                </li>
              ),
            )}
          </ul>
        </div>
      </div>
    </section>
  );
}
