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
npm run dev -- -p 3002
```

Open http://localhost:3002.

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
- Shared identity account routes: `/account/sign-in`, `/account/register`, `/account`, `/account/security`, `/account/forgot-password` and `/reset-password`.
- Information pages: `/about`, `/help`, `/terms` and `/privacy`.

Marketplace sign-in, session restoration, refresh, logout, password recovery and signed-in password change are implemented against the shared AssetPass backend identity contract through the same-origin BFF on `development/architecture-alignment` (PR #15). The Marketplace account uses its own host-only browser session for the same central AssetPass identity; it does not share cookies with the App origin. Registration redirects to the canonical AssetPass App registration journey; Marketplace does not maintain a reduced duplicate registration form. Public discovery remains available without signing in. The merged Marketplace authentication commit passed its Vercel preview build. Live browser validation against the deployed backend remains pending exact Vercel origin configuration, backend `TRUSTED_ORIGINS` configuration and end-to-end session/email checks.

The About and Help Centre pages describe the product's current purpose and preview status. Terms and Privacy are explicitly interim informational pages, not final legally reviewed documents. Final legal terms, privacy disclosures, data-controller contact details and operational support processes must be approved before live services or personal-data processing begin.

## Important implementation boundaries

This is a frontend foundation with Phase 1 shared authentication code integrated on the development branch. Marketplace listing, transaction, payment, agreement, fulfilment and canonical asset integrations remain unimplemented and belong to later approved phases.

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

For each deployment, configure server-only `ASSET_PASS_BACKEND_ORIGIN` (HTTPS backend origin in production) and `ASSET_PASS_PUBLIC_ORIGIN` (the exact Marketplace origin), plus `NEXT_PUBLIC_ASSETPASS_APP_ORIGIN` for the canonical registration link. The backend `APP_ORIGIN` should remain the canonical App origin, while backend `TRUSTED_ORIGINS` must include both the exact App and Marketplace origins. Password-reset requests forward the Marketplace `Origin`; the backend uses it only when it exactly matches a trusted origin, so the reset email returns to the correct host. Configure these values in the Vercel environment for the intended deployment; missing production BFF origins intentionally return 503. Do not hardcode a future custom domain.
## Registration activation policy — owner-approved, implementation in progress

Marketplace and the authenticated App use one central AssetPass identity and one central email-verification state. New individual accounts remain inactive until their email is verified; successful verification activates the account without a second general Platform Administration approval. Marketplace terms and participation consent remain distinct from account activation. Organisation evidence/identity assurance, representative authority, membership and role grants remain separate domain controls. The existing type-first organisation application is preserved; representative email verification is required before organisation review, and that verified proof is reused if the representative later creates a central account with the same name and email.

## Phase 1 Marketplace registration — verification implementation in feature branch

Draft Marketplace implementation: [PR #20](https://github.com/hlestakovjames/assetpass-marketplace/pull/20). Backend dependencies: individual registration [PR #32](https://github.com/hlestakovjames/assetpass-backend/pull/32) stacked on approval-gate [PR #26](https://github.com/hlestakovjames/assetpass-backend/pull/26), and organisation channel support [PR #33](https://github.com/hlestakovjames/assetpass-backend/pull/33) stacked on type-first organisation onboarding [PR #27](https://github.com/hlestakovjames/assetpass-backend/pull/27).

- Individual registration creates the central identity and grants Marketplace only. Terms, privacy acknowledgement, Marketplace terms and explicit Marketplace participation are recorded separately.
- Organisation registration begins with organisation type and registration status, then collects conditional details and representative authority. The existing step sequence is preserved. The application remains account-free during submission, but the representative must verify their email before the application enters its separate organisation review process. If they later create a central AssetPass identity using the same name and email, the backend reuses that verified mailbox proof to activate the account; organisation review and claim govern organisation assurance and membership, not account activation.
- The backend derives the registration channel from the trusted browser Origin. The client cannot choose which application's entitlement is granted.
- Existing AssetPass identities should sign in and explicitly opt into Marketplace rather than create a duplicate identity.
- Marketplace and App retain independent entitlements and separate host-only sessions.

The current implementation is on `feat/phase-1-registration-email-verification`, based on the latest `main` branch. Backend email links return to the exact trusted registering origin, and the Marketplace exposes both individual-account and representative-email verification routes. The backend requires the exact Marketplace origin in `TRUSTED_ORIGINS`; configure `MARKETPLACE_ORIGIN` when more than one non-App origin is trusted. No deployed environment configuration has been changed.

## Phase 1 participant entitlement controls — in development

Draft integration: [PR #17](https://github.com/hlestakovjames/assetpass-marketplace/pull/17), dependent on backend [PR #25](https://github.com/hlestakovjames/assetpass-backend/pull/25).

The authenticated Marketplace account page distinguishes successful central AssetPass authentication from individual Marketplace participant entitlement. It offers an explicit opt-in acknowledgement and a separate opt-out action, and displays current organisation representation grants independently. Public discovery remains accessible without authentication. Client state is presentation only; participant and represented-organisation authorization remain backend-enforced.

Marketplace typecheck, lint, build and Vercel preview checks passed for the current feature branch. The capability is not yet merged to the shared integration branch or deployed as an enabled production feature.
