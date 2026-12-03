import { notFound } from "next/navigation";
import { MarketplaceDashboardShell } from "@/components/marketplace/marketplace-dashboard-shell";
import { MarketplaceModulePendingPage } from "@/components/marketplace/marketplace-module-pending-page";
import { pendingMarketplaceModule } from "@/config/marketplace-navigation";

export const instant = false;

export default async function OrganisationParticipantModulePage({
  params,
}: {
  params: Promise<{ organizationId: string; module: string }>;
}) {
  const { organizationId, module } = await params;
  const entry = pendingMarketplaceModule("organization", module);
  if (!entry) notFound();

  return (
    <MarketplaceDashboardShell dashboard="organization" organizationId={organizationId}>
      <MarketplaceModulePendingPage dashboard="organization" title={entry.label} summary={entry.summary}/>
    </MarketplaceDashboardShell>
  );
}
