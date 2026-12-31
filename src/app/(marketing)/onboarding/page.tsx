import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { DisplayNameForm } from "@/components/auth/display-name-form";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { getProfile } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Choose your name",
};

export default async function OnboardingPage() {
  const profile = await getProfile();
  if (!profile) redirect("/login");
  if (profile.onboarding_completed) redirect("/dashboard");

  return (
    <AuthCard
      title="What should we call you?"
      description="This is the name your friends will see when you play."
    >
      <DisplayNameForm />
      <SignOutButton
        label="Use a different account"
        className="mt-4 h-11 font-semibold text-accent underline underline-offset-4"
      />
    </AuthCard>
  );
}
