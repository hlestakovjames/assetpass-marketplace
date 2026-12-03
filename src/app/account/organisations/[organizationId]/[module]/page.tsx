import { notFound } from "next/navigation";
import { MarketplaceDashboardShell } from "@/components/marketplace/marketplace-dashboard-shell";
import { MarketplaceModulePendingPage } from "@/components/marketplace/marketplace-module-pending-page";
import { MarketplaceParticipantOverview } from "@/components/marketplace/marketplace-participant-overview";
import { MARKETPLACE_NAVIGATION } from "@/config/marketplace-navigation";

export default async function OrganisationParticipantModulePage({
  params,
}: {
  params: Promise<{ organizationId: string; module: string }>;
}) {
  const { organizationId, module } = await params;
  const entry = MARKETPLACE_NAVIGATION.organization.find((item) => item.key === module);
  if (!entry) notFound();

  return (
    <MarketplaceDashboardShell dashboard="organization" organizationId={organizationId}>
      {module === "overview"
        ? <MarketplaceParticipantOverview dashboard="organization" organizationId={organizationId} />
        : <MarketplaceModulePendingPage dashboard="organization" title={entry.label} summary={entry.summary} />}
    </MarketplaceDashboardShell>
  );
}
