"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { ArrowRight, Menu, Search, X } from "lucide-react";
import { ACCOUNT_CENTER_URL } from "@/config/account-center";

const categoryLinks = [
  { href: "/categories", label: "All categories" },
  { href: "/search?category=Vehicles%20%26%20mobility", label: "Vehicles" },
  { href: "/search?category=Industrial%20equipment", label: "Industrial equipment" },
  { href: "/search?category=Electronics%20%26%20IT", label: "Electronics & IT" },
  { href: "/search?category=Property%20%26%20spaces", label: "Property" },
  { href: "/services", label: "Services" },
  { href: "/providers", label: "Providers" },
  { href: "/help", label: "Buying guide" },
];

export function MarketplaceHeader({ query = "" }: { query?: string }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-white/95 text-[var(--navy)] shadow-sm backdrop-blur">
      <div className="site-container">
        <div className="flex min-h-[76px] flex-wrap items-center gap-3 py-3 lg:flex-nowrap lg:gap-4">
          <Link href="/" aria-label="AssetPass Marketplace home" className="shrink-0" onClick={closeMobileMenu}>
            <span className="flex shrink-0 items-center gap-2.5">
              <Image src="/brand/AssetPass-Marketplace-Logo.png" alt="" width={96} height={42} className="h-10 w-24 rounded-lg bg-white p-1 object-contain" priority />
              <span className="leading-tight">
                <span className="block text-sm font-extrabold text-[var(--navy)]">AssetPass</span>
                <span className="block text-[9px] font-extrabold uppercase tracking-[.16em] text-[var(--teal-dark)]">Marketplace</span>
              </span>
            </span>
          </Link>

          <div className="ml-auto flex shrink-0 items-center gap-2 lg:order-3">
            <a href={ACCOUNT_CENTER_URL} className="hidden rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 sm:inline-flex">My Account</a>
            <Link href="/account/sign-in" className="hidden rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 sm:inline-flex">Sign in</Link>
            <Link href="/account/register" className="rounded-lg bg-[var(--navy)] px-3.5 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--navy-deep)] sm:px-4 sm:text-sm">Join Marketplace</Link>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-[var(--navy)] transition hover:bg-slate-50 lg:hidden"
              aria-label={mobileMenuOpen ? "Close marketplace navigation" : "Open marketplace navigation"}
              aria-expanded={mobileMenuOpen}
              aria-controls="marketplace-mobile-navigation"
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>

          <form action="/search" role="search" className="order-3 flex min-w-0 basis-full items-center rounded-xl border border-slate-200 bg-slate-50 p-1.5 focus-within:border-[var(--teal)] focus-within:bg-white lg:order-2 lg:ml-5 lg:basis-auto lg:flex-1">
            <Search size={18} className="ml-3 shrink-0 text-slate-400" />
            <input name="q" defaultValue={query} aria-label="Search assets" placeholder="Search assets, categories or locations" className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm outline-none placeholder:text-slate-400" />
            <button type="submit" className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-[var(--teal)] px-4 py-2.5 text-xs font-bold text-white transition hover:bg-[var(--teal-dark)] sm:px-5 sm:text-sm">Search <ArrowRight size={15} /></button>
          </form>
        </div>

        <nav aria-label="Marketplace categories and navigation" className="hidden items-center gap-6 border-t border-slate-100 py-2.5 text-xs font-semibold text-slate-600 lg:flex">
          {categoryLinks.map((item) => (
            <Link key={item.href} href={item.href} className="whitespace-nowrap transition hover:text-[var(--teal-dark)]">{item.label}</Link>
          ))}
        </nav>

        {mobileMenuOpen && (
          <nav id="marketplace-mobile-navigation" aria-label="Marketplace mobile navigation" className="border-t border-slate-100 py-3 lg:hidden">
            <div className="grid gap-1">
              {categoryLinks.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className="rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 hover:text-[var(--teal-dark)]"
                >
                  {item.label}
                </Link>
              ))}
              <a href={ACCOUNT_CENTER_URL} onClick={closeMobileMenu} className="mt-1 rounded-lg border-t border-slate-100 px-3 py-3 text-sm font-semibold text-slate-700">My Account</a>
              <Link href="/account/sign-in" onClick={closeMobileMenu} className="rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 sm:hidden">Sign in</Link>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
}
