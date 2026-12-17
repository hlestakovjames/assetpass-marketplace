"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Menu, Search, X, LogOut } from "lucide-react";
import { MarketplaceBrand } from "@/components/marketplace/marketplace-brand";
import {
  marketplaceNavigationForUser,
  type MarketplaceDashboard,
  type MarketplaceNavigationGroup,
} from "@/config/marketplace-navigation";
import { useAuth } from "@/features/authentication/auth-provider";
import { ACCOUNT_CENTER_URL } from "@/config/account-center";

function NavigationGroups({
  groups,
  pathname,
  onNavigate,
}: {
  groups: MarketplaceNavigationGroup[];
  pathname: string;
  onNavigate?: () => void;
}) {
  return (
    <nav aria-label="Marketplace dashboard navigation" className="space-y-6">
      {groups.map((group) => (
        <section key={group.title}>
          <h2 className="px-3 text-[10px] font-extrabold uppercase tracking-[.16em] text-slate-400">{group.title}</h2>
          <ul className="mt-2 space-y-1">
            {group.items.map((item) => {
              const baseHref = item.href.split("#")[0];
              const active = item.readiness === "implemented" && !item.href.includes("#") &&
                pathname === baseHref;
              return (
                <li key={item.key + item.href}>
                  {item.readiness === "implemented" ? (
                    <Link
                      href={item.href}
                      onClick={onNavigate}
                      aria-current={active ? "page" : undefined}
                      title={item.summary}
                      className={`flex min-h-10 items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm font-semibold transition ${active ? "bg-[#e8f6f3] text-[var(--teal-dark)]" : "text-slate-600 hover:bg-slate-100 hover:text-[var(--navy)]"}`}
                    >
                      <span>{item.label}</span>
                    </Link>
                  ) : (
                    <div
                      aria-disabled="true"
                      title={item.summary}
                      className="flex min-h-10 items-center justify-between gap-2 rounded-xl px-3 py-2 text-sm text-slate-400"
                    >
                      <span>{item.label}</span>
                      <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-slate-500">Planned</span>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </nav>
  );
}

export function MarketplaceDashboardShell({
  dashboard,
  organizationId,
  requiredPermission,
  children,
}: {
  dashboard: MarketplaceDashboard;
  organizationId?: string;
  requiredPermission?: string | null;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, status, logout } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.replace("/sign-in");
  }, [status, router]);

  const representation = dashboard === "organization"
    ? user?.marketplaceOrganizationRepresentations?.find((item) => item.organizationId === organizationId)
    : undefined;
  const allowed = dashboard === "account" ||
    (dashboard === "individual" && user?.applicationEntitlements?.marketplace.active === true) ||
    (dashboard === "organization" && Boolean(representation)) ||
    (dashboard === "seller" && (user?.marketplaceListingCapabilities?.length ?? 0) > 0) ||
    (dashboard === "admin" && Boolean(
      requiredPermission &&
      user?.marketplaceAdministration?.active &&
      user.marketplaceAdministration.permissions.includes(requiredPermission),
    ));

  async function handleLogout() {
    try {
      await logout();
    } finally {
      router.replace("/sign-in");
      router.refresh();
    }
  }

  if (status === "loading") {
    return <main className="grid min-h-screen place-items-center bg-[var(--surface)]"><p className="text-sm text-[var(--muted)]">Restoring your Marketplace session…</p></main>;
  }

  if (status === "error") {
    return <main className="grid min-h-screen place-items-center bg-[var(--surface)] px-5"><section className="max-w-md rounded-2xl border border-[var(--line)] bg-white p-7"><h1 className="text-lg font-bold text-[var(--navy)]">Unable to restore your session</h1><p className="muted mt-2 text-sm">Sign in again to continue to your Marketplace account.</p><Link href="/sign-in" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[var(--teal)] px-5 text-sm font-bold text-white">Sign in</Link></section></main>;
  }

  if (status === "unauthenticated" || !user) return null;

  if (!allowed) {
    return (
      <main className="grid min-h-screen place-items-center bg-[var(--surface)] px-5 py-10">
        <section className="w-full max-w-lg rounded-2xl border border-[var(--line)] bg-white p-7 shadow-sm">
          <p className="eyebrow">Marketplace access</p>
          <h1 className="mt-2 text-xl font-bold text-[var(--navy)]">This dashboard is not available</h1>
          <p className="muted mt-3 text-sm leading-6">The required Marketplace participation, organisation representation, listing capability or exact Marketplace permission was not returned by the backend for this account. Access is not inferred from Platform roles or organisation membership.</p>
          <Link href="/account" className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[var(--teal)] px-5 text-sm font-bold text-white">Return to account</Link>
        </section>
      </main>
    );
  }

  const groups = marketplaceNavigationForUser(user);
  const contextLabel = dashboard === "individual" ? "Personal participant capacity" :
    dashboard === "organization" ? `Organisation principal · ${representation?.displayName ?? "Selected organisation"}` :
    dashboard === "seller" ? "Seller / Listing Manager · delegated capacity" :
    dashboard === "admin" ? "Marketplace Administrator · scoped appointment" : "";

  return (
    <main className="min-h-screen bg-[var(--surface)] text-[var(--navy)]">
      <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex min-h-[76px] max-w-[1600px] flex-wrap items-center gap-3 px-4 py-3 sm:px-6 lg:flex-nowrap">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label={mobileMenuOpen ? "Close dashboard navigation" : "Open dashboard navigation"}
              aria-expanded={mobileMenuOpen}
              aria-controls="marketplace-dashboard-mobile-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
              className="grid size-10 shrink-0 place-items-center rounded-lg border border-slate-200 text-[var(--navy)] hover:bg-slate-50 lg:hidden"
            >
              {mobileMenuOpen ? <X size={19}/> : <Menu size={19}/>}
            </button>
            <MarketplaceBrand className="scale-[.88] origin-left"/>
          </div>
          <form action="/search" role="search" className="order-3 flex min-w-0 basis-full items-center rounded-xl border border-slate-200 bg-slate-50 p-1.5 focus-within:border-[var(--teal)] focus-within:bg-white lg:order-2 lg:ml-5 lg:basis-auto lg:flex-1">
            <Search size={17} className="ml-3 shrink-0 text-slate-400"/>
            <input name="q" aria-label="Search Marketplace" placeholder="Search assets, categories or locations" className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-slate-400"/>
            <button type="submit" className="rounded-lg bg-[var(--teal)] px-4 py-2.5 text-xs font-bold text-white hover:bg-[var(--teal-dark)]">Search</button>
          </form>
          <div className="order-2 ml-auto flex shrink-0 items-center gap-3 lg:order-3">
            <span className="hidden max-w-44 truncate text-xs font-semibold text-slate-500 sm:inline">{user.fullName}</span>
            <a href={ACCOUNT_CENTER_URL} className="inline-flex min-h-10 items-center rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50">My Account</a>
            <button type="button" onClick={() => void handleLogout()} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-600 hover:bg-slate-50"><LogOut size={14}/> Sign out</button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-[1600px]">
        <aside className="sticky top-[76px] hidden h-[calc(100vh-76px)] w-72 shrink-0 overflow-y-auto border-r border-slate-200 bg-white px-4 py-6 lg:block">
          <NavigationGroups groups={groups} pathname={pathname}/>
        </aside>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-[60] lg:hidden">
            <button type="button" aria-label="Close dashboard navigation" onClick={() => setMobileMenuOpen(false)} className="absolute inset-0 bg-slate-950/50"/>
            <aside id="marketplace-dashboard-mobile-navigation" aria-label="Marketplace dashboard mobile navigation" className="absolute inset-y-0 left-0 w-[min(88vw,360px)] overflow-y-auto bg-white p-4 shadow-2xl">
              <div className="mb-5 flex items-center justify-between border-b border-slate-100 pb-4">
                <p className="text-sm font-bold text-[var(--navy)]">Marketplace navigation</p>
                <button type="button" aria-label="Close dashboard navigation" onClick={() => setMobileMenuOpen(false)} className="grid size-10 place-items-center rounded-lg text-2xl text-slate-500 hover:bg-slate-100">×</button>
              </div>
              <NavigationGroups groups={groups} pathname={pathname} onNavigate={() => setMobileMenuOpen(false)}/>
            </aside>
          </div>
        )}
        <div className="min-w-0 flex-1 px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {contextLabel && (
            <div className="mb-6 rounded-xl border border-teal-100 bg-[#eff9f6] px-4 py-3">
              <p className="text-[10px] font-extrabold uppercase tracking-[.14em] text-[var(--teal-dark)]">Current Marketplace capacity</p>
              <p className="mt-1 text-sm font-bold text-[var(--navy)]">{contextLabel}</p>
              <p className="mt-1 text-xs leading-5 text-slate-600">This label describes the selected participant experience only. The backend must independently validate principal, resource and action authority for every consequential operation.</p>
            </div>
          )}
          {children}
        </div>
      </div>
    </main>
  );
}
