import type { Metadata } from "next";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import ParticleCanvas from "@/components/ParticleCanvas";
import AuthForm from "@/components/AuthForm";
import { getCurrentUser } from "@/lib/auth";
import { getSafeRedirectPath } from "@/lib/safeRedirect";
import { loadNationalityCurrencyList } from "@/lib/nationalityCurrency";

export const metadata: Metadata = {
  title: "Sign Up — Artz",
  description:
    "Create your Artz collector account to reserve original handmade paintings.",
};

export default async function SignUpPage({
  searchParams,
}: {
  searchParams: Promise<{ redirect?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;

  if (user) {
    redirect(getSafeRedirectPath(params.redirect));
  }

  const { items: nationalityOptions, error: nationalityLoadError } =
    await loadNationalityCurrencyList();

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
            Loading sign up...
          </div>
        }
      >
        <AuthForm
          mode="signup"
          nationalityOptions={nationalityOptions}
          nationalityLoadError={nationalityLoadError}
        />
      </Suspense>
    </main>
  );
}
