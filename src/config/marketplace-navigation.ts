import type { AuthenticatedUser } from "@/features/authentication/auth-client";
import { ACCOUNT_CENTER_URL } from "@/config/account-center";

export type MarketplaceDashboard = "account" | "individual" | "organization" | "seller" | "admin";
export type MarketplaceReadiness = "implemented" | "pending";

export type MarketplaceNavigationItem = {
  key: string;
  label: string;
  group: string;
  href: string;
  readiness: MarketplaceReadiness;
  summary: string;
  requiredPermission?: string | null;
};

export type MarketplaceNavigationGroup = {
  title: string;
  items: MarketplaceNavigationItem[];
};

const entry = (
  key: string,
  label: string,
  group: string,
  href: string,
  readiness: MarketplaceReadiness,
  summary: string,
  requiredPermission?: string | null,
): MarketplaceNavigationItem => ({
  key, label, group, href, readiness, summary, requiredPermission,
});

/**
 * Route catalogue for the four Marketplace operational experiences.
 * Seller / Listing Manager is a delegated capacity, not an identity or workspace.
 * Pending entries reserve destinations; they do not imply APIs or live workflows.
 */
export const MARKETPLACE_NAVIGATION: Record<Exclude<MarketplaceDashboard, "account">, readonly MarketplaceNavigationItem[]> = {
  individual: [
    entry("overview", "Overview", "Individual participant", "/account/individual/overview", "implemented", "Your individual Marketplace participant home."),
    entry("discover", "Discover", "Individual participant", "/search", "implemented", "Reuse the existing public Marketplace discovery experience."),
    entry("saved-listings", "Saved listings", "My activity", "/account/individual/saved-listings", "pending", "Personal saved listings and collections."),
    entry("my-listings", "My listings", "Selling", "/account/individual/my-listings", "pending", "Listings owned personally or managed under explicit authority."),
    entry("offers", "Offers & enquiries", "My activity", "/account/individual/offers", "pending", "Personal enquiries, offers and negotiation history."),
    entry("purchases", "My purchases", "Buying", "/account/individual/purchases", "pending", "Buyer-side accepted offers and purchase progress."),
    entry("transactions", "Transactions", "Buying", "/account/individual/transactions", "pending", "Personal transaction milestones and authoritative domain outcomes."),
    entry("activity", "Activity history", "My activity", "/account/individual/activity", "pending", "Personal Marketplace activity timeline."),
    entry("notifications", "Notifications", "My activity", "/account/individual/notifications", "pending", "Marketplace notices and action reminders."),
    entry("settings", "Marketplace settings", "Account", "/account#individual-participation", "implemented", "Existing individual Marketplace participation and consent controls."),
  ],
  organization: [
    entry("overview", "Overview", "Organisation participant", "/account/organisations/:organizationId/overview", "implemented", "Your authorised organisation Marketplace participant home."),
    entry("discover", "Discover", "Organisation participant", "/search", "implemented", "Reuse public discovery while keeping participant actions organisation-scoped."),
    entry("listings", "Organisational listings", "Organisation activity", "/account/organisations/:organizationId/listings", "pending", "Organisation drafts, published, restricted and historical listings."),
    entry("buying", "Buying activities", "Buying", "/account/organisations/:organizationId/buying", "pending", "Organisation enquiries, offers and purchase requests."),
    entry("selling", "Selling activities", "Selling", "/account/organisations/:organizationId/selling", "pending", "Organisation listings and seller-side activity."),
    entry("offers", "Offers & enquiries", "Organisation activity", "/account/organisations/:organizationId/offers", "pending", "Organisation offer and negotiation history."),
    entry("transactions", "Transactions", "Organisation activity", "/account/organisations/:organizationId/transactions", "pending", "Organisation transaction progress and approved outcomes."),
    entry("representatives", "Representatives", "Governance", "/account/organisations/:organizationId/representatives", "pending", "Read organisation Marketplace representation from authoritative governance services."),
    entry("reports", "Reports & analytics", "Oversight", "/account/organisations/:organizationId/reports", "pending", "Organisation-scoped Marketplace reporting."),
    entry("activity", "Activity history", "Oversight", "/account/organisations/:organizationId/activity", "pending", "Organisation activity with actor and principal attribution."),
    entry("notifications", "Notifications", "Oversight", "/account/organisations/:organizationId/notifications", "pending", "Organisation notices for authorized recipients."),
    entry("settings", "Marketplace settings", "Governance", "/account/organisations/:organizationId/settings", "pending", "Organisation Marketplace preferences and consent information."),
  ],
  seller: [
    entry("overview", "Overview", "Seller / Listing Manager", "/account/managed-listings/overview", "pending", "A work queue limited to currently managed listing resources."),
    entry("managed-listings", "My managed listings", "Listing operations", "/account/managed-listings/managed-listings", "pending", "Personally owned or explicitly delegated listing resources."),
    entry("create-listing", "Create listing", "Listing operations", "/account/managed-listings/create-listing", "pending", "Create a listing draft against an existing canonical AssetPass asset."),
    entry("drafts", "Drafts", "Listing operations", "/account/managed-listings/drafts", "pending", "Incomplete listing drafts within current authority scope."),
    entry("submitted", "Submitted listings", "Listing operations", "/account/managed-listings/submitted", "pending", "Submission and review status with safe remediation information."),
    entry("eligibility", "Eligibility & requirements", "Listing operations", "/account/managed-listings/eligibility", "pending", "Backend-owned eligibility outcomes and required disclosures."),
    entry("evidence", "Listing evidence", "Listing operations", "/account/managed-listings/evidence", "pending", "Authorized listing evidence references and upload workflow."),
    entry("offers", "Offers & enquiries", "Seller activity", "/account/managed-listings/offers", "pending", "Seller-side responses within current listing authority."),
    entry("activity", "Listing activity", "Seller activity", "/account/managed-listings/activity", "pending", "Listing history and actions visible to this actor."),
    entry("transactions", "Transactions", "Seller activity", "/account/managed-listings/transactions", "pending", "Seller-side transaction milestones."),
    entry("notifications", "Notifications", "Seller activity", "/account/managed-listings/notifications", "pending", "Submission, eligibility, offer, expiry and revocation notices."),
    entry("settings", "Work preferences", "Seller activity", "/account/managed-listings/settings", "pending", "Personal listing-work preferences; never changes underlying authority grants."),
  ],
  admin: [
    entry("overview", "Overview", "Marketplace administration", "/marketplace-admin/overview", "pending", "Permission-scoped Marketplace operational overview.", "marketplace.overview.view"),
    entry("listing-review", "Listings review", "Listings & eligibility", "/marketplace-admin/listing-review", "pending", "Review listing submissions and record policy-based decisions.", "marketplace.listings.review"),
    entry("listing-moderation", "Listing moderation", "Listings & eligibility", "/marketplace-admin/listing-moderation", "pending", "Restrict, suspend, withdraw or restore listings under Marketplace policy.", "marketplace.listings.moderate"),
    entry("eligibility", "Eligibility & compliance", "Listings & eligibility", "/marketplace-admin/eligibility", "pending", "Inspect backend-owned eligibility evaluations and safe remediation.", "marketplace.trust.review"),
    entry("investigations", "Reports & investigations", "Trust & resolution", "/marketplace-admin/investigations", "pending", "Triage reports and investigate Marketplace trust cases.", "marketplace.trust.review"),
    entry("appeals", "Appeals & disputes", "Trust & resolution", "/marketplace-admin/appeals", "pending", "Review appeals and disputes without rewriting original decisions.", "marketplace.disputes.manage"),
    entry("participants", "Accounts & participation", "Participants", "/marketplace-admin/participants", "pending", "Inspect Marketplace participation without changing central identity or organisation governance.", "marketplace.participants.manage"),
    entry("transactions", "Transactions oversight", "Trust & resolution", "/marketplace-admin/transactions", "pending", "Inspect Marketplace workflow exceptions without fabricating payment or transfer outcomes.", "marketplace.disputes.manage"),
    entry("policies", "Policy management", "Policy & configuration", "/marketplace-admin/policies", "pending", "Version and manage Marketplace-owned policy.", "marketplace.policies.manage"),
    entry("configuration", "Categories & configuration", "Policy & configuration", "/marketplace-admin/configuration", "pending", "Manage Marketplace-owned category and listing configuration.", "marketplace.settings.manage"),
    entry("analytics", "Analytics & reports", "Oversight", "/marketplace-admin/analytics", "pending", "Permission-aware Marketplace aggregate analytics.", "marketplace.analytics.view"),
    entry("audit", "Audit & activity", "Oversight", "/marketplace-admin/audit", "pending", "Read Marketplace operational audit history.", null),
    entry("notifications", "Notifications", "Oversight", "/marketplace-admin/notifications", "pending", "Operational queue alerts and notices.", null),
    entry("settings", "Settings", "Policy & configuration", "/marketplace-admin/settings", "pending", "Marketplace-specific operational settings only.", "marketplace.settings.manage"),
  ],
};

