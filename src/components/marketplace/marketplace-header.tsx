import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Search } from "lucide-react";

export function MarketplaceHeader({ query = "" }: { query?: string }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-white/95 text-[var(--navy)] shadow-sm backdrop-blur">
      <div className="site-container">
        <div className="flex min-h-[76px] flex-wrap items-center gap-4 py-3 lg:flex-nowrap">
          <Link href="/" aria-label="AssetPass Marketplace home" className="shrink-0">
            <span className="flex shrink-0 items-center gap-2.5"><Image src="/brand/AssetPass-Marketplace-Logo.png" alt="" width={96} height={42} className="h-10 w-24 rounded-lg bg-white p-1 object-contain" priority/><span className="leading-tight"><span className="block text-sm font-extrabold text-[var(--navy)]">AssetPass</span><span className="block text-[9px] font-extrabold uppercase tracking-[.16em] text-[var(--teal-dark)]">Marketplace</span></span></span>
          </Link>
          <form action="/search" role="search" className="order-3 flex min-w-0 basis-full items-center rounded-xl border border-slate-200 bg-slate-50 p-1.5 focus-within:border-[var(--teal)] focus-within:bg-white lg:order-none lg:ml-5 lg:basis-auto lg:flex-1">
            <Search size={18} className="ml-3 shrink-0 text-slate-400" />
            <input name="q" defaultValue={query} aria-label="Search assets" placeholder="Search assets, categories or locations" className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-slate-400" />
            <button type="submit" className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[var(--teal)] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--teal-dark)] sm:px-5 sm:text-sm">Search <ArrowRight size={15}/></button>
          </form>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Link href="/account/sign-in" className="hidden rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 sm:inline-flex">Sign in</Link>
            <Link href="/account/register" className="rounded-lg bg-[var(--navy)] px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--navy-deep)] sm:px-4 sm:text-sm">Join Marketplace</Link>
          </div>
        </div>
        <nav aria-label="Marketplace categories and navigation" className="flex items-center gap-6 overflow-x-auto border-t border-slate-100 py-2.5 text-xs font-semibold text-slate-600">
          <Link href="/categories" className="whitespace-nowrap transition hover:text-[var(--teal-dark)]">All categories</Link>
          <Link href="/search?category=Vehicles%20%26%20mobility" className="whitespace-nowrap transition hover:text-[var(--teal-dark)]">Vehicles</Link>
          <Link href="/search?category=Industrial%20equipment" className="whitespace-nowrap transition hover:text-[var(--teal-dark)]">Industrial equipment</Link>
          <Link href="/search?category=Electronics%20%26%20IT" className="whitespace-nowrap transition hover:text-[var(--teal-dark)]">Electronics & IT</Link>
          <Link href="/search?category=Property%20%26%20spaces" className="whitespace-nowrap transition hover:text-[var(--teal-dark)]">Property</Link>
          <Link href="/services" className="whitespace-nowrap transition hover:text-[var(--teal-dark)]">Services</Link>
          <Link href="/providers" className="whitespace-nowrap transition hover:text-[var(--teal-dark)]">Providers</Link>
          <Link href="/help" className="whitespace-nowrap transition hover:text-[var(--teal-dark)]">Buying guide</Link>
        </nav>
      </div>
    </header>
  );
}
