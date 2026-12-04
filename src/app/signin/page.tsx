import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import ParticleCanvas from "@/components/ParticleCanvas";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";
import { getSafeRedirectPath } from "@/lib/safeRedirect";

export const metadata: Metadata = {
  title: "Sign In — Artz",
  description: "Sign in to your Artz collector account to place orders.",
};

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;

  if (user) {
    redirect(getSafeRedirectPath(params.redirect));
  }

  return (
    <main className="page-auth">
      <ParticleCanvas className="page-hero__canvas" id="particleCanvas" />
      <Suspense
        fallback={
          <div
            style={{
              padding: "8rem 0",
              textAlign: "center",
              fontFamily: "var(--f-display)",
              color: "var(--gold)",
            }}
          >
            Loading sign in...
          </div>
        }
      >
        <AuthForm mode="signin" />
      </Suspense>
    </main>
  );
}
