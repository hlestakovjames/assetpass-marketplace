"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { verifyEmailAddress } from "@/features/authentication/auth-client";

function VerifyEmailContent() {
  const params = useSearchParams();
  const token = params.get("token");
  const [message, setMessage] = useState(token ? "Checking your verification link..." : "This verification link is missing its token. Request another email from registration.");
  const [error, setError] = useState(!token);

  useEffect(() => {
    let active = true;
    if (!token) return () => { active = false; };
    verifyEmailAddress(token).then((result) => {
      if (active) setMessage(result.message);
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
      <p className="eyebrow">AssetPass Marketplace</p>
      <h1 className="mt-2 text-2xl font-extrabold text-[var(--navy)]">Email verification</h1>
      <p role="status" aria-live="polite" className={error ? "mt-4 rounded-xl bg-rose-50 p-4 text-sm text-rose-700" : "mt-4 rounded-xl bg-[var(--surface)] p-4 text-sm leading-6 text-[var(--ink)]"}>{message}</p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/account/sign-in" className="inline-flex min-h-11 items-center rounded-xl bg-[var(--teal)] px-5 text-sm font-bold text-white">Continue to Marketplace sign in</Link>
        <Link href="/" className="inline-flex min-h-11 items-center rounded-xl border border-[var(--line)] px-5 text-sm font-semibold text-[var(--navy)]">Explore Marketplace</Link>
      </div>
    </section>
  );
}

export default function VerifyEmailPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-[var(--surface)] px-5 py-12">
      <div className="w-full max-w-xl">
        <Suspense fallback={<p className="text-sm text-[var(--muted)]">Loading verification…</p>}>
          <VerifyEmailContent />
        </Suspense>
      </div>
    </main>
  );
}
