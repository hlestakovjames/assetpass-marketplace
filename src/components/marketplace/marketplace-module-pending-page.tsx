import type { MarketplaceDashboard } from "@/config/marketplace-navigation";

const titles: Record<Exclude<MarketplaceDashboard, "account">, string> = {
  individual: "Individual Participant",
  organization: "Organisation Participant",
  seller: "Seller / Listing Manager",
  admin: "Marketplace Administrator",
};

const dependencies: Record<Exclude<MarketplaceDashboard, "account">, string> = {
  individual: "Marketplace listing, saved-item, enquiry and transaction API contracts.",
  organization: "Organisation-scoped Marketplace operations and action-specific representative authority contracts.",
  seller: "Canonical asset references, resource-scoped seller authority, listing eligibility and evidence contracts.",
  admin: "Marketplace-scoped appointment, exact permission, operational API and audit contracts.",
};

export function MarketplaceModulePendingPage({
  dashboard,
  title,
  summary,
}: {
  dashboard: Exclude<MarketplaceDashboard, "account">;
  title: string;
  summary: string;
}) {
  return (
    <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-6 shadow-sm sm:p-8">
      <p className="text-xs font-extrabold uppercase tracking-[.16em] text-[var(--teal-dark)]">{titles[dashboard]} · destination reserved</p>
      <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-[var(--navy)]">{title}</h1>
      <p className="muted mt-2 max-w-3xl text-sm leading-6">{summary}</p>
      <div className="mt-6 rounded-xl bg-[var(--surface)] p-4">
        <p className="text-sm font-bold text-[var(--navy)]">Integration pending</p>
        <p className="muted mt-1 text-sm leading-6">
          This destination is part of the approved four-experience Marketplace architecture. Its business workflows will be connected only when the relevant Phase 4 domain contracts, backend authorization, acceptance tests and documentation are ready. This page does not show sample records, simulated actions or fabricated operational counts.
        </p>
        <p className="mt-3 text-xs font-semibold text-slate-500">Dependency: {dependencies[dashboard]}</p>
      </div>
    </section>
  );
}
