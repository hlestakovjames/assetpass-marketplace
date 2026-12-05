# Marketplace Listing Domain Contract — Foundation Proposal

**Workstream:** ASSET-MKT-02  
**Status:** Draft proposal for Backend / Asset / Governance / Marketplace review  
**Branch:** `feat/marketplace-listing-contract-foundation`  
**Scope:** Listing aggregate, lifecycle, commands, persistence boundary and public projection  
**Non-goal:** This proposal does not make listing eligibility positive while authoritative restriction checks remain unavailable.

## 1. Purpose and authority boundaries

A Marketplace listing is a commercial presentation and workflow record linked to a canonical AssetPass asset. It is not an asset record, proof of ownership, custody record, transfer instruction, payment record or agreement.

| Concern | Authority | Marketplace listing responsibility |
|---|---|---|
| Canonical asset identity and lifecycle | Asset domain | Store canonical asset reference and consume approved safe projection |
| Current legal owner | Asset domain | Never duplicate or infer ownership |
| Organisation sale delegation and actor authority | Organisation Governance + Asset seller-authority evaluator | Request an authoritative decision for the exact listing action |
| Pending transfer, custody change, dispute, claim, lien/encumbrance | Relevant authoritative Asset / Governance services | Require explicit clear decisions; unknown/unavailable denies consequential actions |
| Listing content, commercial terms and listing lifecycle | Marketplace domain | Own and audit listing aggregate and permitted transitions |
| Moderation and publication decision | Marketplace moderation capability / Platform Administration | Separate review, moderation and publication permissions |
| Evidence validity and access | Evidence-owning domain | Store opaque verified evidence references only after purpose-bound validation |
| Payment, agreement, fulfilment and transfer | Their respective domains | Link authoritative references and display returned states; never emulate them |

The Marketplace BFF remains a same-origin transport proxy. It must not implement domain rules or become a second listing service.

## 2. Listing aggregate

Proposed aggregate: `MarketplaceListing`.

### Identity and ownership context
- `id`: opaque server-generated listing identifier.
- `assetId`: canonical Asset domain identifier; immutable after creation.
- `sellerPrincipalType`: `individual` or `organization`.
- `sellerPrincipalId`: canonical individual or organisation principal identifier.
- `createdByActorId`: authenticated actor who created the draft.
- `sellerAuthorityDecisionRef`: reference to the latest authoritative decision; not a substitute for re-evaluation.
- `assetVersionAtLastAuthorityCheck` and `authorityCheckedAt`: concurrency/audit context returned by the evaluator.

Seller principal fields are contextual references, not proof. The Backend must verify the current owner/delegation and actor permission on every consequential command.

### Listing-owned content and terms
- `title`: seller-authored public-facing title, validated and length-limited.
- `description`: seller-authored listing description, subject to moderation and public-data rules.
- `categoryId`: Marketplace category reference; category must be active and eligible for the listing type.
- `conditionCode`: controlled value agreed with Asset/Marketplace; free text is not an authoritative asset-condition record.
- `askingPriceAmount`: decimal-safe integer minor units or agreed decimal representation; never floating-point arithmetic.
- `currency`: ISO 4217 currency code; amount and currency are paired.
- `priceDisclosure`: `public`, `upon_enquiry`, or `not_applicable` subject to product policy.
- `locationDisclosure`: approved broad location reference/label only; never precise coordinates or secure facility details.
- `mediaReferences`: opaque references validated by the media/evidence owner; no arbitrary client URL or private object key.
- `sellerDisplayProfileRef`: optional approved public profile reference, not a raw contact detail.

Asset make/model/serial number, legal ownership documents, acquisition cost, custody evidence, private notes and exact storage location must not be copied into the public listing aggregate.

### Lifecycle and concurrency
- `status`: server-owned lifecycle state.
- `version`: monotonically increasing integer for optimistic concurrency.
- `createdAt`, `updatedAt`, `submittedAt`, `publishedAt`, `expiresAt`, `withdrawnAt`: server timestamps in UTC.
- `moderationOutcomeRef`: reference to a separate moderation decision, where applicable.
- `lastTransitionReasonCode`: safe structured reason code; internal moderation notes are stored separately.

Every mutation increments `version`. Commands must include `expectedVersion`; stale commands return a conflict and current safe state. State is never changed by a client-supplied status field.

## 3. Lifecycle state machine

Proposed states:

| State | Meaning | Publicly discoverable |
|---|---|---|
| `draft` | Seller is preparing content; no public availability claim | No |
| `submitted` | Seller has submitted for review | No |
| `in_review` | Review/moderation is active | No |
| `changes_requested` | Seller action is required before resubmission | No |
| `approved` | Review approved; publication is a separate action | No |
| `published` | Approved and explicitly published | Yes, through public projection |
| `suspended` | Temporarily unavailable pending a control/review outcome | No |
| `withdrawn` | Seller or authorized operator withdrew the listing | No |
| `rejected` | Submission rejected; resubmission only under an explicit policy | No |
| `expired` | Publication term ended | No |
| `archived` | Retained for audit/history, no longer actionable | No |