export const ACCOUNT_NAVIGATION: readonly MarketplaceNavigationItem[] = [
  entry("overview", "Marketplace dashboard", "Marketplace", "/account", "implemented", "Manage your Marketplace participation and organisation representation."),
  entry("my-account", "My Account", "Account", ACCOUNT_CENTER_URL, "implemented", "Manage your central AssetPass identity and security in Account Center."),
  entry("individual-participation", "Individual participation", "Participation", "/account#individual-participation", "implemented", "Manage individual Marketplace consent and entitlement."),
  entry("organisation-participation", "Organisation participation", "Participation", "/account#organisation-participation", "implemented", "Manage organisation participation and representative controls where authorized."),
];

function groupItems(items: readonly MarketplaceNavigationItem[]): MarketplaceNavigationGroup[] {
  const groups = new Map<string, MarketplaceNavigationItem[]>();
  for (const item of items) {
    const group = groups.get(item.group) ?? [];
    group.push(item);
    groups.set(item.group, group);
  }
  return Array.from(groups, ([title, groupedItems]) => ({ title, items: groupedItems }));
}

export function resolveMarketplaceNavigationHref(item: MarketplaceNavigationItem, organizationId?: string) {
  return item.href.replace(":organizationId", encodeURIComponent(organizationId ?? ""));
}

