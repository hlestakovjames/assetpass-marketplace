import Image from "next/image";
import Link from "next/link";

export function MarketplaceBrand({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`relative flex shrink-0 items-center gap-3 ${className}`}
      aria-label="AssetPass Marketplace home"
    >
      <Image
        src="/brand/AssetPass-Marketplace-Logo.png"
        alt=""
        width={112}
        height={48}
        className="h-12 w-28 shrink-0 rounded-lg bg-white p-1 object-contain"
        priority
      />
      <span className="leading-tight">
        <span className="block text-base font-extrabold">AssetPass</span>
        <span className="block text-[9px] font-bold uppercase tracking-[.2em] text-teal-300">Marketplace</span>
      </span>
    </Link>
  );
}
