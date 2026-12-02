import Link from "next/link";
import { ArrowUpRight, Armchair, BadgeCheck, Building2, CarFront, Factory, Laptop, MapPin, Package, ShieldCheck } from "lucide-react";
import type { Listing } from "@/data/marketplace";

const artwork: Record<string, string> = {
  mint: "from-[#dff4ef] via-[#f1faf7] to-[#c9e9e1]",
  sand: "from-[#f5ead8] via-[#fbf7ef] to-[#ead9bf]",
  blue: "from-[#e0edf8] via-[#f3f7fb] to-[#cbdff0]",
};

function ListingArtwork({ listing }: { listing: Listing }) {
  const Icon = listing.category.includes("Vehicles") ? CarFront
    : listing.category.includes("Industrial") ? Factory
    : listing.category.includes("Electronics") ? Laptop
    : listing.category.includes("Property") ? Building2
    : listing.category.includes("Office") ? Armchair : Package;

  return (
    <div className={`relative flex h-52 items-center justify-center overflow-hidden bg-gradient-to-br ${artwork[listing.accent] ?? artwork.mint}`}>
      <div className="absolute -right-10 -top-12 h-44 w-44 rounded-full border border-white/70"/>
      <div className="absolute -bottom-16 -left-8 h-48 w-48 rounded-full border border-white/70"/>
      <div className="relative flex h-28 w-28 items-center justify-center rounded-[30px] border border-white/80 bg-white/65 text-[var(--navy)] shadow-lg backdrop-blur-sm transition duration-300 group-hover:scale-105">
        <Icon size={54} strokeWidth={1.35}/>
      </div>
      <span className="absolute left-4 top-4 rounded-full border border-white/80 bg-white/90 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[.13em] text-slate-600">Illustrative preview</span>
      <span className="absolute bottom-4 right-4 rounded-full bg-white/90 p-2.5 text-[var(--navy)] shadow-sm"><ArrowUpRight size={17}/></span>
    </div>
  );
}

export function ListingCard({ listing }: { listing: Listing }) {
  return (
    <article className="group overflow-hidden rounded-2xl border border-[var(--line)] bg-white transition duration-200 hover:-translate-y-1 hover:border-slate-300 hover:shadow-xl">
      <Link href={`/listings/${listing.id}`} aria-label={`View ${listing.title}`} className="block">
        <ListingArtwork listing={listing}/>
        <div className="p-5">
          <div className="flex items-center justify-between gap-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--teal-dark)]">{listing.category}</p>
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[9px] font-bold text-slate-500"><ShieldCheck size={11}/> Preview</span>
          </div>
          <h3 className="mt-2 min-h-12 text-[16px] font-bold leading-snug text-[var(--navy)] transition group-hover:text-[var(--teal-dark)]">{listing.title}</h3>
          <div className="mt-3 flex items-center gap-1.5 text-xs text-[var(--muted)]"><MapPin size={13}/>{listing.location}</div>
          <div className="mt-4 flex items-end justify-between gap-3 border-t border-[var(--line)] pt-4">
            <div><p className="text-[9px] font-bold uppercase tracking-[.12em] text-[var(--muted)]">Price / terms</p><p className="mt-1 text-sm font-extrabold text-[var(--navy)]">{listing.price}</p></div>
            <span className="rounded-lg bg-[#eef8f5] px-2.5 py-1.5 text-[10px] font-semibold text-[var(--teal-dark)]">{listing.condition}</span>
          </div>
        </div>
      </Link>
    </article>
  );
}
