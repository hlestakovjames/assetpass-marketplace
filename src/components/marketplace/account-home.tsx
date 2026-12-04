"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Compass, UserRound, Users } from "lucide-react";
import { useAuth } from "@/features/authentication/auth-provider";
import { optInMarketplace, revokeMarketplace } from "@/features/authentication/auth-client";
import { OrganizationMarketplaceAccess } from "@/components/marketplace/organization-marketplace-access";
import { MarketplaceDashboardShell } from "@/components/marketplace/marketplace-dashboard-shell";

export function AccountHome() {
  const router = useRouter();
  const { user, status, retrySessionRestore } = useAuth();
  const [busy, setBusy] = useState(false);
  const [acknowledgement, setAcknowledgement] = useState(false);
  const [marketplaceTermsAccepted, setMarketplaceTermsAccepted] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/sign-in");
  }, [status, router]);

  async function handleMarketplaceOptIn() {
    if (!marketplaceTermsAccepted) {
      setError("Accept the current Marketplace terms before continuing.");
      return;
    }
    if (!acknowledgement) {
      setError("Confirm the Marketplace participation acknowledgement before continuing.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await optInMarketplace();
      setAcknowledgement(false);
      setMarketplaceTermsAccepted(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to activate Marketplace participation.");
    } finally {
      setBusy(false);
    }
  }

  async function handleMarketplaceRevoke() {
    const confirmed = window.confirm(
      "Turn off your individual Marketplace participation? Your AssetPass identity and App access will remain unchanged.",
    );
    if (!confirmed) return;
    setBusy(true);
    setError("");
    try {
      await revokeMarketplace("Individual opted out from Marketplace settings.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to turn off Marketplace participation.");
    } finally {
      setBusy(false);
    }
  }

  if (status === "loading") {
    return <main className="grid min-h-screen place-items-center bg-[var(--surface)]"><p className="text-sm text-[var(--muted)]">Restoring your Marketplace session…</p></main>;
  }

  if (status === "error") {
    return <main className="grid min-h-screen place-items-center bg-[var(--surface)] px-5"><section className="w-full max-w-md rounded-2xl border border-[var(--line)] bg-white p-7"><h1 className="text-xl font-bold text-[var(--navy)]">Unable to restore your session</h1><p className="muted mt-2 text-sm">Please retry or sign in again.</p><button type="button" onClick={() => void retrySessionRestore()} className="mt-5 min-h-11 rounded-xl bg-[var(--teal)] px-5 text-sm font-bold text-white">Retry</button><Link href="/sign-in" className="ml-4 text-sm font-semibold text-[var(--teal-dark)]">Sign in</Link></section></main>;
  }

  if (!user) return null;

  const marketplaceActive = user.applicationEntitlements?.marketplace?.active === true;
  const representations = user.marketplaceOrganizationRepresentations ?? [];
  const organizations = (user.organizations ?? []) as Array<{
    id: string; displayName: string; category: string; status: string; permissions: string[];
    roles?: Array<{ key: string; name: string }>;
  }>;
  const canManageOrganizationParticipation = organizations.some((organization) =>
    organization.permissions?.includes("organization.marketplace.manage") === true,
  );

  return (
    <MarketplaceDashboardShell dashboard="account">
      <div className="min-h-screen bg-[var(--surface)] px-1 py-2 sm:px-2">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-wrap items-end justify-between gap-5">
            <div>
              <p className="eyebrow">AssetPass Marketplace</p>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--navy)]">Your Marketplace</h1>
              <p className="muted mt-2 max-w-2xl text-sm leading-6">
                Welcome, {user.fullName}. Manage your Marketplace participation and the organisations you are authorised to represent.
              </p>
            </div>
            <Link href="/search" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--teal)] px-5 text-sm font-bold text-white hover:bg-[var(--teal-dark)]">
              <Compass size={16}/> Explore Marketplace <ArrowRight size={15}/>
            </Link>
          </div>

          {error && <p role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}

          <div className="mt-7 grid gap-4 lg:grid-cols-2">
            <section id="individual-participation" className="rounded-2xl border border-[var(--line)] bg-white p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <UserRound size={18} className="text-[var(--teal-dark)]"/>
                  <h2 className="text-base font-bold text-[var(--navy)]">Individual participation</h2>
                </div>
                <span className={marketplaceActive
                  ? "rounded-full bg-[#eaf7f3] px-3 py-1 text-xs font-bold text-[var(--teal-dark)]"
                  : "rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600"}>
                  {marketplaceActive ? "Active" : "Not enabled"}
                </span>
              </div>
              <p className="muted mt-3 text-sm leading-6">
                Individual participation enables Marketplace participant features. It does not grant authority to represent an organisation or automatically authorise listing, selling, ownership or custody actions.
              </p>
              {marketplaceActive ? (
                <button
                  type="button"
                  onClick={() => void handleMarketplaceRevoke()}
                  disabled={busy}
                  className="mt-5 min-h-11 rounded-xl border border-rose-200 bg-white px-4 text-sm font-semibold text-rose-700 hover:bg-rose-50 disabled:opacity-60"
                >
                  {busy ? "Please wait…" : "Turn off individual participation"}
                </button>
              ) : (
                <div className="mt-5">
                  <label className="mb-3 flex items-start gap-3 text-sm leading-6 text-[var(--ink)]">
                    <input
                      type="checkbox"
                      checked={marketplaceTermsAccepted}
                      onChange={(event) => setMarketplaceTermsAccepted(event.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-slate-300"
                    />
                    <span>
                      I accept the current <Link href="/terms" className="font-semibold text-[var(--teal-dark)] underline">Marketplace participation terms</Link>, version 2026-11-28.v1. I understand these are interim conditions and final legally reviewed terms are required before live transactions.
                    </span>
                  </label>
                  <label className="flex items-start gap-3 text-sm leading-6 text-[var(--ink)]">
                    <input
                      type="checkbox"
                      checked={acknowledgement}
                      onChange={(event) => setAcknowledgement(event.target.checked)}
                      className="mt-1 h-4 w-4 rounded border-slate-300"
                    />
                    <span>
                      I understand that Marketplace participation is separate from App access and does not by itself authorise me to act for an organisation or to list, sell, own or take custody of an asset.
                    </span>
                  </label>
                  <button
                    type="button"
                    onClick={() => void handleMarketplaceOptIn()}
                    disabled={busy || !acknowledgement || !marketplaceTermsAccepted}
                    className="mt-4 min-h-11 rounded-xl bg-[var(--teal)] px-5 text-sm font-bold text-white hover:bg-[var(--teal-dark)] disabled:opacity-50"
                  >
                    {busy ? "Activating…" : "Enable individual participation"}
                  </button>
                </div>
              )}
            </section>

            <section id="organisation-participation" className="rounded-2xl border border-[var(--line)] bg-white p-5 sm:p-6">
              <div className="flex items-center gap-2">
                <Users size={18} className="text-[var(--teal-dark)]"/>
                <h2 className="text-base font-bold text-[var(--navy)]">Organisation access</h2>
              </div>
              <p className="muted mt-3 text-sm leading-6">
                Organisation participation is separate from individual participation. Access is based on an effective representative grant for a specific organisation.
              </p>
              {representations.length > 0 ? (
                <ul className="mt-4 space-y-2">
                  {representations.map((representation) => (
                    <li key={representation.grantId} className="rounded-xl bg-[var(--surface)] p-3">
                      <p className="text-sm font-semibold text-[var(--ink)]">{representation.displayName}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">Authorised Marketplace representative</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-4 rounded-xl bg-[var(--surface)] p-3 text-sm text-[var(--muted)]">
                  No active organisation Marketplace representation is currently linked to your account.
                </p>
              )}
              <div className="mt-4 flex flex-wrap gap-4">
                <Link href="/participate/organisations" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--teal-dark)] hover:underline">
                  Organisation participation guidance <ArrowRight size={14}/>
                </Link>
                {canManageOrganizationParticipation && (
                  <Link href="#organisation-management" className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--teal-dark)] hover:underline">
                    Manage organisation access <ArrowRight size={14}/>
                  </Link>
                )}
              </div>
            </section>
          </div>

          <div id="organisation-management" className="mt-6 scroll-mt-24">
            <OrganizationMarketplaceAccess organizations={organizations} />
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-5">
            <p className="muted text-xs">Marketplace access and organisation authority are evaluated independently by AssetPass services.</p>
            <Link href="/" className="text-sm font-semibold text-[var(--teal-dark)] hover:underline">Return to Marketplace home</Link>
          </div>
        </div>
      </div>
    </MarketplaceDashboardShell>
  );
}
