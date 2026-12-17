# Marketplace frontend integration preparation

**Status:** Phase 1 shared authentication, Marketplace-native registration and read-only location-reference integration are present on Marketplace/backend main. Live listing/transaction domain integration remains preparation only.

This document defines the boundary between the standalone AssetPass Marketplace frontend and the wider AssetPass platform. Proposed Marketplace-domain contracts remain proposals for review with the owning backend/domain teams. Existing shared-platform contracts are identified explicitly where already implemented; in particular, the read-only Locations endpoints documented in Section 12 are existing backend routes consumed by the Marketplace location filter.

## 1. Scope and non-goals

In scope:
- frontend/backend responsibility boundaries;
- public and protected route expectations;
- shared identity, authentication/session integration and organisation participation context;
- authorization and delegated seller authority;
- listing, enquiry, offer, transaction, payment, agreement, fulfilment and transfer boundaries;
- public-data and media exposure rules;
- frontend state/error expectations;
- proposed integration sequence and acceptance checks.

Out of scope:
- Marketplace listing/transaction domain API implementation or backend changes beyond the approved shared-platform contracts;
- database access or schema migrations;
- live listing creation, verification, moderation or publication;
- enquiries, offers, transactions or payment processing;
- ownership/custody changes, asset transfer or production deployment.

All current sample content remains demonstration data until a reviewed contract and approved integration are implemented.

## 2. Domain ownership and system boundaries

| Capability / record | Authoritative owner | Marketplace frontend responsibility |
|---|---|---|
| Marketplace listing and listing status | Marketplace domain | Render public-safe listing data; later submit permitted listing commands through Marketplace APIs |
| Search, category and provider discovery | Marketplace domain | Search and present approved discovery results |
| Canonical asset identity and asset lifecycle | Asset domain | Display only fields explicitly released for Marketplace use |
| Legal ownership and custody | Asset domain | Display approved claims/status; never infer or mutate ownership/custody |
| Seller identity and delegated organisation authority | Identity / Organisation Governance domain | Present verified actor context and authority outcomes returned by the platform |
| Enquiries, offers and transaction coordination | Marketplace domain | Render state and submit authorized commands after integration |
| Payment records and provider callbacks | Financial / Payments domain | Display authoritative payment state; never treat payment as proof of transfer |
| Agreements and signatures/status | Agreement domain | Present agreement workflow and authoritative status |
| Delivery, collection and handover | Fulfilment domain | Present progress and next permitted actions |
| Moderation, reporting, policy and oversight | Platform Administration | Present public reporting routes and moderation outcomes that are explicitly public |
| Authentication and sessions | Shared identity/authentication platform | Consume approved session/client contract; do not create a separate Marketplace identity system |

The Marketplace may coordinate a commercial journey, but it must not become the system of record for asset ownership, custody, payment settlement, agreements, fulfilment or organisation authority.

## 3. Identity, access and route classes

### Public routes

Public visitors should be able to:
- browse published listings and their public details;
- browse categories, services and public provider profiles;
- read participation, trust, listing-status and seller-authority guidance;
- use public search and filters.

Public pages must not require an account merely to discover available content.

### Protected participant actions

Authentication may be required for actions such as submitting an enquiry, making an offer, managing a listing, or viewing private transaction information. The exact action-to-permission matrix must be agreed with backend and governance owners before wiring controls.

An authenticated person does not need to activate a separate Individual Workspace merely to participate in permitted Marketplace actions. Workspace navigation is not an authorization grant.


### Phase 1 — shared authentication integration

The Marketplace sign-in and registration experiences use the same AssetPass backend identity service as the authenticated App. Marketplace has its own product-specific registration UI, but it does not create a separate Marketplace user table, password store or independent credential system.

- Public Marketplace discovery remains available without signing in.
- Protected participant actions require a valid authenticated session and the relevant Marketplace entitlement/permission.
- Marketplace sign-in uses the shared backend login, CSRF bootstrap, refresh, logout and current-identity contracts.
- Marketplace owns its registration presentation at `/account/register` and its organisation-application/status journey. The backend derives App versus Marketplace registration source from the validated browser Origin; the client cannot choose the channel.
- Marketplace individual registration creates or links the same central identity and grants Marketplace access under the Marketplace policy; it does not silently grant App entitlement.
- Organisation-first Marketplace application remains account-free during application submission. Representative mailbox verification, organisation review, evidence assessment, approval and later account claim/linking are separate controls. Mailbox verification is not legal-entity or representative-authority verification.
- The Marketplace Next.js server exposes a same-origin BFF proxy for the approved `/api/v1/*` backend contract. The BFF validates the exact public origin and forwards it to the backend trusted-origin guard.
- Refresh cookies remain host-only, HttpOnly, Secure in production, SameSite=Lax and scoped to the auth path. The App and Marketplace have independent session families for the same central identity; this does not claim cross-application single sign-on.
- Access tokens remain in memory. Refresh tokens are never written to browser storage.
- Password recovery and signed-in password change use the shared backend account-security service and cannot bypass account approval/status.

