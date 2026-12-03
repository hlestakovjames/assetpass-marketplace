import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const registry = read("../src/config/marketplace-navigation.ts");
const shell = read("../src/components/marketplace/marketplace-dashboard-shell.tsx");
const pending = read("../src/components/marketplace/marketplace-module-pending-page.tsx");
const accountHome = read("../src/components/marketplace/account-home.tsx");

for (const dashboard of ["individual", "organization", "seller", "admin"]) {
  assert.match(registry, new RegExp(`\\b${dashboard}: \\\\[`), `${dashboard} navigation registry must exist`);
}

for (const permission of [
  "marketplace.overview.view",
  "marketplace.listings.review",
  "marketplace.listings.moderate",
  "marketplace.participants.manage",
  "marketplace.trust.review",
  "marketplace.disputes.manage",
  "marketplace.policies.manage",
  "marketplace.analytics.view",
  "marketplace.settings.manage",
]) {
  assert.ok(registry.includes(permission), `Marketplace admin navigation must use registered permission ${permission}`);
}

assert.match(shell, /applicationEntitlements\?\.marketplace\.active/, "Individual navigation must require Marketplace entitlement");
assert.match(shell, /marketplaceOrganizationRepresentations/, "Organisation navigation must require an effective representative grant");
assert.match(shell, /marketplaceListingCapabilities/, "Seller navigation must require explicit listing capability claims");
assert.match(shell, /marketplacePermissions/, "Admin navigation must use Marketplace-scoped permission claims");
assert.match(shell, /requiredPermission/, "Admin destination access must require its exact permission");

assert.match(pending, /Integration pending/, "Pending destinations must be clearly marked");
assert.doesNotMatch(pending, /apiFetch|fetch\(/, "Pending destinations must not call unimplemented APIs");
assert.match(accountHome, /id="individual-participation"/, "Account shell must expose the individual participation anchor");
assert.match(accountHome, /id="organisation-participation"/, "Account shell must expose the organisation participation anchor");

for (const route of [
  "../src/app/account/individual/[module]/page.tsx",
  "../src/app/account/organisations/[organizationId]/[module]/page.tsx",
  "../src/app/account/managed-listings/[module]/page.tsx",
  "../src/app/marketplace-admin/[module]/page.tsx",
]) {
  assert.ok(existsSync(new URL(route, import.meta.url)), `Reserved dashboard route must exist: ${route}`);
}

process.stdout.write("PASS: Marketplace four-experience navigation registry, authority gates and pending route shells are present.\n");
