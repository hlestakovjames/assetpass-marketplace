import type { Metadata } from "next";
import { InfoPage } from "@/components/marketplace/info-page";

export const metadata: Metadata = {
  title: "Privacy | AssetPass Marketplace",
  description: "Understand the information processed by AssetPass Marketplace registration and organisation applications.",
};

export default function PrivacyPage() {
  return (
    <InfoPage
      eyebrow="Privacy"
      title="Your information deserves careful handling."
      intro="This interim notice describes the information processed by current AssetPass Marketplace registration and organisation application workflows. It is not a substitute for the final legally reviewed privacy notice."
      sections={[
        { title: "Individual registration data", body: <p>When you register as an individual, the central AssetPass identity service receives your first name, optional middle name, last name, email address, password credential, mobile phone and country code, together with your terms and privacy acknowledgements and Marketplace participation consent. The password is processed by the authentication service and is not returned to the Marketplace client. New accounts remain pending internal review until approved.</p> },
        { title: "Organisation application data", body: <p>When you submit an organisation application, AssetPass processes the organisation type and registration details, official organisation contact details, location/address information, named representative name and email, position/relationship, authority confirmation, and privacy/Marketplace consent records. The official organisation email and representative email are stored separately. The application does not create a personal user account for the representative.</p> },
        { title: "Evidence files", body: <p>Organisation applicants may upload representative-authority evidence and applicable registration or establishment documents. The browser receives a short-lived private upload URL, uploads the file directly to private object storage and asks the backend to verify the stored object metadata. Applicant sessions can read only their own application and safe evidence status; reviewer notes and private object keys are not returned to the applicant. Malware/content scanning and final production storage configuration remain outstanding.</p> },
        { title: "Shared identity and sessions", body: <p>AssetPass App and Marketplace use the same central person identity but maintain separate host-only browser sessions on their respective origins. Registration from Marketplace requests Marketplace access only; it does not activate App access. Refresh tokens and session cookies are not transferred between the two origins.</p> },
        { title: "Illustrative Marketplace content", body: <p>Some listings and provider content may be illustrative or incomplete. Public listing information should be limited to fields deliberately approved for public display. Private identity documents, contact details, custody evidence, precise sensitive locations, internal notes and audit records must not be exposed as public listing data.</p> },
        { title: "Retention, rights and contact", body: <p>This interim notice is version 2026-11-28. Final data-controller identity, privacy contact channel, lawful bases, retention schedules, data-subject request procedures, complaint handling and third-party processor disclosures require confirmation and legal review before production launch. This interim page does not claim that a complete production privacy programme is already operating.</p> },
      ]}
      notice="Interim privacy notice: this page describes current registration and organisation application processing at a high level. The responsible data controller, lawful bases, retention schedule, privacy contact and legally reviewed disclosures must be finalised before production launch."
      actionLabel="Return to Marketplace"
    />
  );
}