Permitted transitions (all server-side, authorized and audited):

- `draft -> submitted`
- `submitted -> in_review`
- `in_review -> changes_requested | approved | rejected`
- `changes_requested -> submitted | withdrawn`
- `approved -> published | withdrawn | suspended`
- `published -> suspended | withdrawn | expired`
- `suspended -> in_review | withdrawn | archived`
- `rejected -> archived`
- `withdrawn -> archived`
- `expired -> archived`

No direct client transition to `published`. A transition not listed is rejected. Re-listing after withdrawal/expiry should create a new listing or follow an explicitly approved versioning policy; it must not silently reactivate an old public record.

### Important separation of capabilities
- `marketplace.listings.review`: assess submitted content and record review outcome.
- `marketplace.listings.moderate`: apply moderation controls, including suspension/rejection.
- `marketplace.listings.publish`: explicitly publish an approved listing.
- `marketplace.listings.manage_own`: manage own permitted drafts/submissions.
- `marketplace.listings.manage_delegated`: manage listings for an organisation only when the action-specific seller authority is valid.

These are proposed capability names pending reconciliation with the authoritative permission catalog. Review, moderation, publication and seller authority must not be collapsed into a generic administrator role.

## 4. Command and read contract

The following routes are proposed names for review, not existing endpoints. Backend owners must align route naming and shared API conventions before implementation.

| Method and route | Intent | Key server checks |
|---|---|---|
| `POST /api/v1/marketplace/listings` | Create a private draft for a canonical asset | Authentication, Marketplace entitlement, asset lookup, actor/seller context, draft policy, no duplicate active listing |
| `GET /api/v1/marketplace/listings/:id` | Read a listing for an authorized participant | Participant scope; redact private fields |
| `PATCH /api/v1/marketplace/listings/:id` | Amend permitted draft/changes-requested content | Seller action permission, status, expected version, field allowlist |
| `POST /api/v1/marketplace/listings/:id/submit` | Submit for review | Re-evaluate seller authority and restrictions in the same transaction as state transition |
| `POST /api/v1/marketplace/listings/:id/review` | Record review outcome | Review permission; valid transition; moderation evidence/reference |
| `POST /api/v1/marketplace/listings/:id/publish` | Publish an approved listing | Separate publish permission; re-evaluate seller authority/restrictions; public projection validation |
| `POST /api/v1/marketplace/listings/:id/suspend` | Suspend a published/approved listing | Moderation/control permission and reason code |
| `POST /api/v1/marketplace/listings/:id/withdraw` | Withdraw a permitted listing | Current seller authority or moderation override; expected version |
| `GET /api/v1/marketplace/public/listings` | Search published public listings | Published-only query and explicit public projection |
| `GET /api/v1/marketplace/public/listings/:id` | Read public listing detail | Published status at read time; explicit public projection |

Do not expose a generic `PATCH status` endpoint. Each command represents a named transition with a dedicated authorization check and audit event.

### Command envelope

Consequential commands should use:
- `Idempotency-Key`: required for create, submit, review decision, publish, suspend and withdraw; same key/scope/payload replays the stored response, changed payload conflicts.
- `expectedVersion`: required for mutations after initial creation.
- `correlationId`: accepted or generated for cross-service tracing.
- actor identity and organisation context: derived from the authenticated session and validated server-side, never trusted from body fields.

A command response returns the updated safe resource, new `version`, transition result, and correlation identifier. It must not return private evidence or internal moderation notes.

## 5. Seller authority and restriction gates

For create-draft, the Backend may permit a non-public draft only if product policy allows it; the draft must be marked unverified and must not imply eligibility.

For `submit` and `publish`, the Marketplace command must:
1. Load the canonical asset and confirm eligible asset lifecycle state.
2. Evaluate the actor's current individual ownership or explicit organisation sale delegation for the exact action.
3. Verify current Marketplace entitlement and all relevant membership/account states.
4. Query authoritative pending-transfer, custody-change, dispute, claim and lien/encumbrance checks.
5. Validate purpose-bound evidence references if evidence is required by policy.
6. Confirm the asset and ownership versions have not changed during the command.
7. Persist the state transition, decision references and audit event atomically where the domain boundary permits; use a documented orchestration/outbox approach if cross-service atomicity is unavailable.

The current seller-authority implementation deliberately returns `RESTRICTION_CHECK_UNAVAILABLE` because the reviewed Backend baseline does not yet provide authoritative restriction services. Therefore `submit` and `publish` must remain denied until those checks are implemented and return explicit clear decisions. Missing data, timeout, unknown status or unavailable service is not a clear result.

The standalone seller-authority preflight endpoint is informational only. A listing command must re-evaluate authority inside its own transaction/command boundary.

## 6. Persistence and consistency requirements

