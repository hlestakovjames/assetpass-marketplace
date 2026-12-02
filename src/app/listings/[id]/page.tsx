import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, BadgeCheck, MapPin, ShieldCheck } from "lucide-react";
import { MarketplaceHeader } from "@/components/marketplace/marketplace-header";
import { featuredListings, sampleNotice } from "@/data/marketplace";

type ListingPageProps = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: ListingPageProps) {
  const { id } = await params;
  const listing = featuredListings.find((item) => item.id === id);
  return { title: listing ? `${listing.title} | AssetPass Marketplace` : "Listing | AssetPass Marketplace" };
}

export default async function ListingDetailPage({ params }: ListingPageProps) {
  const { id } = await params;
  const listing = featuredListings.find((item) => item.id === id);
  if (!listing) notFound();

  const artwork: Record<string, string> = {
    mint: "from-[#dff4ef] via-[#f1faf7] to-[#c9e9e1]",
    sand: "from-[#f5ead8] via-[#fbf7ef] to-[#ead9bf]",
    blue: "from-[#e0edf8] via-[#f3f7fb] to-[#cbdff0]",
  };

  return (
    <main className="min-h-screen bg-[var(--surface)]">
      <MarketplaceHeader/>
      <section className="site-container py-8">
        <Link href="/search" className="inline-flex items-center gap-2 text-xs font-bold text-[var(--teal-dark)]"><ArrowLeft size={14}/> Back to asset results</Link>
        <div className="mt-6 grid gap-6 lg:grid-cols-[1.15fr_.85fr]">
          <div className={`relative flex min-h-[300px] items-center justify-center overflow-hidden rounded-3xl border border-white bg-gradient-to-br ${artwork[listing.accent] ?? artwork.mint} md:min-h-[500px]`}>
            <div className="absolute -right-12 -top-12 h-64 w-64 rounded-full border border-white/70"/><div className="absolute -bottom-20 -left-10 h-72 w-72 rounded-full border border-white/70"/>
            <span className="relative flex h-36 w-36 items-center justify-center rounded-[34px] border border-white/80 bg-white/65 text-4xl font-black text-[var(--navy)] shadow-lg">{listing.initials}</span>
            <span className="absolute left-5 top-5 rounded-full bg-white/90 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-wider text-slate-600">Illustrative preview</span>
          </div>
          <article className="rounded-3xl border border-[var(--line)] bg-white p-6 md:p-8">
            <p className="text-[10px] font-extrabold uppercase tracking-[.15em] text-[var(--teal-dark)]">{listing.category}</p>
            <h1 className="mt-3 text-2xl font-extrabold leading-tight tracking-tight text-[var(--navy)] md:text-3xl">{listing.title}</h1>
            <p className="mt-4 flex items-center gap-2 text-sm text-[var(--muted)]"><MapPin size={16}/>{listing.location}</p>
            <div className="mt-6 rounded-2xl bg-[var(--surface)] p-5"><p className="text-[9px] font-extrabold uppercase tracking-[.13em] text-[var(--muted)]">Price / acquisition terms</p><p className="mt-2 text-xl font-extrabold text-[var(--navy)]">{listing.price}</p><p className="mt-2 text-xs leading-5 text-[var(--muted)]">Specific price and acquisition terms must be confirmed through an authorized listing process.</p></div>
            <div className="mt-5 flex flex-wrap gap-2"><span className="inline-flex items-center gap-1.5 rounded-full bg-[#eff8f5] px-3 py-2 text-[10px] font-bold text-[var(--teal-dark)]"><ShieldCheck size={13}/>{listing.condition}</span><span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-2 text-[10px] font-bold text-slate-600"><BadgeCheck size={13}/> Preview data</span></div>
            <div className="mt-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs leading-5 text-amber-900">This is sample interface content only. It is not a live asset, verified seller, availability statement or transaction offer. No seller authority or asset ownership has been verified for this example.</div>
            <button type="button" disabled className="mt-6 w-full cursor-not-allowed rounded-xl bg-slate-200 px-5 py-4 text-sm font-bold text-slate-500">Enquiries will be enabled after Marketplace integration</button>
          </article>
        </div>
        <p className="mt-7 text-center text-[10px] text-slate-400">{sampleNotice}</p>
      </section>
    </main>
  );
}
