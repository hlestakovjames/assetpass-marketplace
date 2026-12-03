import { notFound } from "next/navigation";
import { MarketplaceDashboardShell } from "@/components/marketplace/marketplace-dashboard-shell";
import { MarketplaceModulePendingPage } from "@/components/marketplace/marketplace-module-pending-page";
import { pendingMarketplaceModule } from "@/config/marketplace-navigation";

export const instant = false;

export default async function IndividualParticipantModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const entry = pendingMarketplaceModule("individual", module);
  if (!entry) notFound();

  return (
    <MarketplaceDashboardShell dashboard="individual">
      <MarketplaceModulePendingPage dashboard="individual" title={entry.label} summary={entry.summary}/>
    </MarketplaceDashboardShell>
  );
}
