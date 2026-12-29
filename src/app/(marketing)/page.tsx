import { Features } from "@/components/landing/features";
import { FinalCta } from "@/components/landing/final-cta";
import { GameModes } from "@/components/landing/game-modes";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";

export default function LandingPage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <GameModes />
      <Features />
      <FinalCta />
    </>
  );
}
