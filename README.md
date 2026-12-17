# AssetPass Marketplace

Standalone Marketplace frontend for the AssetPass ecosystem.

## Current foundation

This repository provides a dedicated, mobile-first Next.js Marketplace experience for public discovery across asset listings, services and providers, with category navigation, search, trust guidance and participant pathways.

## Stack

- Next.js App Router
- React 19
- TypeScript
- Tailwind CSS 4
- Lucide icons

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Run only one AssetPass frontend locally at a time; the App and Marketplace use the same preferred development port, so stop the other frontend before starting the one you are testing. The BFF smoke test uses separate isolated ports (3102 and 3103) and does not change the frontend development port.

Quality checks:

```bash
npm run typecheck
npm run lint
npm run build
```

The Marketplace CI also runs `npm run test:proxy`, which starts the Next.js BFF and a disposable mock backend to verify same-origin proxy forwarding, CSRF/header preservation, independent refresh and CSRF cookies, rejection of untrusted Origin/Host values, and the one-megabyte request-body limit. This is a BFF contract/security smoke test; it does not replace the final browser journey against the deployed shared backend.

## Routes in this phase

- Marketplace homepage, search, category directory/details and listing details.
- Service directory/details and provider directory/profiles.
- Participation overview, individual and organisation pathways, and getting-started guide.
- Trust guidance for listing statuses, seller authority and reporting.
- Marketplace authentication uses `/sign-in` and `/account/register`; the legacy `/account/sign-in` URL permanently redirects to `/sign-in`. The `/account` route is the Marketplace dashboard for individual participation and organisation representation. Central profile, password, security and session management live exclusively in the standalone Account Center; the authenticated shell exposes it through `My Account`. The legacy `/account/security` route redirects to the standalone Account Center.
- Information pages: `/about`, `/help`, `/terms` and `/privacy`.

Marketplace sign-in at `/sign-in`, session restoration, refresh and logout use the shared AssetPass backend identity contract through the same-origin BFF. The Marketplace retains its own host-only browser session for the same central AssetPass identity; it does not share cookies with the App or Account Center origins. Central profile, password, security and session management belong exclusively to the standalone Account Center. The Marketplace dashboard at `/account` contains Marketplace-specific participation and organisation-representation controls; `My Account` opens the separate Account Center. Marketplace provides its own registration journey while creating or linking only the shared central identity: individual registration grants the Marketplace entitlement and requires mailbox verification before protected account access; organisation registration is account-free and submits an organisation application with separate representative mailbox verification. Existing AssetPass identities should sign in and explicitly opt into Marketplace rather than create a duplicate identity. Public discovery remains available without signing in. Cross-application browser validation against the deployed backend remains a release gate.

The About and Help Centre pages describe the product's current purpose and preview status. Terms and Privacy are explicitly interim informational pages, not final legally reviewed documents. Final legal terms, privacy disclosures, data-controller contact details and operational support processes remain outstanding compliance actions. Keep live Marketplace transactions and any additional processing gated until the required legal and operational approvals are complete; the existing registration and verification journey already processes personal data and must remain covered by appropriate notices and safeguards.

## Important implementation boundaries

This is the Marketplace frontend mainline, with the Phase 1 shared-identity authentication and Marketplace participation foundation integrated. Marketplace listing, transaction, payment, agreement, fulfilment and canonical asset integrations remain unimplemented and belong to later approved phases.

- Marketplace owns listing presentation and, in the target architecture, listing lifecycle, discovery, enquiries, offers and transaction coordination.
- The Asset domain remains authoritative for canonical asset identity, legal ownership, custody and lifecycle.
- Financial services own payment records and provider interactions.
- Agreements own agreement records and status.
- Fulfilment owns delivery and handover progress.
- Organisation governance determines whether a participant has authority to act for an organisation.
- Platform Administration owns Marketplace moderation, policy, oversight and analytics.

A listing is an offer to transact, not the asset record. A listing or accepted offer does not itself transfer ownership or custody. Payment status is not proof of asset transfer. The Marketplace frontend must never independently imply or perform a canonical ownership/custody transfer.

