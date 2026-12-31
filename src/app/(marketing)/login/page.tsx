import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthCard } from "@/components/auth/auth-card";
import { GoogleSignInButton } from "@/components/auth/google-sign-in-button";
import { getProfile } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Sign in",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  if (await getProfile()) redirect("/dashboard");

  // Set by /auth/callback. Only used to pick a message, never shown.
  const { error } = await searchParams;

  return (
    <AuthCard
      title="Sign in to play"
      description="New here? This creates your account too."
    >
      {error && (
        <p role="alert" className="mb-5 font-medium text-coral">
          {error === "cancelled"
            ? "Sign-in was cancelled. You can try again."
            : "We couldn't sign you in. Try again."}
        </p>
      )}
      <GoogleSignInButton />
    </AuthCard>
  );
}
