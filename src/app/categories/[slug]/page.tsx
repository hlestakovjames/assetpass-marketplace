import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { MarketplaceHeader } from "@/components/marketplace/marketplace-header";
import { ListingCard } from "@/components/marketplace/listing-card";
import { sampleNotice } from "@/data/marketplace";
import { getCategoryBySlug, searchListings } from "@/lib/marketplace";

type CategoryPageProps = { params: Promise<{ slug: string }> };

export function generateMetadata({ params }: CategoryPageProps) {
  return params.then(({ slug }) => {
    const category = getCategoryBySlug(slug);
    return { title: category ? `${category.name} | AssetPass Marketplace` : "Category | AssetPass Marketplace" };
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) notFound();
  const listings = searchListings("", category.name);

  return (
    <main className="min-h-screen bg-[var(--surface)]">
      <MarketplaceHeader/>
      <section className="border-b border-slate-100 bg-white py-8">
        <div className="site-container">
          <Link href="/categories" className="inline-flex items-center gap-2 text-xs font-bold text-[var(--teal-dark)]"><ArrowLeft size={14}/> All categories</Link>
          <p className="eyebrow mt-6">Asset category</p>
          <h1 className="section-title mt-2">{category.name}</h1>
          <p className="muted mt-3 max-w-2xl text-sm leading-6">{category.description}. Browse matching asset previews or refine your search across the Marketplace.</p>
          <Link href={`/search?category=${encodeURIComponent(category.name)}`} className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[var(--teal)] px-5 py-3 text-xs font-bold text-white hover:bg-[var(--teal-dark)]">Search this category <ArrowRight size={15}/></Link>
        </div>
      </section>
      <section className="site-container py-9">
        <div className="flex items-end justify-between gap-4"><div><h2 className="text-xl font-extrabold text-[var(--navy)]">Explore {category.name.toLowerCase()}</h2><p className="muted mt-1 text-xs">Illustrative catalogue previews</p></div><span className="text-xs text-[var(--muted)]">{listings.length} previews</span></div>
        {listings.length ? <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{listings.map((listing) => <ListingCard key={listing.id} listing={listing}/>)}</div> : <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-9 text-center"><p className="font-bold text-[var(--navy)]">No preview items in this category yet</p><p className="muted mt-2 text-sm">This does not indicate whether live inventory exists.</p></div>}
        <p className="mt-6 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-[11px] leading-5 text-amber-900">{sampleNotice}</p>
      </section>
    </main>
  );
}
