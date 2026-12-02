import Link from "next/link";
import { ArrowDownUp, Filter, MapPin, Search, SlidersHorizontal } from "lucide-react";
import { MarketplaceHeader } from "@/components/marketplace/marketplace-header";
import { ListingCard } from "@/components/marketplace/listing-card";
import { categories, featuredListings, sampleNotice } from "@/data/marketplace";

type SearchPageProps = {
  searchParams: Promise<{ q?: string; location?: string; category?: string; condition?: string; sort?: string }>;
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const params = await searchParams;
  const query = params.q?.trim() ?? "";
  const category = params.category ?? "";
  const location = params.location ?? "";
  const condition = params.condition ?? "";
  const sort = params.sort ?? "relevance";
  const selectedCategory = categories.find((item) => item.name === category);

  const listings = featuredListings
    .filter((listing) => {
      const haystack = [listing.title, listing.category, listing.location, listing.condition].join(" ").toLowerCase();
      const matchesQuery = !query || haystack.includes(query.toLowerCase());
      const matchesCategory = !category || listing.category === category;
      const matchesLocation = !location || listing.location.toLowerCase().includes(location.toLowerCase());
      const matchesCondition = !condition || listing.condition.toLowerCase() === condition.toLowerCase();
      return matchesQuery && matchesCategory && matchesLocation && matchesCondition;
    })
    .sort((a, b) => sort === "name" ? a.title.localeCompare(b.title) : sort === "category" ? a.category.localeCompare(b.category) : 0);

  return (
    <main className="min-h-screen bg-[var(--surface)]">
      <MarketplaceHeader query={query}/>
      <section className="border-b border-slate-100 bg-white py-8 md:py-10">
        <div className="site-container">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div><p className="eyebrow">Marketplace catalogue</p><h1 className="section-title mt-2">{selectedCategory?.name ?? (query ? `Search results for “${query}”` : "Explore available asset previews")}</h1><p className="muted mt-2 text-sm">Narrow your discovery by category, location and condition.</p></div>
            <Link href="/categories" className="text-sm font-bold text-[var(--teal-dark)] hover:underline">Browse categories</Link>
          </div>
        </div>
      </section>

      <section className="site-container grid gap-7 py-8 lg:grid-cols-[240px_1fr] lg:py-10">
        <aside>
          <form action="/search" className="rounded-2xl border border-[var(--line)] bg-white p-5 shadow-sm">
            <div className="flex items-center gap-2 border-b border-slate-100 pb-4"><Filter size={17} className="text-[var(--teal-dark)]"/><h2 className="text-sm font-extrabold text-[var(--navy)]">Filter assets</h2></div>
            {query && <input type="hidden" name="q" value={query}/>}
            <label className="mt-5 block text-xs font-bold text-[var(--navy)]">Category
              <select name="category" defaultValue={category} className="mt-2 w-full rounded-lg border border-[var(--line)] bg-white px-3 py-3 text-xs font-medium text-slate-700 outline-none focus:border-[var(--teal)]"><option value="">All categories</option>{categories.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}</select>
            </label>
            <label className="mt-4 block text-xs font-bold text-[var(--navy)]">Location
              <select name="location" defaultValue={location} className="mt-2 w-full rounded-lg border border-[var(--line)] bg-white px-3 py-3 text-xs font-medium text-slate-700 outline-none focus:border-[var(--teal)]"><option value="">Anywhere</option><option value="Nairobi">Nairobi</option><option value="Thika">Thika</option><option value="Kisumu">Kisumu</option></select>
            </label>
            <label className="mt-4 block text-xs font-bold text-[var(--navy)]">Condition
              <select name="condition" defaultValue={condition} className="mt-2 w-full rounded-lg border border-[var(--line)] bg-white px-3 py-3 text-xs font-medium text-slate-700 outline-none focus:border-[var(--teal)]"><option value="">Any condition</option>{[...new Set(featuredListings.map((item) => item.condition))].map((item) => <option key={item} value={item}>{item}</option>)}</select>
            </label>
            <button className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--navy)] px-4 py-3 text-xs font-bold text-white transition hover:bg-[var(--navy-deep)]"><SlidersHorizontal size={14}/> Apply filters</button>
            <Link href="/search" className="mt-3 block text-center text-xs font-semibold text-slate-500 hover:text-[var(--teal-dark)]">Clear all filters</Link>
          </form>
          <div className="mt-4 rounded-2xl border border-teal-100 bg-[#eff9f6] p-4"><p className="text-xs font-bold text-[var(--navy)]">Buying with confidence</p><p className="mt-2 text-[11px] leading-5 text-slate-600">Review listing details and seller authority information before taking part. A listing is not proof of ownership or a completed transfer.</p><Link href="/trust" className="mt-3 inline-block text-[11px] font-bold text-[var(--teal-dark)]">Marketplace trust guide →</Link></div>
        </aside>

        <div className="min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h2 className="text-lg font-extrabold text-[var(--navy)]">{listings.length ? `${listings.length} matching previews` : "No matching previews"}</h2><p className="muted mt-1 text-xs">These are illustrative examples, not live inventory.</p></div>
            <form action="/search" className="flex items-center gap-2">
              {query && <input type="hidden" name="q" value={query}/>}
              {category && <input type="hidden" name="category" value={category}/>}
              {location && <input type="hidden" name="location" value={location}/>}
              {condition && <input type="hidden" name="condition" value={condition}/>}
              <ArrowDownUp size={15} className="text-slate-400"/>
              <label className="sr-only" htmlFor="sort-listings">Sort listings</label>
              <select id="sort-listings" name="sort" defaultValue={sort} className="rounded-lg border border-[var(--line)] bg-white px-3 py-2.5 text-xs font-semibold text-[var(--navy)] outline-none"><option value="relevance">Sort: Relevance</option><option value="name">Name: A–Z</option><option value="category">Category</option></select>
              <button className="rounded-lg border border-[var(--line)] bg-white px-3 py-2.5 text-xs font-bold text-[var(--navy)]">Sort</button>
            </form>
          </div>
          {listings.length ? <div className="mt-6 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{listings.map((listing) => <ListingCard key={listing.id} listing={listing}/>)}</div> : <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center"><Search size={28} className="mx-auto text-slate-300"/><p className="mt-4 font-bold text-[var(--navy)]">No matching preview listings</p><p className="muted mt-2 text-sm">Try a broader search or remove one of the filters.</p><Link href="/search" className="mt-5 inline-flex rounded-lg bg-[var(--navy)] px-5 py-3 text-xs font-bold text-white">Clear search and filters</Link></div>}
          <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-[11px] leading-5 text-amber-900">{sampleNotice}</p>
        </div>
      </section>
    </main>
  );
}
