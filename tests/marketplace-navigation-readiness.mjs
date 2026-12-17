import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";

const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const registry = read("../src/config/marketplace-navigation.ts");
const authClient = read("../src/features/authentication/auth-client.ts");
const shell = read("../src/components/marketplace/marketplace-dashboard-shell.tsx");
const pending = read("../src/components/marketplace/marketplace-module-pending-page.tsx");
const accountHome = read("../src/components/marketplace/account-home.tsx");
const accountCenterConfig = read("../src/config/account-center.ts");
const dashboardShell = read("../src/components/marketplace/marketplace-dashboard-shell.tsx");
const publicHeader = read("../src/components/marketplace/marketplace-header.tsx");
const legacySecurityRoute = read("../src/app/account/security/page.tsx");
const registrationForm = read("../src/components/marketplace/marketplace-registration-form.tsx");
const accountPage = read("../src/components/marketplace/account-page.tsx");
const organizationApplicationStatus = read("../src/components/marketplace/organization-application-status.tsx");
const privacyPage = read("../src/app/privacy/page.tsx");
const termsPage = read("../src/app/terms/page.tsx");

for (const dashboard of ["individual", "organization", "seller", "admin"]) {
  assert.ok(registry.includes(`${dashboard}: [`), `${dashboard} navigation registry must exist`);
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
assert.match(authClient, /marketplaceAdministration\?: \{/s, "The client identity type must model the backend Marketplace administration claim");
assert.match(registry, /marketplaceAdministration\?\.active/, "Admin navigation must require active backend-resolved Marketplace administration authority");
assert.match(shell, /marketplaceAdministration\?\.active/, "Admin routes must require active backend-resolved Marketplace administration authority");
assert.doesNotMatch(shell, /user\?\.marketplacePermissions/, "Admin routes must not depend on the obsolete flattened permission claim");
assert.match(shell, /requiredPermission/, "Admin destination access must require its exact permission");

assert.match(pending, /Integration pending/, "Pending destinations must be clearly marked");
assert.doesNotMatch(pending, /apiFetch|fetch\(/, "Pending destinations must not call unimplemented APIs");
assert.match(accountHome, /id="individual-participation"/, "Account shell must expose the individual participation anchor");
assert.match(accountHome, /id="organisation-participation"/, "Account shell must expose the organisation participation anchor");
assert.match(accountCenterConfig, /account\.assetpass\.nexushubgroup\.co\.ke/, "Account Center must use the canonical origin by default");
assert.match(registry, /entry\("overview", "Marketplace dashboard", "Marketplace", "\/account"/, "The account navigation must describe the Marketplace dashboard");
assert.match(registry, /entry\("my-account", "My Account", "Account", ACCOUNT_CENTER_URL/, "Marketplace account navigation must link to Account Center");
assert.match(accountHome, /Your Marketplace/, "The /account route must present a Marketplace dashboard");
assert.match(accountHome, /Individual participation/, "Marketplace dashboard must retain individual participation controls");
assert.match(accountHome, /Organisation access/, "Marketplace dashboard must retain organisation representation information");
assert.match(accountHome, /id="organisation-management"/, "Marketplace dashboard must provide a dedicated organisation management anchor");
assert.match(accountHome, /Manage organisation access/, "Users with the required permission must have a direct path to organisation management");
assert.doesNotMatch(accountHome, /ACCOUNT_CENTER_URL|Account identity|Profile, password and sessions|AssetPass App access/, "Marketplace dashboard must not duplicate central account or App management");
assert.match(accountHome, /router\.replace\("\/sign-in"\)/, "Marketplace dashboard must redirect unauthenticated users to the canonical sign-in route");
assert.match(dashboardShell, /router\.replace\("\/sign-in"\)/, "Dashboard shell must use the canonical sign-in route");
assert.doesNotMatch(dashboardShell, /\/account\/sign-in/, "Dashboard shell must not generate legacy sign-in links");
assert.match(dashboardShell, /href=\{ACCOUNT_CENTER_URL\}/, "Authenticated Marketplace dashboards must expose My Account");
assert.match(publicHeader, /href=\{ACCOUNT_CENTER_URL\}/, "Public Marketplace navigation must expose My Account");
const signInRoute = read("../src/app/sign-in/page.tsx");
const legacySignInRoute = read("../src/app/account/sign-in/page.tsx");
assert.match(signInRoute, /AccountPage mode="sign-in"/, "Marketplace sign-in must remain on the Marketplace origin to establish its host-only session");
assert.match(publicHeader, /href="\/sign-in"/, "Public Marketplace sign-in links must use the clean /sign-in route");
assert.doesNotMatch(publicHeader, /\/account\/sign-in/, "Public Marketplace navigation must not expose the legacy account sign-in URL");
assert.match(legacySignInRoute, /permanentRedirect\("\/sign-in"\)/, "The legacy /account/sign-in route must permanently redirect to /sign-in");
assert.doesNotMatch(registrationForm, /href="\/account\/sign-in"/, "Registration journeys must link directly to canonical /sign-in");
assert.match(registrationForm, /href="\/sign-in"/, "Registration journeys must provide the canonical Marketplace sign-in route");
assert.match(accountPage, /https:\/\/app\.assetpass\.nexushubgroup\.co\.ke\/register/, "Registration fallback must use the canonical App origin");
assert.doesNotMatch(accountPage, /assetpass-app\.vercel\.app/, "Public registration links must not fall back to the retired Vercel hostname");
assert.doesNotMatch(organizationApplicationStatus, /Email verification is optional|If the organisation is approved/, "Organisation onboarding must not describe mailbox verification as optional or imply a generic approval gate");
assert.match(organizationApplicationStatus, /must verify this email address/, "Organisation application status must require representative mailbox verification");
assert.doesNotMatch(privacyPage, /pending internal review until approved/, "Privacy notice must not describe the superseded generic approval gate");
assert.match(termsPage, /required email verification/, "Marketplace terms must describe the required email verification activation gate");
assert.doesNotMatch(termsPage, /email verification is optional|pending internal Platform Administration review/, "Marketplace terms must not describe the superseded activation policy");
assert.doesNotMatch(registry, /\/account\/security/, "Marketplace must not retain a duplicate central security destination");
assert.match(legacySecurityRoute, /redirect\(ACCOUNT_CENTER_URL\)/, "legacy Marketplace security route must redirect to Account Center");
assert.equal(existsSync(new URL("../src/components/marketplace/account-security-form.tsx", import.meta.url)), false, "duplicate Marketplace password editor must be removed");

for (const route of [
  "../src/app/account/individual/[module]/page.tsx",
  "../src/app/account/organisations/[organizationId]/[module]/page.tsx",
  "../src/app/account/managed-listings/[module]/page.tsx",
  "../src/app/marketplace-admin/[module]/page.tsx",
]) {
  assert.ok(existsSync(new URL(route, import.meta.url)), `Reserved dashboard route must exist: ${route}`);
}

process.stdout.write("PASS: Marketplace four-experience navigation registry, authority gates and pending route shells are present.\n");