## Demonstration data

Featured cards are illustrative UI examples only. They are not live AssetPass records, verified sellers, available inventory or current offers. Replace them with API-backed data only after the relevant backend contracts and integration plan are approved.

## Integration preparation

The frontend/backend boundary, domain ownership, public/private data rules, identity and organisation authority expectations, conceptual API contract surface, error states, mock-fixture plan, and proposed future integration sequence are documented in [Marketplace frontend integration preparation](docs/integration/marketplace-frontend-contracts.md). The document remains authoritative for Marketplace domain integrations. Phase 1 shared authentication is separately approved and described in the authentication section of this contract. Listing, transaction, payment and ownership/custody integration still require their own approved contracts and implementation work.

## Deployment

Canonical production application domains are:
- Public website: `https://assetpass.nexushubgroup.co.ke`
- Authenticated AssetPass App: `https://app.assetpass.nexushubgroup.co.ke`
- Marketplace: `https://marketplace.assetpass.nexushubgroup.co.ke`

For each Marketplace deployment, configure server-only `ASSET_PASS_BACKEND_ORIGIN` (the internal backend origin; keep it server-side and never expose the backend hostname in public pages, browser bundles, metadata or public documentation) and `ASSET_PASS_PUBLIC_ORIGIN` (the exact Marketplace origin), plus `NEXT_PUBLIC_ASSETPASS_APP_ORIGIN` for the canonical registration link and `NEXT_PUBLIC_ASSETPASS_ACCOUNT_ORIGIN` for My Account navigation. The canonical Account Center host is `https://account.assetpass.nexushubgroup.co.ke`. The backend `APP_ORIGIN` should remain the canonical App origin, while backend `TRUSTED_ORIGINS` must include both the exact App and Marketplace origins. Password-reset requests forward the Marketplace `Origin`; the backend uses it only when it exactly matches a trusted origin, so the reset email returns to the correct host. Configure these values in the Vercel environment for the intended deployment; missing production BFF origins intentionally return 503. The public App origin may be used in browser-facing links; backend origin configuration must remain server-only.
## Registration activation policy — owner-approved and integrated

Marketplace uses the shared central AssetPass identity. Individual registration requires email verification before protected account access; successful verification is the single routine account-activation gate, with no second generic Platform Administration approval. Organisation registration retains its type-first, step-by-step application journey and requires representative mailbox verification before activation. Legal-existence assurance, representative authority, membership and role grants remain separate domain controls and are not a generic account-activation approval gate. Public Marketplace discovery remains available without signing in. Marketplace email verification and login have been confirmed end-to-end; any remaining cross-application browser journey is still a release check.

Existing unverified accounts are not forcibly locked out before their separate impact review.

## Phase 1 Marketplace registration and verification — integrated

The current registration journey is implemented in this repository's Marketplace registration form and uses the shared backend identity and organisation-onboarding services.

- Individual registration collects the Marketplace-specific terms, privacy acknowledgement and participation consent, creates the central AssetPass identity with Marketplace entitlement, and sends a verification email. Protected account access remains unavailable until the registering person's email is verified.
- Organisation registration preserves the existing type-first, step-by-step application flow. It records the official organisation contact email separately from the named representative's account email, submits the application without creating a personal account, and sends verification to the representative. Verification completes the representative mailbox check and enables the application to proceed through the activation path. It does not certify legal existence or representative authority; those remain separate, action-specific controls where required.
- When the named representative later creates a central AssetPass identity with the same name and email, the backend reuses the verified organisation-representative mailbox proof rather than requiring a duplicate verification link.
- The backend derives the registration channel from the trusted browser Origin. The client cannot choose which application's entitlement is granted.
- Existing AssetPass identities should sign in and explicitly opt into Marketplace rather than create a duplicate identity. Marketplace and App retain independent entitlements and separate host-only sessions while sharing one central identity and verification state.

The backend requires the exact Marketplace origin in `TRUSTED_ORIGINS`; configure `MARKETPLACE_ORIGIN` when more than one non-App origin is trusted. Production sender/domain configuration is in place and the owner has confirmed successful verification-email delivery and activation. Continue to treat any unverified cross-application browser journeys as release checks.

