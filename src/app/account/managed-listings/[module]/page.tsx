import { notFound } from "next/navigation";
import { MarketplaceDashboardShell } from "@/components/marketplace/marketplace-dashboard-shell";
import { MarketplaceModulePendingPage } from "@/components/marketplace/marketplace-module-pending-page";
import { pendingMarketplaceModule } from "@/config/marketplace-navigation";

export const instant = false;

export default async function SellerListingManagerModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const entry = pendingMarketplaceModule("seller", module);
  if (!entry) notFound();

  return (
    <MarketplaceDashboardShell dashboard="seller">
      <MarketplaceModulePendingPage dashboard="seller" title={entry.label} summary={entry.summary}/>
    </MarketplaceDashboardShell>
  );
}
