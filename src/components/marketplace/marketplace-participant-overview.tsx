import Link from "next/link";
import { ArrowRight, Building2, Compass, ShieldCheck, UserRound } from "lucide-react";

export function MarketplaceParticipantOverview({
  dashboard,
  organizationId,
}: {
  dashboard: "individual" | "organization";
  organizationId?: string;
}) {
  const isOrganization = dashboard === "organization";
  return (
    <section className="mx-auto max-w-5xl">
      <p className="eyebrow">Marketplace participant dashboard</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--navy)]">
        {isOrganization ? "Organisation overview" : "Your Marketplace overview"}
      </h1>
      <p className="muted mt-3 max-w-2xl text-sm leading-6">
        {isOrganization
          ? "You are viewing Marketplace in an authorised representative capacity. Organisation actions remain scoped to this organisation and are revalidated by the backend."
          : "Your individual Marketplace participation is active. Explore available listings and manage your participation from your account settings."}
      </p>
      <div className="mt-7 grid gap-4 sm:grid-cols-2">
        <article className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm">
          <div className="flex size-11 items-center justify-center rounded-xl bg-[#e8f6f3] text-[var(--teal-dark)]">
            {isOrganization ? <Building2 size={21}/> : <UserRound size={21}/>}
          </div>
          <h2 className="mt-4 text-base font-bold text-[var(--navy)]">
            {isOrganization ? "Authorised organisation access" : "Individual participation"}
          </h2>
          <p className="muted mt-2 text-sm leading-6">
            {isOrganization
              ? "This dashboard is available because the backend returned an effective Marketplace representative grant for the selected organisation."
              : "This dashboard is available because your account has an active individual Marketplace entitlement."}
          </p>
        </article>
        <article className="rounded-2xl border border-[var(--line)] bg-white p-6 shadow-sm">
          <div className="flex size-11 items-center justify-center rounded-xl bg-slate-100 text-[var(--navy)]"><ShieldCheck size={21}/></div>
          <h2 className="mt-4 text-base font-bold text-[var(--navy)]">Authority and safeguards</h2>
          <p className="muted mt-2 text-sm leading-6">Participation does not itself grant seller authority, asset ownership, custody or permission to publish listings. Each consequential action requires separate backend authorization.</p>
        </article>
      </div>
      <div className="mt-7 flex flex-wrap gap-3">
        <Link href="/search" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--teal)] px-5 text-sm font-bold text-white hover:bg-[var(--teal-dark)]">Explore Marketplace <Compass size={16}/></Link>
        <Link href={isOrganization && organizationId ? "/account#organisation-participation" : "/account#individual-participation"} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--line)] bg-white px-5 text-sm font-semibold text-[var(--navy)] hover:bg-slate-50">Participation settings <ArrowRight size={16}/></Link>
      </div>
      <p className="muted mt-8 text-xs leading-5">Dashboard foundation is active. Listings, saved items, offers, transactions, notifications and reporting remain unavailable until their respective backend workflows are delivered.</p>
    </section>
  );
}