## Marketplace participation controls — integrated

The Marketplace dashboard at `/account` distinguishes successful authentication from individual Marketplace entitlement. It requires explicit terms acceptance and a participation acknowledgement before individual opt-in, provides a separate opt-out action, and displays current organisation representation grants. Users whose organisation permissions allow it can manage organisation participation and representative grants through the dedicated controls. Public discovery remains available without authentication. Client state is presentation only; participant and represented-organisation authorization remain backend-enforced. These capabilities are present in Marketplace mainline; production verification of every organisation representative and revocation scenario remains a release-test responsibility.


## Marketplace shopping experience

The public Marketplace is designed as an asset-commerce and discovery experience rather than a general corporate landing page. The global header keeps search prominent and provides category navigation; the catalogue supports category, location and condition filters, and asset detail pages present price/terms, location, condition and listing context in a scan-friendly layout. Services and providers remain discoverable as supporting capabilities.

The current featured assets and listing details are explicitly illustrative interface previews. They are not live inventory, verified sellers, active offers or confirmed prices. Do not remove these disclosures or present sample records as live listings. Search, sorting and listing-result filters still operate on the local demonstration dataset only. The location dropdown options are now loaded from the backend's verified Kenyan administrative-region reference data through the same-origin BFF; selecting a region filters only the illustrative local records by their displayed location name. This does not connect live listing search or make sample inventory live. Live listing publication, seller verification, enquiry, offer, payment and transfer workflows remain gated on their approved backend/domain integrations.

## Four-experience dashboard navigation readiness

The authenticated Marketplace now has a central route catalogue at `src/config/marketplace-navigation.ts` for Individual Participant, Organisation Participant, Seller / Listing Manager and Marketplace Administrator, plus the Marketplace dashboard and its outbound Account Center link. The authenticated `MarketplaceDashboardShell` provides responsive desktop navigation and a mobile drawer. The public shopping/discovery header and its mobile category navigation remain unchanged.

The route catalogue is structural readiness, not operational feature delivery:
- Individual Participant navigation requires the backend-resolved active Marketplace entitlement.
- Organisation Participant navigation requires an effective Marketplace representative grant for the exact organisation.
- Seller / Listing Manager navigation requires explicit backend listing-capability claims; it is a delegated capacity, not a separate identity or workspace.
- Marketplace Administrator navigation requires the exact Marketplace-scoped permission for each module. It is not inferred from Platform roles or Global Administrator labels.

Backend `main` exposes `marketplaceAdministrator` and `marketplaceAdministration` through identity resolution. The Marketplace frontend consumes `marketplaceAdministration.active` and the exact `marketplaceAdministration.permissions` keys for administrator navigation and route gating; it does not infer authority from Platform roles. Seller / Listing Manager remains hidden because the backend has not yet supplied `marketplaceListingCapabilities`. Production administrator access remains gated until the required backend migration and matching deployment are verified. No unknown API is called to populate either claim.

Known pending destinations display a static integration-pending shell with no fabricated records, simulated actions or speculative API calls. Listing, eligibility, evidence, offers, enquiries, transactions, payment, agreement, fulfilment, moderation and appeals remain unimplemented until their Phase 4 backend contracts and roadmap gates are approved. See [Navigation Readiness Architecture](docs/navigation-readiness-architecture.md) and the [Four-Dashboard Architecture](https://github.com/hlestakovjames/assetpass-docs/blob/main/marketplace/four-dashboard-architecture-and-functional-specification.md) in the documentation repository.

## Browser CSRF recovery

The Marketplace authentication client coalesces concurrent CSRF bootstrap requests. If a state-changing request or refresh-token rotation receives the backend's exact `Invalid CSRF token.` rejection, it re-reads the same-origin CSRF token and retries once. Other authorization failures are not retried. The backend's Origin validation and cookie/header equality checks remain mandatory, and the Marketplace BFF continues forwarding browser cookies and CSRF headers to the backend.
