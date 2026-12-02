import Link from "next/link";
import { ArrowRight, Armchair, Building2, CarFront, Factory, Laptop, PackageSearch } from "lucide-react";
import { MarketplaceHeader } from "@/components/marketplace/marketplace-header";
import { categories } from "@/data/marketplace";
import { categorySlug } from "@/lib/marketplace";

const icons = [CarFront, Factory, Laptop, Building2, Armchair, PackageSearch];

export default function CategoriesPage() {
  return (
    <main className="min-h-screen bg-[var(--surface)]">
      <MarketplaceHeader/>
      <section className="site-container py-10 md:py-14">
        <p className="eyebrow">Shop by category</p>
        <h1 className="section-title mt-2">Explore the asset catalogue.</h1>
        <p className="muted mt-3 max-w-2xl text-sm leading-6">Choose an asset category to narrow your search. Each category brings together relevant listing details and discovery filters.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category, index) => {
            const Icon = icons[index];
            return <Link key={category.name} href={`/categories/${categorySlug(category.name)}`} className="group flex min-h-44 items-start gap-4 rounded-2xl border border-[var(--line)] bg-white p-6 transition hover:-translate-y-1 hover:border-teal-200 hover:shadow-lg">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#e8f6f3] text-[var(--teal-dark)]"><Icon size={26}/></span>
              <span className="min-w-0"><span className="block text-base font-extrabold text-[var(--navy)] group-hover:text-[var(--teal-dark)]">{category.name}</span><span className="mt-2 block text-sm leading-6 text-[var(--muted)]">{category.description}</span><span className="mt-5 inline-flex items-center gap-2 text-xs font-bold text-[var(--teal-dark)]">Explore category <ArrowRight size={14}/></span></span>
            </Link>;
          })}
        </div>
        <p className="mt-8 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-900">Category coverage and listing examples are illustrative in this frontend phase. Live inventory will appear only after the approved Marketplace data integration is completed.</p>
      </section>
    </main>
  );
}