export function marketplaceNavigationForUser(user: AuthenticatedUser | null): MarketplaceNavigationGroup[] {
  const groups: MarketplaceNavigationGroup[] = [ ...groupItems(ACCOUNT_NAVIGATION) ];
  if (!user) return groups;

  if (user.applicationEntitlements?.marketplace.active) {
    groups.push(...groupItems(MARKETPLACE_NAVIGATION.individual));
  }

  for (const representation of user.marketplaceOrganizationRepresentations ?? []) {
    const items = MARKETPLACE_NAVIGATION.organization.map((item) => ({
      ...item,
      href: resolveMarketplaceNavigationHref(item, representation.organizationId),
      group: item.group === "Organisation participant" ? representation.displayName : `${representation.displayName} · ${item.group}`,
    }));
    groups.push(...groupItems(items));
  }

  if ((user.marketplaceListingCapabilities?.length ?? 0) > 0) {
    groups.push(...groupItems(MARKETPLACE_NAVIGATION.seller));
  }

  const marketplacePermissions = user.marketplaceAdministration?.active
    ? user.marketplaceAdministration.permissions
    : [];
  if (marketplacePermissions.length > 0) {
    const permittedAdminItems = MARKETPLACE_NAVIGATION.admin.filter(
      (item) => item.requiredPermission && marketplacePermissions.includes(item.requiredPermission),
    );
    groups.push(...groupItems(permittedAdminItems));
  }

  return groups;
}

export function pendingMarketplaceModule(dashboard: Exclude<MarketplaceDashboard, "account">, module: string) {
  return MARKETPLACE_NAVIGATION[dashboard].find(
    (item) => item.key === module && item.readiness === "pending",
  );
}