The detailed BFF, cookie, CSRF, session and environment contract is maintained in the [Shared Browser Authentication Architecture](https://github.com/hlestakovjames/assetpass-docs/blob/main/identity/shared-browser-authentication-architecture.md).

### Organisation context

When acting for an organisation, the user must select or otherwise establish the organisation context using the platform-approved identity/governance contract. The backend must validate:
- the user's current membership/relationship;
- the specific organisation;
- the action being requested;
- the user's current delegated authority and its scope;
- expiry, revocation and relevant approval requirements.

Membership, employment, custody, possession, account linkage, workspace access or general administration alone does not establish authority to sell an asset.

## 4. Seller authority and asset safeguards

A seller must be the current legal owner or hold explicit, current delegated authority covering the requested listing and sale.

Authority must be validated by the authoritative backend at least:
1. when a listing is submitted for publication;
2. before consequential offer/transaction progression;
3. again when ownership, authority, expiry or revocation changes may affect the listing.

A failed, expired, revoked or superseded authority check must prevent the affected consequential action and may require the listing to be restricted, suspended or unpublished according to Marketplace policy.

A listing is an offer to transact, not a canonical asset record. Neither a listing nor an accepted offer transfers ownership or custody. Payment completion is not proof of transfer.

The Marketplace must never directly write to Asset domain ownership or custody records. A future transfer flow must invoke an authoritative, atomic Asset-domain operation only after all required checks, agreement/payment/fulfilment prerequisites and recipient acknowledgement have been satisfied. The Asset domain remains responsible for the authoritative transfer result.

## 5. Proposed frontend contract surface

The following are conceptual resources, not existing endpoint names. Backend owners must confirm actual routes, methods, payloads, identifiers, pagination and versioning before implementation.

| Conceptual resource | Read / command intent | Contract owner |
|---|---|---|
| Public listing search and listing detail | Read published, public-safe listing projections | Marketplace |
| Public categories, services and providers | Read approved discovery projections | Marketplace / relevant service directory |
| Participant identity context | Read current authenticated actor and available context | Identity |
| Organisation authority context | Read eligible organisations and action-specific authority outcomes | Organisation Governance |
| Listing management | Create/update/submit/withdraw listing commands | Marketplace, with Asset and Governance checks |
| Enquiry | Create and read participant-authorized enquiries | Marketplace |
| Offer | Create, revise, accept, reject or withdraw offers subject to policy | Marketplace |
| Transaction summary | Read authorized transaction state and permitted next actions | Marketplace |
| Payment status | Read payment state and references safe for the current actor | Financial / Payments |
| Agreement | Read agreement and submit permitted agreement actions | Agreement |
| Fulfilment | Read and update permitted delivery/handover steps | Fulfilment |
| Ownership/custody transfer | Request authoritative transfer after prerequisite validation | Asset domain |

### Contract requirements

Every contract should specify:
- stable resource identifiers and relationship semantics;
- actor and organisation context where relevant;
- required permission/authority checks performed server-side;
- validation errors in a consistent machine-readable shape;
- pagination, filtering, sorting and search behavior;
- idempotency for retryable consequential commands;
- concurrency/version handling for state transitions;
- timestamps, timezone and currency conventions;
- audit/event behavior and correlation identifiers;
- data classification and field-level exposure;
- API versioning and backward-compatibility policy.

The frontend must not treat a hidden button or client-side role flag as authorization. The backend must independently authorize every consequential request.

## 6. Public data and private evidence

Use an explicit allowlist for public listing fields. A candidate public projection may include:
- listing identifier and public title;
- approved category and description;
- approved photographs/media;
- broad location only where publication is authorized;
- asking price or price guidance only where the seller has elected to publish it;
- listing status and publication dates where policy permits;
- approved seller display name/type and public profile link.

Never expose through public listing responses or public media:
- passport, national ID or other identity-document images/numbers;
- private seller contact details;
- private ownership, acquisition or custody evidence;
- exact storage/location coordinates or security-sensitive facility details;
- internal valuation, cost basis or confidential financial information;
- internal risk flags, moderation notes, audit logs or staff-only comments;
- private organisation records or authority evidence;
- payment credentials, provider secrets or private transaction documents.

Private evidence must use a protected storage/access path with authorization checks, short-lived access where appropriate, auditability and retention rules agreed by the owning domain. Do not place private evidence URLs in public HTML, metadata, JSON-LD, analytics events or client logs.

## 7. Frontend state and error contract

Every API-backed view should define loading, success, empty, partial and failure states. Do not show sample content as though it were live data.

| Condition | Expected frontend behavior |
|---|---|
| Loading | Show a stable skeleton/progress state without implying availability |
| Empty search/category | Explain that no matching published results were returned; offer filter reset |
| Unpublished or unavailable listing | Show a safe unavailable state; do not reveal private moderation reasons |
| Unauthenticated | Preserve intended destination where safe and request approved sign-in flow |
| Authenticated but unauthorized | Explain that the action is not permitted; do not infer missing authority |
| Authority expired/revoked | Stop the action and refresh authoritative context |
| Validation failure | Map field-level errors without discarding safe user input |
| Conflict / stale state | Refresh resource state and require explicit user confirmation before retry |
| Rate limited | Respect server retry guidance and prevent repeated submissions |
| Network/server failure | Show retry guidance; do not fabricate a successful state |
| Payment pending/failed | Display the authoritative payment state; do not mark the transaction transferred |
| Transfer pending/failed | Display Asset-domain outcome; never optimistically mark ownership/custody changed |

For consequential commands, use server-confirmed state, idempotency keys where supported, and explicit confirmation for irreversible actions. Avoid optimistic UI that suggests a legal, financial or custody transition has completed before the authoritative domain confirms it.

## 8. Proposed integration sequence

Integration is a separate future authorization and should proceed in reviewed increments:

1. **Contract alignment:** backend/domain owners approve resource contracts, ownership, error format, versioning and data allowlists.
2. **Environment and security design:** confirm development API origins, CORS, secrets handling, session mechanism, cookie/token policy and route protection. Do not commit secrets.
3. **Public read-only discovery:** connect published listing/category/service/provider projections; preserve public access and remove/clearly isolate demo fixtures.
4. **Identity context:** Phase 1 shared authentication, Marketplace registration, email verification and the same-origin BFF are integrated on Marketplace `main`. The owner has confirmed successful Marketplace verification-email delivery, activation and login. Continue cross-application session checks, then integrate action-specific actor and organisation authority only against approved contracts.
5. **Organisation authority:** integrate organisation context and action-specific delegated authority outcomes.
6. **Listing management:** add authorized listing commands with server-side validation, audit and publication safeguards.
7. **Enquiries and offers:** implement participant-scoped commands and state transitions.
8. **Agreement, payment and fulfilment:** integrate each owning domain's authoritative status and permitted actions; payment is not transfer.
9. **Asset transfer boundary:** only after explicit cross-domain design approval, invoke Asset domain transfer and reconcile its authoritative result.
10. **Operational readiness:** complete security/privacy review, automated tests, monitoring, accessibility/mobile checks and staged deployment approval.

Do not skip ahead or bundle ownership transfer into a generic Marketplace transaction endpoint.

## 9. Contract fixtures and acceptance plan

Before API wiring, maintain mock fixtures that cover:
- public listing with complete and optional fields;
- unpublished/withdrawn listing;
- individual seller and organisation seller display projections;
- organisation user with valid, insufficient, expired and revoked authority;
- enquiry and offer state transitions;
- payment pending, successful and failed states;
- agreement pending/signed/declined states;
- fulfilment pending/completed/failed states;
- transfer accepted/rejected/pending outcomes;
- validation, unauthorized, forbidden, conflict, rate-limit and server errors.

Acceptance checks for the future integration:
- public discovery works without authentication;
- public payloads contain only allowlisted fields;
- no private evidence is accessible from public routes;
- every consequential action is independently authorized server-side;
- organisation authority is action-specific, current and revocable;
- listing/offer/payment states never falsely imply ownership transfer;
- only Asset domain can confirm canonical ownership/custody changes;
- retries do not duplicate consequential operations;
- loading, empty, error and stale-state paths are tested;
- keyboard, screen-reader and mobile navigation behavior remains usable.

## 10. Decisions required before implementation

The following require explicit agreement from the relevant platform owners:
- canonical API base URL(s), endpoint paths and versioning;
- action-specific actor, organisation representation and delegated-authority response contracts (shared Phase 1 authentication, registration and sign-in/sign-out are integrated; consequential organisation actions still require their own backend policy and contracts);
- actor, organisation and delegated-authority response contracts;
- exact permission matrix for listing, enquiry, offer and transaction actions;
- public listing field/media allowlist and location precision;
- listing moderation and status transition policy;
- idempotency and concurrency strategy;
- payment, agreement and fulfilment orchestration;
- Asset-domain transfer preconditions and recipient acknowledgement;
- evidence storage, access, audit and retention policy;
- legal/compliance approval for any escrow, custody of funds or regulated settlement service.

**Implementation gate:** Phase 1 shared identity, Marketplace registration, verification and sign-in are integrated on Marketplace `main` and use the shared backend identity contract through the same-origin BFF. The owner has confirmed that production verification emails are delivered and that activation and login work. Production deployment configuration is in place; keep backend origins server-only and ensure backend `TRUSTED_ORIGINS` contains the exact App and Marketplace origins. The backend uses a trusted request Origin for password-reset email return links; otherwise it falls back to canonical `APP_ORIGIN`. Continue browser-level checks for session restoration, refresh rotation, logout, password recovery and cross-application host-only sessions. Marketplace listing, transaction, payment, agreement, fulfilment and canonical asset integrations remain separate future work. Organisation participation and representative authority use the existing identity and organisation-governance contracts; they do not create listing or transaction authority.


## 11. Phase 1 shared authentication integration status

Marketplace shared authentication and registration are integrated in the current `main` branch. The historical development-branch PR and preview checkpoints are superseded by the current mainline; production email verification and Marketplace login have since been confirmed by the owner. This section records current behavior rather than treating the earlier preview as the production release gate.

### Shared identity behavior

- Marketplace `/sign-in`, `/account/register`, `/verify-email`, `/reset-password` and the Marketplace dashboard at `/account` use the central AssetPass backend through the same-origin `/api/v1/*` BFF. The legacy `/account/sign-in` route redirects to `/sign-in`; `/account/security` redirects to the standalone Account Center.
- Access tokens remain in memory; refresh credentials use host-only HttpOnly cookies and CSRF protection. The App and Marketplace do not share browser cookies across origins; each has its own same-origin BFF session for the same central identity.
- Marketplace provides its own registration journey while creating or linking the shared central identity. Individual registration grants Marketplace entitlement after email verification; organisation registration submits an account-free application and verifies the named representative's mailbox. App and Marketplace entitlements and browser sessions remain separate.
- Email verification is required for individual and organisation registration. Successful mailbox verification is the routine activation gate; there is no second generic administrator approval. Legal-existence assurance, organisation membership and representative authority remain separate controls.
- Password-reset email return links use the request Origin only when it exactly matches backend `TRUSTED_ORIGINS`; otherwise the backend uses canonical `APP_ORIGIN`.
- Login does not establish Marketplace participant entitlement, seller authority, buyer authority or organization representation. Those are separate policy and authorization decisions.

### Deployment configuration and remaining acceptance checks

- Production Marketplace configuration includes the server-only BFF backend origin, exact public Marketplace origin and canonical App/Account Center links.

- Backend `APP_ORIGIN` remains the canonical App origin; `TRUSTED_ORIGINS` must contain the exact App and Marketplace origins. Production origins must use HTTPS.
- Remaining browser acceptance: session restoration, refresh rotation, logout, CSRF rejection, password recovery return-origin behavior and independent App/Marketplace host-only sessions.

The earlier statement that this code existed only on development branches is obsolete. The shared identity and Marketplace registration foundation is now on `main`; production email verification, activation and Marketplace login have been owner-confirmed.

## 12. Public Marketplace commerce experience

The public Marketplace should use familiar asset-commerce discovery patterns while preserving AssetPass domain safeguards. This is a presentation and usability direction; it does not authorize listing, transaction, payment or transfer backend work.

### Experience principles

- Keep a prominent, accessible asset search in the global Marketplace header, with a compact category/navigation row directly below it.
- Make the home page catalogue-led: category discovery, featured asset previews and clear routes into the catalogue should take priority over generic corporate messaging.
- Present results in scan-friendly asset cards with category, public location, price/acquisition terms and condition where those fields are approved for public display.
- Provide category, location, condition and sort controls on the search experience. Until the Marketplace search API is approved and integrated, these controls operate only on the explicitly labelled local demonstration dataset.
- Give each listing a focused detail page with imagery/visual presentation, category, location, indicative terms, condition and clear verification context.
- Keep services and provider discovery available as supporting Marketplace capabilities, but visually subordinate them to asset discovery on the public home page.
- Keep all key navigation, search and filtering usable on narrow mobile screens and with keyboard navigation.

### Trust and content constraints

- Never represent illustrative records, seller identities, conditions, prices, locations or availability as live or verified facts.
- Retain visible demonstration-data disclosures until public listing projections are connected to the authoritative Marketplace domain.
- Do not invent ratings, stock counts, seller verification badges, discounts, shipping promises or checkout availability.
- A listing is not proof of legal ownership, custody, seller authority or a completed transfer.
- Do not enable enquiry, offer, cart, checkout, payment or transfer controls until their action-specific authorization and owning-domain contracts are approved and implemented.
- The visual language may resemble a professional shopping marketplace, but the commercial journey must remain appropriate for high-value and organization-owned assets, including inspection, approval, negotiation or formal transfer where required.

### Current frontend implementation boundary

The commerce-first header, public homepage, category directory/detail pages, search/filter presentation, asset listing cards and detail-page presentation are frontend experience improvements. The current local data remains demonstration-only. No Marketplace backend, database schema, live inventory, seller-verification, payment, transaction or Asset-domain transfer capability is created by this UI work.


### Backend-backed public location discovery — implemented

Marketplace PR [#31](https://github.com/hlestakovjames/assetpass-marketplace/pull/31) merged the location dropdown integration. The shared backend already provides a public, read-only location reference API through the Locations module:

- `GET /api/v1/locations/countries` — verified countries.
- `GET /api/v1/locations/countries/:countryCode/regions` — verified administrative regions (Kenyan counties are represented as regions with `regionType: county`).
- `GET /api/v1/locations/regions/:regionId/cities` — verified cities in a selected region.
- `GET /api/v1/locations/countries/:countryCode/cities` — verified country-level cities without a region.

The Marketplace search location dropdown consumes `GET /api/v1/locations/countries/KE/regions` through its same-origin `/api/v1/*` BFF; it does not maintain a second list of county/city values. The client accepts only verified records whose country code is `KE`. The dropdown includes loading, empty and unavailable states and does not silently substitute hard-coded locations. The selected region name currently filters the illustrative listing dataset by displayed location name; this does not make the dataset live or imply that Marketplace listing search is integrated. A later live listing-search contract should use the stable region ID and canonical listing location projection. City selection is not yet wired into the Marketplace search UI.

## Authenticated four-experience navigation readiness

The Marketplace frontend now reserves the authenticated route structure for Individual Participant, Organisation Participant, Seller / Listing Manager and Marketplace Administrator. This is navigation and destination scaffolding only; it does not change the public discovery contract or assert that listing/transaction APIs exist.

- Individual Participant routes require the active Marketplace application entitlement returned by the shared identity service.
- Organisation Participant routes require an effective Marketplace representative grant for the requested organisation ID.
- Seller / Listing Manager routes remain hidden until the backend returns explicit resource-scoped listing capabilities. Seller capacity is delegated and is not a separate identity.
- Marketplace Administrator routes require `marketplaceAdministration.active` and the exact Marketplace-scoped permission for each module. Backend identity resolution supplies `marketplaceAdministrator` (appointment details) and `marketplaceAdministration` (effective authority). The frontend never infers this from Platform role names.
- Pending destinations issue no speculative API calls and show no fabricated records or actions.
- Unknown module slugs return not-found.

Backend `main` exposes `marketplaceAdministrator` and `marketplaceAdministration` through identity resolution. The Marketplace client consumes the nested `marketplaceAdministration.permissions` list and requires `active === true` for each protected admin route. Seller/listing capability claims remain unavailable and their routes stay hidden. Do not add a frontend workaround that calls an unapproved endpoint or treats an App Platform permission as Marketplace authority. Production admin access remains gated until the backend migration and matching deployment are verified.

See [Navigation Readiness Architecture](../navigation-readiness-architecture.md) for the complete route inventory, readiness rules and integration boundaries.
