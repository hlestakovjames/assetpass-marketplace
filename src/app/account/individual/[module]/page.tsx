import { notFound } from "next/navigation";
import { MarketplaceDashboardShell } from "@/components/marketplace/marketplace-dashboard-shell";
import { MarketplaceModulePendingPage } from "@/components/marketplace/marketplace-module-pending-page";
import { MarketplaceParticipantOverview } from "@/components/marketplace/marketplace-participant-overview";
import { MARKETPLACE_NAVIGATION } from "@/config/marketplace-navigation";

export default async function IndividualParticipantModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const entry = MARKETPLACE_NAVIGATION.individual.find((item) => item.key === module);
  if (!entry) notFound();

  return (
    <MarketplaceDashboardShell dashboard="individual">
      {module === "overview"
        ? <MarketplaceParticipantOverview dashboard="individual" />
        : <MarketplaceModulePendingPage dashboard="individual" title={entry.label} summary={entry.summary} />}
    </MarketplaceDashboardShell>
  );
}
