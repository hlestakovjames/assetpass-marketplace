"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, RefreshCw, ShieldCheck } from "lucide-react";

type ApplicationSession = {
  applicationId: string;
  status: string;
  sourceApplication?: string;
  marketplaceParticipationAcknowledgedAt?: string | null;
  marketplaceConsentVersion?: string | null;
  representative: { firstName: string; lastName: string; email: string };
  organization: { id: string; displayName: string; status: string } | null;
  submittedAt: string;
  updatedAt: string;
};

export function OrganizationApplicationStatus() {
  const [application, setApplication] = useState<ApplicationSession | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const token = window.sessionStorage.getItem("assetpass.marketplace.organizationOnboarding.token");
    if (!token) {
      setError("This temporary application session is unavailable in this browser. Use the application reference and representative email if you need help from AssetPass support.");
      setLoading(false);
      return;
    }
    try {
      const response = await fetch("/api/v1/organizations/onboarding/session", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
          "X-Organization-Onboarding-Session": token,
        },
      });
      const payload = await response.json().catch(() => null) as ApplicationSession | { message?: unknown } | null;
      if (!response.ok || !payload || !("applicationId" in payload)) {
        const message = payload && "message" in payload && typeof payload.message === "string"
          ? payload.message
          : "Unable to retrieve the organisation application status.";
        throw new Error(message);
      }
      setApplication(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to retrieve the organisation application status.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  return (
    <section className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-sm sm:p-9">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--navy)]"><ArrowLeft size={15}/> Back to Marketplace</Link>
      <span className="mt-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf7f3] text-[var(--teal-dark)]"><ShieldCheck size={23}/></span>
      <p className="eyebrow mt-6">Restricted application session</p>
      <h1 className="mt-2 text-2xl font-extrabold text-[var(--navy)]">Organisation application status</h1>
      <p className="muted mt-3 text-sm leading-6">This temporary session can only view the organisation application submitted from this browser. It is separate from an AssetPass account.</p>
      {loading && <p className="mt-6 text-sm text-[var(--muted)]">Loading application status…</p>}
      {error && <div role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-800">{error}</div>}
      {application && (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Organisation</p>
            <h2 className="mt-2 text-lg font-bold text-[var(--navy)]">{application.organization?.displayName ?? "Organisation details pending"}</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">Application status: <strong className="capitalize text-[var(--ink)]">{application.status.replaceAll("_", " ")}</strong></p>
            <p className="mt-1 text-sm text-[var(--muted)]">Organisation status: <strong className="capitalize text-[var(--ink)]">{(application.organization?.status ?? "unknown").replaceAll("_", " ")}</strong></p>
          </div>
          <div className="rounded-2xl border border-[var(--line)] p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Named representative</p>
            <p className="mt-2 text-sm font-semibold text-[var(--ink)]">{application.representative.firstName} {application.representative.lastName}</p>
            <p className="mt-1 break-all text-sm text-[var(--muted)]">{application.representative.email}</p>
          </div>
          <p className="text-xs leading-5 text-[var(--muted)]">Email verification is optional and does not block review. If the organisation is approved, the named representative must create or use an approved AssetPass identity with this same email address to accept the claim invitation. This application session does not grant App access or representative authority.</p>
        </div>
      )}
      <button type="button" onClick={() => void load()} disabled={loading} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--line)] px-4 text-sm font-semibold text-[var(--navy)] disabled:opacity-50"><RefreshCw size={15}/> Refresh status</button>
    </section>
  );
}
