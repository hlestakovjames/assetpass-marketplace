import Link from "next/link";
import {
  ArrowRight, BadgeCheck, BriefcaseBusiness, Building2, CarFront,
  ChevronRight, Factory, Laptop, MapPin, PackageSearch, ShieldCheck, Truck,
} from "lucide-react";
import { ListingCard } from "@/components/marketplace/listing-card";
import { MarketplaceHeader } from "@/components/marketplace/marketplace-header";
import { MarketplaceBrand } from "@/components/marketplace/marketplace-brand";
import { categories, featuredListings, sampleNotice } from "@/data/marketplace";

const categoryIcons = [CarFront, Factory, Laptop, Building2, BriefcaseBusiness, PackageSearch];
const services = [
  { icon: ShieldCheck, title: "Inspection & verification", text: "Find specialists who can help assess an asset before you make a decision." },
  { icon: Truck, title: "Transport & logistics", text: "Explore support for moving, handling and coordinating assets." },
  { icon: BriefcaseBusiness, title: "Maintenance & repair", text: "Connect with service capabilities that help keep assets working." },
];

export default function HomePage() {
  return (
    <main className="min-h-screen bg-white">
      <MarketplaceHeader/>
      <section className="relative overflow-hidden border-b border-slate-100 bg-[#f4f8f7]">
        <div className="pointer-events-none absolute -right-28 -top-28 h-[440px] w-[440px] rounded-full border border-teal-900/10"/>
        <div className="pointer-events-none absolute -right-4 top-12 h-[300px] w-[300px] rounded-full border border-teal-900/10"/>
        <div className="site-container relative grid gap-10 py-14 md:py-20 lg:grid-cols-[1.1fr_.9fr] lg:items-center">
          <div>
            <p className="eyebrow">Asset discovery, made clearer</p>
            <h1 className="mt-4 max-w-[680px] text-[42px] font-extrabold leading-[1.04] tracking-[-.055em] text-[var(--navy)] sm:text-5xl md:text-[60px]">Find the right asset.<br/><span className="text-[var(--teal-dark)]">Move forward with confidence.</span></h1>
            <p className="muted mt-6 max-w-[570px] text-base leading-7">Explore vehicles, equipment, technology, property and more. Understand the listing details, then connect through the appropriate AssetPass process.</p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link href="/search" className="inline-flex items-center gap-2 rounded-xl bg-[var(--teal)] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition hover:bg-[var(--teal-dark)]">Browse assets <ArrowRight size={16}/></Link>
              <Link href="/categories" className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-bold text-[var(--navy)] transition hover:border-slate-400">Explore categories <ChevronRight size={16}/></Link>
            </div>
            <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-slate-600">
              <span className="inline-flex items-center gap-1.5"><ShieldCheck size={14} className="text-[var(--teal-dark)]"/> Asset information matters</span>
              <span className="inline-flex items-center gap-1.5"><MapPin size={14} className="text-[var(--teal-dark)]"/> Discover by location</span>
              <span className="inline-flex items-center gap-1.5"><BadgeCheck size={14} className="text-[var(--teal-dark)]"/> Clear listing context</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-[470px]">
            <div className="rounded-[28px] border border-white bg-white p-5 shadow-[0_24px_70px_rgba(16,36,58,.12)] sm:p-7">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-[var(--teal-dark)]">Explore the marketplace</p><p className="mt-1 text-lg font-bold text-[var(--navy)]">A world of assets to discover</p></div>
                <span className="rounded-xl bg-[#e8f6f3] p-3 text-[var(--teal-dark)]"><PackageSearch size={23}/></span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {categories.slice(0,4).map((category, index) => {
                  const Icon = categoryIcons[index];
                  const slug = category.name.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and");
                  return <Link key={category.name} href={`/categories/${slug}`} className="rounded-2xl border border-slate-100 bg-slate-50 p-4 transition hover:border-teal-200 hover:bg-[#f0faf7]">
                    <Icon size={22} className="text-[var(--teal-dark)]"/>
                    <p className="mt-4 text-xs font-bold text-[var(--navy)]">{category.name}</p>
                    <p className="mt-1 text-[10px] leading-4 text-slate-500">{category.description}</p>
                  </Link>;
                })}
              </div>
              <Link href="/categories" className="mt-4 flex items-center justify-between rounded-xl bg-[var(--navy)] px-4 py-3.5 text-xs font-bold text-white transition hover:bg-[var(--navy-deep)]"><span>View all asset categories</span><ArrowRight size={15}/></Link>
            </div>
          </div>
        </div>
      </section>

      <section id="categories" className="site-container py-12 md:py-16">
        <div className="flex items-end justify-between gap-4">
          <div><p className="eyebrow">Shop by category</p><h2 className="section-title mt-2">What are you looking for?</h2></div>
          <Link href="/categories" className="hidden items-center gap-2 text-sm font-bold text-[var(--teal-dark)] sm:inline-flex">All categories <ArrowRight size={15}/></Link>
        </div>
        <div className="mt-7 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category, index) => {
            const Icon = categoryIcons[index];
            const slug = category.name.toLowerCase().replaceAll(" ", "-").replaceAll("&", "and");
            return <Link key={category.name} href={`/categories/${slug}`} className="group rounded-2xl border border-[var(--line)] bg-white p-4 transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-lg">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f6f3] text-[var(--teal-dark)]"><Icon size={22}/></span>
              <p className="mt-4 text-xs font-bold leading-snug text-[var(--navy)] group-hover:text-[var(--teal-dark)]">{category.name}</p>
              <p className="mt-1 text-[10px] leading-4 text-[var(--muted)]">{category.description}</p>
            </Link>;
          })}
        </div>
      </section>

      <section id="listings" className="border-y border-slate-100 bg-[#f8fafb] py-14 md:py-20">
        <div className="site-container">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p className="eyebrow">Explore opportunities</p><h2 className="section-title mt-2">Featured asset previews</h2><p className="muted mt-3 max-w-xl text-sm leading-6">See how asset opportunities will be presented, with key details easy to scan before opening a listing.</p></div>
            <Link href="/search" className="inline-flex items-center gap-2 text-sm font-bold text-[var(--teal-dark)] hover:gap-3">Browse all assets <ArrowRight size={16}/></Link>
          </div>
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{featuredListings.map((listing) => <ListingCard key={listing.id} listing={listing}/>)}</div>
          <p className="mt-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-[11px] leading-5 text-amber-900">{sampleNotice}</p>
        </div>
      </section>

      <section id="services" className="site-container py-14 md:py-20">
        <div className="max-w-2xl"><p className="eyebrow">Support beyond the listing</p><h2 className="section-title mt-2">The services that help assets move forward.</h2><p className="muted mt-3 text-sm leading-6">Discover specialist support for assessing, maintaining and moving assets. Service discovery complements the asset-shopping experience.</p></div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">{services.map(({icon:Icon,title,text}) => <article key={title} className="rounded-2xl border border-[var(--line)] bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"><span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#e8f6f3] text-[var(--teal-dark)]"><Icon size={21}/></span><h3 className="mt-5 text-base font-bold text-[var(--navy)]">{title}</h3><p className="muted mt-2 text-sm leading-6">{text}</p></article>)}</div>
        <div className="mt-6 flex flex-wrap gap-3"><Link href="/services" className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] px-4 py-3 text-sm font-bold text-[var(--navy)] hover:border-teal-300">Browse services <ArrowRight size={15}/></Link><Link href="/providers" className="inline-flex items-center gap-2 rounded-lg border border-[var(--line)] px-4 py-3 text-sm font-bold text-[var(--navy)] hover:border-teal-300">Find providers <ArrowRight size={15}/></Link></div>
      </section>

      <section className="bg-[var(--navy)] py-12 text-white md:py-16">
        <div className="site-container flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div><p className="text-[10px] font-extrabold uppercase tracking-[.16em] text-teal-300">Ready to participate?</p><h2 className="mt-2 text-2xl font-extrabold tracking-tight md:text-3xl">Your next asset opportunity starts here.</h2><p className="mt-3 max-w-xl text-sm leading-6 text-slate-300">Create your Marketplace access when you are ready to enquire or take part in protected activities.</p></div>
          <Link href="/account/register" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-[var(--teal)] px-6 py-3.5 text-sm font-bold text-white hover:bg-[var(--teal-dark)]">Join Marketplace <ArrowRight size={16}/></Link>
        </div>
      </section>

      <footer className="bg-[#081726] py-9 text-slate-400">
        <div className="site-container flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div><MarketplaceBrand/><p className="mt-2 text-[10px]">Discover assets. Connect with confidence.</p></div>
          <div className="flex flex-wrap gap-x-5 gap-y-3 text-xs"><Link href="/about" className="hover:text-white">About</Link><Link href="/help" className="hover:text-white">Help centre</Link><Link href="/contact" className="hover:text-white">Contact</Link><Link href="/terms" className="hover:text-white">Terms</Link><Link href="/privacy" className="hover:text-white">Privacy</Link><a href="https://assetpass.nexushubgroup.co.ke" className="hover:text-white">AssetPass website</a><a href="mailto:marketplace@nexushubgroup.co.ke">Marketplace enquiries</a><a href="mailto:marketplace.support@nexushubgroup.co.ke">Support</a></div>
          <p className="text-[10px]">© {new Date().getFullYear()} AssetPass. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
