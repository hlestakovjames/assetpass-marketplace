# Marketplace navigation readiness architecture

**Status:** Navigation and reserved-destination foundation implemented on Marketplace `main`; Marketplace Administrator identity-claim integration is being reconciled against backend `main`; operational modules remain gated or pending  
**Scope:** Authenticated Marketplace navigation for Individual Participant, Organisation Participant, Seller / Listing Manager and Marketplace Administrator  
**Excluded:** Redesign of public Marketplace discovery, listing/transaction business logic, backend permission grants, database changes and production deployment.

## 1. Decision

The Marketplace repository establishes the complete authenticated navigation and reserved destination structure before operational dashboard features are implemented. This prepares the frontend for the approved four-experience architecture without claiming that the Marketplace operational domain is live.

The existing public shopping/discovery experience remains intact. Its responsive public header and mobile category drawer are not replaced by the authenticated dashboard shell.

## 2. One Marketplace, four operational experiences

1. **Individual Participant** — personal Marketplace activity for a user with active Marketplace application entitlement.
2. **Organisation Participant** — organisation-principal activity for a human with a current effective Marketplace representative grant.
3. **Seller / Listing Manager** — delegated listing-management capacity within an individual or organisation principal. It is not a separate identity, account type or workspace.
4. **Marketplace Administrator** — separately appointed Marketplace-scoped authority. It is not a Platform Role, Global Administrator identity, or organisation governance role.

Marketplace remains a separate application and domain. The AssetPass App continues to have exactly three operating workspaces: Individual, Organisation and Platform. Marketplace does not become a fourth App workspace.

## 3. Navigation source of truth

`src/config/marketplace-navigation.ts` defines the route catalogue for all four experiences and the shared Marketplace dashboard. The `/account` route owns Marketplace participation and organisation-representation controls; central profile, password, security and session management belong exclusively to the standalone Account Center, reached through the `My Account` link. Each entry records a stable module key, label, group, route, readiness, summary and (where already defined) exact Marketplace permission key.

The shared `MarketplaceDashboardShell` renders the same registry on desktop and mobile. The public `MarketplaceHeader` remains responsible for public discovery navigation.

## 4. Access and visibility rules

| Experience | Navigation visibility / route gate |
|---|---|
| Marketplace dashboard | Any authenticated AssetPass identity; exposes Marketplace-specific individual participation and organisation representation. Central profile, password, security and session management are handled only by the standalone Account Center. |
| Individual Participant | Requires backend-resolved `applicationEntitlements.marketplace.active`. |
| Organisation Participant | Requires an effective `marketplaceOrganizationRepresentations` entry for the exact organisation ID. Organisation membership alone is insufficient. |
| Seller / Listing Manager | Requires a non-empty backend-resolved `marketplaceListingCapabilities` claim. This claim is not currently returned by the Marketplace mainline identity contract, so the experience remains hidden and direct routes are blocked. |
| Marketplace Administrator | Requires `marketplaceAdministration.active === true` and the exact requested permission in `marketplaceAdministration.permissions`. Backend `main` returns both `marketplaceAdministrator` (the separate appointment) and `marketplaceAdministration` (effective authority, including the protected Global Administrator grant). Marketplace frontend consumes this canonical nested claim; it does not infer authority from Platform roles or use a flattened legacy `marketplacePermissions` field. Production access remains gated until the backend migrations are applied and the matching backend deployment is verified. |

The `marketplaceAdministrator` and `marketplaceAdministration` properties are backend-resolved identity claims. `marketplaceAdministrator` describes the separate appointment; `marketplaceAdministration` describes effective authority and its exact Marketplace permission set. Global Administrator authority is explicitly resolved by the backend and is not inferred from the platform role label in the frontend. Seller access remains independently gated by the explicit `marketplaceListingCapabilities` claim. No unknown endpoint is called to populate either claim.

For Marketplace Administrator modules, navigation is filtered by the exact registered keys from backend Part 3:
- `marketplace.overview.view`
- `marketplace.listings.review`
- `marketplace.listings.moderate`
- `marketplace.participants.manage`
- `marketplace.trust.review`
- `marketplace.disputes.manage`
- `marketplace.policies.manage`
- `marketplace.analytics.view`
- `marketplace.settings.manage`

The audit and notification destinations remain reserved but hidden until their exact permission/recipient contracts exist.

## 5. Readiness states

| State | Navigation | Destination |
|---|---|---|
| Implemented | Link is interactive | Existing public discovery or Marketplace-specific participation and organisation-representation behavior only; central account management opens the standalone Account Center. |
| Pending | Visible as a non-interactive “Planned” item only when the user has the parent experience's required entitlement/capability | Static integration-pending page with no records or simulated actions |
| Unauthorized | Hidden or blocked based on backend-resolved entitlement, representation or exact permission | No protected child data-loading |

