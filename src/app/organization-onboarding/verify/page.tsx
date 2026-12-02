"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { verifyOrganizationOnboardingEmail } from "@/features/authentication/auth-client";

function VerifyOrganizationEmailContent() {
  const params = useSearchParams();
  const token = params.get("token");
  const [message, setMessage] = useState(token ? "Checking the representative email verification link..." : "This verification link is missing its token. Request another email from the registration page.");
  const [error, setError] = useState(!token);

  useEffect(() => {
    let active = true;
    if (!token) return () => { active = false; };
    verifyOrganizationOnboardingEmail(token).then((result) => {
      if (!active) return;
      window.sessionStorage.setItem("assetpass.marketplace.organizationOnboarding.token", result.onboardingSessionToken);
      window.sessionStorage.setItem("assetpass.marketplace.organizationOnboarding.expiresAt", result.onboardingSessionExpiresAt);
      setMessage(result.message);
    }).catch((cause: unknown) => {
      if (active) {
        setMessage(cause instanceof Error ? cause.message : "This verification link is invalid or has expired.");
        setError(true);
      }
    });
    return () => { active = false; };
  }, [token]);

  return (
    <section className="rounded-3xl border border-[var(--line)] bg-white p-8 shadow-sm">
      <p className="eyebrow">Marketplace organisation onboarding</p>
      <h1 className="mt-2 text-2xl font-extrabold text-[var(--navy)]">Representative email verification</h1>
      <p role="status" aria-live="polite" className={error ? "mt-4 rounded-xl bg-rose-50 p-4 text-sm text-rose-700" : "mt-4 rounded-xl bg-[var(--surface)] p-4 text-sm leading-6 text-[var(--ink)]"}>{message}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        {!error && <Link href="/account/organization-application" className="inline-flex min-h-11 items-center rounded-xl bg-[var(--teal)] px-5 text-sm font-bold text-white">Continue to application</Link>}
        <Link href="/" className="inline-flex min-h-11 items-center rounded-xl border border-[var(--line)] px-5 text-sm font-semibold text-[var(--navy)]">Explore Marketplace</Link>
      </div>
    </section>
  );
}

export default function VerifyOrganizationEmailPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[var(--surface)] px-5 py-12">
      <div className="w-full max-w-xl">
        <Suspense fallback={<p className="text-sm text-[var(--muted)]">Loading verification…</p>}>
          <VerifyOrganizationEmailContent />
        </Suspense>
      </div>
    </main>
  );
}
