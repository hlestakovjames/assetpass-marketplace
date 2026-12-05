# Marketplace Listing Domain Contract — Consumer Handoff

**Workstream:** ASSET-MKT-02  
**Status:** Draft consumer handoff; canonical persistence proposal remains under review in Docs PR #45  
**Marketplace PR:** [#42](https://github.com/hlestakovjames/assetpass-marketplace/pull/42)  
**Canonical design:** [MP-05-02 — Marketplace Listing Persistence and Command Contract](https://github.com/hlestakovjames/assetpass-docs/blob/assignment/asset-mkt-02-baseline-and-delivery-plan-2026-12-05/team/designs/MP-05-02-marketplace-listing-persistence-contract.md)

## 1. Purpose and precedence

This file records the Marketplace-repository consumer handoff for the listing domain. It is not a second, competing schema proposal.

The canonical technical design is MP-05-02 in Docs PR #45. If this companion and MP-05-02 differ, MP-05-02 governs until the owning Backend, Asset, Organisation Governance and architecture reviewers approve a reconciled contract.

This is a design artifact only. No listing API, persistence schema, migration, or live listing workflow is implemented by this PR.

## 2. Ownership boundaries

| Capability | Authority |
|---|---|
| Canonical asset identity, lifecycle, current ownership and custody | Asset domain |
| Organisation membership and explicit sale delegation | Organisation Governance |
| Restriction aggregation and authoritative eligibility | Asset domain, integrating relevant source owners |
| Listing content, revisions, lifecycle and public projection | Marketplace domain |
| Review, moderation and publication capabilities | Marketplace access-control / Platform Administration |
| Evidence validity, access, verification and retention | Evidence-owning domain |
| Payment, agreements, fulfilment and asset transfer | Their respective authoritative domains |

Marketplace stores a canonical asset reference and seller-principal reference. It does not copy ownership, custody, delegation, restriction, evidence or financial state into independently editable Marketplace records. The Marketplace BFF remains a transport proxy, not a domain service.

## 3. Listing workflow baseline

The proposed first vertical slice is:

1. Authenticated participant selects a canonical asset through an Asset-owned seller-safe lookup.
2. Backend evaluates the current owner principal, actor authority, asset lifecycle and required restrictions.
3. An authorized seller creates or edits a private draft.
4. Submission freezes an immutable content revision.
5. A reviewer records an append-only moderation decision against that exact revision.
6. Publication is a separate command and permission, after fresh eligibility and public-data checks.
7. Authority loss or a new restriction blocks consequential actions and can trigger suspension under approved policy.

The canonical lifecycle states are:

`draft`, `submitted`, `under_review`, `changes_requested`, `approved`, `published`, `suspended`, `rejected`, and `withdrawn`.

Only `published` listings enter public discovery. `approved` is not public. Rejected/withdrawn relisting and terminality must follow an explicit Product policy; Marketplace must not silently reactivate a reviewed record.

## 4. Command boundary

The canonical design specifies conceptual operations for:
- seller-safe eligible-asset lookup;
- create/read/update draft;
- submit immutable revision;
- read review queue and record review decision;
- publish as a distinct command;
- suspend and restore under moderation authority.

These are not approved route names. Backend owners must confirm paths, DTOs, identifiers, pagination, error envelopes, expected-version semantics and correlation headers before frontend wiring.

Every consequential command must:
- derive actor identity from the authenticated session;
- validate the current action-specific permission and seller authority server-side;
- validate the expected aggregate version;
- use command-scoped idempotency with normalized payload-hash replay semantics;
- revalidate authorization before returning a replay;
- write the state transition and required audit record atomically where the domain boundary permits;
- return safe machine-readable errors and a server-confirmed new version.

Do not expose a generic client-controlled status patch.

## 5. Mandatory eligibility and privacy gates

Submission, approval and publication must re-evaluate the relevant seller authority and restriction requirements at their consequential boundaries. A standalone seller-authority preflight is not sufficient.

The current Backend seller-authority branch intentionally returns `RESTRICTION_CHECK_UNAVAILABLE` because the reviewed baseline does not yet provide authoritative pending-transfer, custody-change, dispute, claim and lien/encumbrance checks. Unknown, missing, stale, timed-out or unavailable checks must deny; they must never be interpreted as clear. Therefore no positive submission/publication path may be enabled until the required authoritative restriction contract is implemented and returns explicit clear decisions.

Private evidence remains deferred until the evidence owner approves purpose-bound validation, access, verification, retention, revocation and audit semantics. Browser-supplied object references are not trusted.

Public search/detail must use a dedicated allowlist projection, not serialize persistence entities. Exclude owner/party IDs, delegation and restriction payloads, evidence references/URLs, identity data, private contacts, serial identifiers, precise location, acquisition cost, internal valuation, moderation notes, audit data and risk flags.

## 6. Implementation acceptance boundary

The first implementation increment is not complete until:
1. Backend confirms the seller-safe asset lookup and transaction-bound seller-authority evaluator contract.
2. Asset/Governance owners confirm restriction aggregation and all required source checks.
3. Evidence owner confirms the purpose-bound evidence contract, or the first slice explicitly has no evidence requirement.
4. Marketplace persistence/revision/review/audit model and command routes are implemented against the approved design.
5. Server-side authorization, idempotency, optimistic concurrency and cross-organisation isolation tests pass.
6. Public endpoints return only published allowlisted projections.
7. Suspension/withdrawal removes public visibility within the agreed consistency window.
8. Marketplace BFF and UI replace sample fixtures only after the live public projection is available.
9. End-to-end tests cover seller selection through draft, submission, moderation and publication, including fail-closed restrictions and permission loss.

## 7. Decisions still owned outside this PR

MP-05-02 records the decisions that must be resolved before migration/API implementation, including:
- duplicate active listing and relisting policy;
- under-maintenance eligibility;
- final publication permission and role assignment;
- reviewer assignment and separation of duties;
- price/currency and location-disclosure semantics;
- evidence integration;
- cross-domain reference and audit transaction strategy;
- final routes, DTOs and versioning conventions.

This Marketplace companion does not settle those decisions and does not authorize implementation that would bypass them.