Proposed relational constraints:
- Unique opaque listing identifier.
- Foreign key/reference to canonical asset identity; do not duplicate Asset ownership tables.
- Indexes for `status`, `categoryId`, `publishedAt`, `expiresAt`, `sellerPrincipalType + sellerPrincipalId`, and public search fields.
- At most one active listing per canonical asset for the agreed listing purpose, enforced with a database constraint/transactional guard after duplicate-listing policy is confirmed.
- Version column with compare-and-swap update semantics.
- Append-only transition/audit history with actor, command, prior/new state, reason code, correlation ID, timestamp and decision references.
- Private media/evidence references stored separately from public media projections and authorized by the owning service.

Search indexes and caches are projections only. A listing must be rechecked as published and eligible at read time or invalidated promptly on suspension/withdrawal/expiry. Public caches must not outlive a policy-defined revocation/suspension window.

No ownership, custody, payment or agreement state should be copied into Marketplace as an independently editable record.

## 7. Public projection

Public search/detail responses should use a dedicated allowlist DTO, not serialize the persistence entity.

Candidate public fields:
- listing ID, title, approved description, category;
- approved media references served through a controlled public media path;
- condition label approved for public display;
- asking price and currency only when `priceDisclosure=public`;
- broad location only when publication is authorized;
- approved seller display name/type and public profile link;
- publication timestamp and non-sensitive listing availability state.

Always exclude:
- actor and organisation internal IDs unless explicitly approved as public opaque references;
- ownership/delegation decision payloads and references;
- evidence object IDs/URLs, identity data and private seller contacts;
- exact coordinates, facility/security details, serial numbers and unique identifiers;
- acquisition cost, internal valuation and financial account data;
- moderation notes, risk signals, audit data and staff-only comments.

Public endpoints return only `published` listings. If a listing becomes suspended, withdrawn, expired or otherwise ineligible, it disappears from discovery without exposing the private reason.

## 8. Error and audit contract

Use a consistent machine-readable error envelope:
```json
{
  "code": "LISTING_VERSION_CONFLICT",
  "message": "The listing changed. Refresh and review the latest version.",
  "correlationId": "opaque-correlation-id",
  "details": {}
}
```

Proposed stable codes:
- `LISTING_NOT_FOUND`
- `LISTING_STATE_CONFLICT`
- `LISTING_VERSION_CONFLICT`
- `LISTING_DUPLICATE_ASSET`
- `LISTING_VALIDATION_FAILED`
- `LISTING_NOT_PUBLISHED`
- `LISTING_ACTION_FORBIDDEN`
- `SELLER_AUTHORITY_DENIED`
- `ASSET_INELIGIBLE`
- `RESTRICTION_CHECK_UNAVAILABLE`
- `RESTRICTION_PRESENT`
- `EVIDENCE_NOT_VERIFIED`
- `IDEMPOTENCY_KEY_CONFLICT`

Do not reveal private moderation reasons or whether a sensitive evidence record exists to an unauthorized caller.

Audit at least: draft creation, content amendment, submission, review decision, moderation action, publication, suspension, withdrawal, expiry, archive and failed consequential authorization where policy requires. Audit actor, action, resource, before/after state, reason code, timestamp, correlation ID, expected/new version and authority/restriction decision references. Never store access tokens or raw evidence URLs in audit payloads.

## 9. Acceptance tests before implementation is considered integrated

1. An unauthenticated caller cannot create or mutate a listing.
2. A valid owner can create a private draft under the approved policy; draft is never publicly discoverable.
3. An organisation member without explicit sale delegation cannot submit or publish.
4. An authorized delegate whose grantor loses authority cannot submit or publish.
5. Expired, revoked or out-of-scope delegation is denied.
6. Asset lifecycle states that are ineligible are denied.
7. Any present restriction blocks submission/publication.
8. Restriction service timeout, missing response or unknown result fails closed.
9. Evidence references from the client cannot bypass purpose-bound evidence validation.
10. Two concurrent commands with the same expected version cannot both transition the listing.
11. Same idempotency key and same payload replays one result; changed payload conflicts.
12. Unauthorized review/moderation/publish capability cannot perform its respective action.
13. Public search/detail return only published listings and only allowlisted fields.
14. Suspension, withdrawal and expiry remove the listing from public discovery within the agreed consistency window.
15. Listing publication never mutates Asset ownership, custody, payment, agreement or fulfilment records.
16. Audit history is written with the transition and rolls back if the transition fails.

## 10. Decisions required before implementation

Backend/domain owners should confirm:
- final route and DTO naming against existing API conventions;
- whether draft creation is permitted before positive restriction checks, and how an unverified draft is represented;
- duplicate active listing policy (one active listing per asset, per listing type, or another rule);
- exact price precision, currencies, price-disclosure options and expiry defaults;
- category and condition vocabularies and their authoritative owners;
- final permission identifiers and which roles receive them;
- whether review and moderation are separate services or separate capabilities in one service;
- media/evidence service contract, retention and public-media publication rules;
- cross-service transaction/outbox strategy and public-cache invalidation target.

Until these are agreed, this is a contract proposal and must not be treated as an implemented API or schema. The fail-closed restriction gate is mandatory and is not a decision to defer.