Pending pages do not issue API calls, create sample records, fabricate operational counts, or simulate business actions. Unknown module slugs return not-found.

## 6. Reserved destination inventory

### Individual Participant
Overview; Discover (reuses public search); Saved Listings; My Listings; Offers & Enquiries; My Purchases; Transactions; Activity History; Notifications; Marketplace Settings.

### Organisation Participant
Overview; Discover (reuses public search); Organisational Listings; Buying Activities; Selling Activities; Offers & Enquiries; Transactions; Representatives; Reports & Analytics; Activity History; Notifications; Marketplace Settings.

Organisation routes are scoped beneath `/account/organisations/{organizationId}`. The current identity response's effective representative grant is used only to determine whether the user may enter the reserved shell. Future data operations must revalidate organisation entitlement, representative scope, asset authority and action-specific permissions in the backend.

### Seller / Listing Manager
Overview; My Managed Listings; Create Listing; Drafts; Submitted Listings; Eligibility & Requirements; Listing Evidence; Offers & Enquiries; Listing Activity; Transactions; Notifications; Work Preferences.

These routes are nested under `/account/managed-listings` as a delegated operational view, not a separate identity or operating context. The selected principal and asset/listing scope must be explicit when the backend contracts are introduced.

### Marketplace Administrator
Overview; Listings Review; Listing Moderation; Eligibility & Compliance; Reports & Investigations; Appeals & Disputes; Accounts & Participation; Transactions Oversight; Policy Management; Categories & Configuration; Analytics & Reports; Audit & Activity; Notifications; Settings.

Only modules with a registered exact permission key appear in navigation. Audit and notification destinations are reserved but hidden pending their own contracts.

## 7. Shared shell and responsive behavior

The authenticated shell provides:
- Marketplace brand and application identity.
- Search entry point reusing public Marketplace search.
- Responsive desktop sidebar and mobile drawer.
- Current user identity and sign-out.
- Explicit current-capacity banner for individual, organisation, seller or admin experience.
- Shared route status and pending destination treatment.

The capacity banner is descriptive, not a local authority switch. The frontend does not introduce a new Marketplace workspace selector or mutate the App's selected context. The backend independently validates actor, principal, resource and action authority for every consequential request.

The public Marketplace header remains independently responsive and unchanged.

## 8. Shared presentation foundation

The existing Marketplace design system and public listing components remain the starting point. As feature work proceeds, reusable components should cover page headings, tables, filters, forms, detail panels, status/eligibility indicators, timelines, notifications, cases and action menus. Shared components must not combine participant and administrator data or own domain authorization.

## 9. Roadmap and integration boundary

The approved six-phase roadmap remains unchanged. The operational Marketplace domain belongs to Phase 4 after its normal dependency gates. This frontend structure does not implement listing lifecycle, eligibility evaluation, evidence storage, offers, enquiries, transactions, payments, agreements, fulfilment, moderation, disputes, appeals or Marketplace audit writes.

The current backend mainline does not provide the listing/offer/transaction APIs. Backend Marketplace permission and appointment work is on unmerged PRs and is not treated as deployed or available. The frontend only reserves their destinations and requires exact claims before rendering protected experiences.

## 10. Acceptance criteria

- [ ] Public discovery and its mobile navigation remain unchanged.
- [ ] The four authenticated experiences are represented in one route catalogue.
- [ ] Seller / Listing Manager is not modeled as a separate identity or workspace.
- [ ] Marketplace Administrator is not inferred from Platform roles or Global Administrator labels.
- [ ] Individual access requires active Marketplace entitlement.
- [ ] Organisation access requires an effective representative grant for the exact organisation ID.
- [ ] Seller access requires an explicit backend listing-capability claim.
- [ ] Admin access requires `marketplaceAdministration.active` and the exact Marketplace permission for each module.
- [ ] Global Administrator Marketplace authority is accepted only through the backend-resolved `marketplaceAdministration` claim, never by frontend role-name inference.
- [ ] Marketplace Administrator appointment metadata remains distinct from effective Marketplace administration permissions.
- [ ] Pending entries are non-interactive and reserved routes show no fabricated data/actions.
- [ ] Unknown slugs return not-found.
- [ ] `/account` is a Marketplace dashboard and contains no duplicate central profile, password, security, session or App-access management.
- [ ] Marketplace opt-in/opt-out and organisation participation controls remain available from `/account`.
- [ ] `My Account` links to the standalone Account Center from the authenticated Marketplace shell.
- [ ] README and integration documentation describe the implementation boundary accurately.
- [ ] Typecheck, lint, production build, navigation contract test and BFF proxy security test pass.
