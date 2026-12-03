import { notFound } from "next/navigation";
import { MarketplaceDashboardShell } from "@/components/marketplace/marketplace-dashboard-shell";
import { MarketplaceModulePendingPage } from "@/components/marketplace/marketplace-module-pending-page";
import { pendingMarketplaceModule } from "@/config/marketplace-navigation";

export const instant = false;

export default async function MarketplaceAdministratorModulePage({
  params,
}: {
  params: Promise<{ module: string }>;
}) {
  const { module } = await params;
  const entry = pendingMarketplaceModule("admin", module);
  if (!entry || !entry.requiredPermission) notFound();

  return (
    <MarketplaceDashboardShell dashboard="admin" requiredPermission={entry.requiredPermission}>
      <MarketplaceModulePendingPage dashboard="admin" title={entry.label} summary={entry.summary}/>
    </MarketplaceDashboardShell>
  );
}
