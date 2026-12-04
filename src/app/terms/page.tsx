import type { Metadata } from "next";
import { InfoPage } from "@/components/marketplace/info-page";

export const metadata: Metadata = {
  title: "Terms | AssetPass Marketplace",
  description: "Interim account and participation conditions for AssetPass Marketplace.",
};

export default function TermsPage() {
  return (
    <InfoPage
      eyebrow="Terms of use"
      title="Using AssetPass Marketplace."
      intro="These interim conditions describe the current AssetPass Marketplace account and participation experience. They are not the final legally reviewed terms for future live transactions."
      sections={[
        { title: "Accounts and application access", body: <p>Individual Marketplace registration creates a central AssetPass identity and requests Marketplace access only. Individual Marketplace access is activated after the required email verification; successful verification is the routine activation gate, with no second generic Platform Administration approval. AssetPass App access is separate and is not activated by Marketplace registration. Organisation applications follow a separate application and representative-mailbox verification journey and do not create a personal account for the named representative.</p> },
        { title: "Organisation applications and authority", body: <p>A person submitting an organisation application confirms that they are authorised to do so. Organisation membership, employment, possession, custody or general account access does not automatically authorise a person to list or sell an asset. The named representative must verify their mailbox and may later link that verified proof to a central AssetPass identity using the same name and email. Mailbox verification does not certify legal existence or representative authority. Asset-level actions require their own valid authority checks.</p> },
        { title: "Public discovery and illustrative content", body: <p>Public discovery may be available without signing in. Some listings, provider information and examples may be illustrative or incomplete. Do not treat sample content as a live offer, verified inventory, professional endorsement, confirmed availability or guarantee.</p> },
        { title: "Listings and transactions", body: <p>A listing is not the canonical asset record and does not itself prove ownership. A person should list or sell an asset only where they are the current legal owner or hold explicit, valid authority. A listing or accepted offer does not itself transfer legal ownership or custody. Payment status is not proof that an asset has been transferred. Live offers, payments and transaction workflows remain subject to separate release and legal approval.</p> },
        { title: "Prohibited misuse", body: <p>Do not misrepresent identity or authority, submit misleading listings, misuse another person&apos;s information, interfere with platform security, or use the service for unlawful activity. Detailed enforcement rules and remedies will be set out in the final approved terms before live transactional services launch.</p> },
        { title: "Interim status and final terms", body: <p>By registering, you acknowledge these current interim participation conditions. The current AssetPass account terms are version 2026-11-28; the Marketplace participation conditions are version 2026-11-28.v1. Formal terms, governing law, liability provisions, dispute handling, user responsibilities and service-specific conditions require legal and product approval before live transactional services launch. This page is an interim notice, not that final instrument.</p> },
      ]}
      notice="Interim terms notice: these conditions describe current early-access account and participation boundaries. Final legally reviewed terms and service-specific conditions are still required before live transactions."
      actionLabel="Read trust guidance"
      actionHref="/trust"
    />
  );
}
