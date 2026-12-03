"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowLeft, ArrowRight, Building2, CheckCircle2, UserRound } from "lucide-react";
import { resendEmailVerification, resendOrganizationOnboardingVerification } from "@/features/authentication/auth-client";

type RegistrationMode = "individual" | "organization";
type OrganizationValues = {
  organizationType: string;
  registrationStatus: string;
  organizationDisplayName: string;
  legalName: string;
  industrySector: string;
  legalStructure: string;
  registrationNumber: string;
  registrationAuthority: string;
  registrationDate: string;
  establishmentReference: string;
  organizationSubtype: string;
  governanceDescription: string;
  contactEmail: string;
  contactPhone: string;
  alternativeEmail: string;
  website: string;
  description: string;
  countryCode: string;
  county: string;
  city: string;
  physicalAddress: string;
  postalAddress: string;
  postalCode: string;
  taxIdentifier: string;
  representativeFirstName: string;
  representativeLastName: string;
  representativeEmail: string;
  representativePosition: string;
  registrationRelationship: string;
};

const ORGANIZATION_TYPES = [
  "Company",
  "Non-governmental organization (NGO)",
  "Non-profit organization",
  "Government institution",
  "Educational institution",
  "Healthcare institution",
  "Religious institution",
  "Cooperative",
  "Partnership",
  "Sole proprietorship",
  "Community-based organization",
  "Trust or foundation",
  "Other",
];

const REGISTRATION_STATUSES = [
  ["registered", "Registered"],
  ["established_by_law", "Established by law"],
  ["provisional", "Provisional"],
  ["informal", "Informal"],
  ["emerging", "Emerging"],
  ["not_registered", "Not registered"],
];

const LEGAL_STRUCTURES = [
  "Private limited company",
  "Public limited company",
  "Company limited by guarantee",
  "Partnership",
  "Limited liability partnership",
  "Sole proprietorship",
  "Cooperative society",
  "Other",
];

const initialOrganization: OrganizationValues = {
  organizationType: "",
  registrationStatus: "",
  organizationDisplayName: "",
  legalName: "",
  industrySector: "",
  legalStructure: "",
  registrationNumber: "",
  registrationAuthority: "",
  registrationDate: "",
  establishmentReference: "",
  organizationSubtype: "",
  governanceDescription: "",
  contactEmail: "",
  contactPhone: "",
  alternativeEmail: "",
  website: "",
  description: "",
  countryCode: "KE",
  county: "",
  city: "",
  physicalAddress: "",
  postalAddress: "",
  postalCode: "",
  taxIdentifier: "",
  representativeFirstName: "",
  representativeLastName: "",
  representativeEmail: "",
  representativePosition: "",
  registrationRelationship: "",
};

const inputClass = "mt-2 w-full rounded-xl border border-[var(--line)] bg-white px-4 py-3 text-sm text-[var(--ink)] outline-none transition placeholder:text-slate-400 focus:border-[var(--teal)] focus:ring-4 focus:ring-teal-500/10";
const labelClass = "block text-xs font-bold text-[var(--ink)]";

async function readResponse(response: Response): Promise<Record<string, unknown>> {
  return response.json().catch(() => ({})) as Promise<Record<string, unknown>>;
}

function getError(payload: Record<string, unknown>, fallback: string): string {
  const message = payload.message;
  if (typeof message === "string") return message;
  if (Array.isArray(message)) return message.filter((item): item is string => typeof item === "string").join(", ");
  return fallback;
}

export function MarketplaceRegistrationForm() {
  const [mode, setMode] = useState<RegistrationMode>("individual");
  const [step, setStep] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [applicationId, setApplicationId] = useState("");
  const [resendingVerification, setResendingVerification] = useState(false);
  const [resendMessage, setResendMessage] = useState("");
  const [individual, setIndividual] = useState({
    firstName: "",
    middleName: "",
    lastName: "",
    email: "",
    password: "",
    phoneNumber: "",
    countryCode: "KE",
  });
  const [organization, setOrganization] = useState<OrganizationValues>(initialOrganization);
  const [individualTerms, setIndividualTerms] = useState(false);
  const [individualPrivacy, setIndividualPrivacy] = useState(false);
  const [individualMarketplaceTermsAccepted, setIndividualMarketplaceTermsAccepted] = useState(false);
  const [individualMarketplaceParticipationAccepted, setIndividualMarketplaceParticipationAccepted] = useState(false);
  const [organizationMarketplaceTermsAccepted, setOrganizationMarketplaceTermsAccepted] = useState(false);
  const [organizationMarketplaceParticipationAccepted, setOrganizationMarketplaceParticipationAccepted] = useState(false);
  const [authority, setAuthority] = useState(false);
  const [organizationPrivacy, setOrganizationPrivacy] = useState(false);

  const updateIndividual = (key: keyof typeof individual, value: string) => setIndividual((current) => ({ ...current, [key]: value }));
  const updateOrganization = (key: keyof OrganizationValues, value: string) => setOrganization((current) => ({ ...current, [key]: value }));

  const registered = organization.registrationStatus === "registered";
  const government = organization.organizationType === "Government institution";
  const educationOrHealth = ["Educational institution", "Healthcare institution"].includes(organization.organizationType);
  const requiresLegalStructure = registered && ["Company", "Partnership", "Sole proprietorship", "Cooperative"].includes(organization.organizationType);

  function continueFromType() {
    setError("");
    if (!organization.organizationType || !organization.registrationStatus) {
      setError("Choose the organisation type and its registration or establishment status first.");
      return;
    }
    if (government && !["registered", "established_by_law"].includes(organization.registrationStatus)) {
      setError("Government institutions must provide registration details or an establishing-law reference.");
      return;
    }
    if (organization.registrationStatus === "established_by_law" && !government) {
      setError("Established-by-law status is reserved for government and public institutions.");
      return;
    }
    setStep(2);
  }

  function continueToRepresentative() {
    setError("");
    if (!organization.organizationDisplayName.trim() || !organization.contactEmail.trim() ||
        !/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(organization.contactEmail) ||
        !organization.contactPhone.trim() || !organization.physicalAddress.trim()) {
      setError("Complete the organisation name, official email, official phone and physical address.");
      return;
    }
    if (!/^[A-Za-z]{2}$/.test(organization.countryCode)) {
      setError("Enter a valid two-letter ISO country code.");
      return;
    }
    if (registered && (!organization.registrationNumber.trim() || !organization.registrationAuthority.trim())) {
      setError("Registered organisations must provide their registration number and registration authority.");
      return;
    }
    if (requiresLegalStructure && !organization.legalStructure) {
      setError("Select the legal structure for this registered organisation.");
      return;
    }
    if (organization.registrationStatus === "established_by_law" && !organization.establishmentReference.trim()) {
      setError("Provide the establishing law, gazette notice, order or official reference.");
      return;
    }
    if (educationOrHealth && !organization.organizationSubtype.trim()) {
      setError("Enter the institution or facility subtype.");
      return;
    }
    if (organization.organizationType === "Other" && !organization.description.trim()) {
      setError("Describe the organisation when selecting Other.");
      return;
    }
    setStep(3);
  }

  async function submitIndividual(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!individualTerms || !individualPrivacy || !individualMarketplaceTermsAccepted || !individualMarketplaceParticipationAccepted) {
      setError("Accept the AssetPass and Marketplace terms, acknowledge the privacy notice and confirm Marketplace participation.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/v1/auth/register", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          accountType: "individual",
          ...individual,
          firstName: individual.firstName.trim(),
          middleName: individual.middleName.trim() || undefined,
          lastName: individual.lastName.trim(),
          email: individual.email.trim(),
          phoneNumber: individual.phoneNumber.trim(),
          countryCode: individual.countryCode.trim().toUpperCase(),
          termsAccepted: true,
          privacyNoticeAcknowledged: true,
          marketplaceTermsAccepted: true,
          marketplaceParticipationAccepted: true,
        }),
      });
      const payload = await readResponse(response);
      if (!response.ok) throw new Error(getError(payload, "Unable to submit Marketplace registration."));
      setSuccess(typeof payload.message === "string" ? payload.message : "Your registration has been received. Verify your email address to activate Marketplace access; no separate routine administrator approval is required.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to submit Marketplace registration.");
    } finally {
      setBusy(false);
    }
  }

  async function submitOrganization(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (!authority || !organizationPrivacy || !organizationMarketplaceTermsAccepted || !organizationMarketplaceParticipationAccepted) {
      setError("Confirm your authority, acknowledge the privacy notice, accept Marketplace terms and explicitly request Marketplace participation.");
      return;
    }
    setBusy(true);
    try {
      const response = await fetch("/api/v1/organizations/onboarding/applications", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          representativeFirstName: organization.representativeFirstName.trim(),
          representativeLastName: organization.representativeLastName.trim(),
          representativeEmail: organization.representativeEmail.trim(),
          representativePosition: organization.representativePosition.trim(),
          registrationRelationship: organization.registrationRelationship.trim(),
          authorityConfirmation: "yes",
          privacyNoticeAcknowledged: true,
          marketplaceTermsAccepted: true,
          marketplaceParticipationAccepted: true,
          organizationDisplayName: organization.organizationDisplayName.trim(),
          organizationType: organization.organizationType,
          registrationStatus: organization.registrationStatus,
          establishmentReference: organization.establishmentReference.trim() || undefined,
          organizationSubtype: organization.organizationSubtype.trim() || undefined,
          governanceDescription: organization.governanceDescription.trim() || undefined,
          legalName: organization.legalName.trim() || undefined,
          industrySector: organization.industrySector.trim() || undefined,
          legalStructure: organization.legalStructure || undefined,
          registrationNumber: organization.registrationNumber.trim() || undefined,
          registrationAuthority: organization.registrationAuthority.trim() || undefined,
          registrationDate: organization.registrationDate || undefined,
          contactEmail: organization.contactEmail.trim(),
          contactPhone: organization.contactPhone.trim(),
          alternativeEmail: organization.alternativeEmail.trim() || undefined,
          website: organization.website.trim() || undefined,
          description: organization.description.trim() || undefined,
          countryCode: organization.countryCode.trim().toUpperCase(),
          county: organization.county.trim() || undefined,
          city: organization.city.trim() || undefined,
          physicalAddress: organization.physicalAddress.trim(),
          postalAddress: organization.postalAddress.trim() || undefined,
          postalCode: organization.postalCode.trim() || undefined,
          taxIdentifier: organization.taxIdentifier.trim() || undefined,
        }),
      });
      const payload = await readResponse(response);
      if (!response.ok) throw new Error(getError(payload, "Unable to submit the organisation application."));
      if (typeof payload.onboardingSessionToken === "string") {
        window.sessionStorage.setItem("assetpass.marketplace.organizationOnboarding.token", payload.onboardingSessionToken);
        window.sessionStorage.setItem("assetpass.marketplace.organizationOnboarding.expiresAt", String(payload.onboardingSessionExpiresAt ?? ""));
      }
      setApplicationId(typeof payload.applicationId === "string" ? payload.applicationId : "");
      setSuccess(typeof payload.message === "string" ? payload.message : "Your organisation application has been received. The named representative must verify their email address before the application can be activated.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to submit the organisation application.");
    } finally {
      setBusy(false);
    }
  }

  if (success) {
    return (
      <section className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-sm sm:p-9">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf7f3] text-[var(--teal-dark)]"><CheckCircle2 size={24}/></span>
        <p className="eyebrow mt-6">Registration received</p>
        <h1 className="mt-2 text-2xl font-extrabold text-[var(--navy)]">{mode === "individual" ? "Your Marketplace account application" : "Your organisation application"}</h1>
        <p className="muted mt-3 text-sm leading-7">{success}</p>
        {mode === "individual" && (
          <div className="mt-3 space-y-3">
            <p className="muted text-sm leading-6">Check the inbox for <strong>{individual.email}</strong> for a verification link. If it does not arrive, use the resend action below. Verify this email address before signing in. Verification activates your central AssetPass identity automatically; no routine administrator approval is required. If you already have an identity, sign in instead of creating a duplicate.</p>
            <button type="button" disabled={resendingVerification} onClick={async () => {
              setResendingVerification(true);
              setResendMessage("");
              try { setResendMessage((await resendEmailVerification(individual.email)).message); }
              catch (cause) { setResendMessage(cause instanceof Error ? cause.message : "Unable to request another verification email."); }
              finally { setResendingVerification(false); }
            }} className="text-sm font-bold text-[var(--teal-dark)] disabled:opacity-60">{resendingVerification ? "Requesting…" : "Resend verification email"}</button>
          </div>
        )}
        {mode === "organization" && (
          <div className="mt-5 rounded-2xl bg-[var(--surface)] p-4 text-sm leading-6 text-[var(--ink)]">
            {applicationId && <p className="font-semibold">Application reference: {applicationId}</p>}
            <p className="mt-2">The application remains pending until the named representative verifies <strong>{organization.representativeEmail}</strong>. Email verification completes the representative mailbox check. Any legal-existence or representative-authority assurance is a separate control and is not a generic account-activation approval gate.</p>
            <p className="mt-2">No personal account is created at this stage. After verification, the representative can create or use a central AssetPass identity with this same email address. Organisation participation and representative authority remain separately governed.</p>
            <p className="mt-2">Use the restricted application session to upload the required representative-authority and registration/establishment evidence.</p>
            <button type="button" disabled={resendingVerification} onClick={async () => {
              setResendingVerification(true);
              setResendMessage("");
              try { setResendMessage((await resendOrganizationOnboardingVerification(organization.representativeEmail)).message); }
              catch (cause) { setResendMessage(cause instanceof Error ? cause.message : "Unable to request another verification email."); }
              finally { setResendingVerification(false); }
            }} className="mt-3 text-sm font-bold text-[var(--teal-dark)] disabled:opacity-60">{resendingVerification ? "Requesting…" : "Resend representative verification email"}</button>
          </div>
        )}
        {resendMessage && <p role="status" className="mt-3 text-sm text-[var(--muted)]">{resendMessage}</p>}
        <div className="mt-7 flex flex-wrap gap-3">
          {mode === "organization" ? (
            <Link href="/account/organization-application" className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--teal)] px-5 text-sm font-bold text-white">View application status <ArrowRight size={15}/></Link>
          ) : (
            <Link href="/account/sign-in" className="inline-flex min-h-11 items-center rounded-xl bg-[var(--surface)] px-5 text-sm font-semibold text-[var(--navy)]">Continue to sign in after verification</Link>
          )}
          <Link href="/" className="inline-flex min-h-11 items-center rounded-xl border border-[var(--line)] px-5 text-sm font-semibold text-[var(--navy)]">Continue exploring</Link>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-sm sm:p-9">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--navy)]"><ArrowLeft size={15}/> Back to Marketplace</Link>
      <p className="eyebrow mt-7">Marketplace registration</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-[var(--navy)]">Create your AssetPass identity</h1>
      <p className="muted mt-3 text-sm leading-6">Use one central identity across AssetPass. This registration activates Marketplace participation only; AssetPass App access remains separate.</p>

      <div className="mt-7 grid grid-cols-2 gap-2 rounded-xl bg-[var(--surface)] p-1">
        <button type="button" onClick={() => { setMode("individual"); setStep(1); setError(""); }} className={mode === "individual" ? "flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white text-sm font-bold text-[var(--navy)] shadow-sm" : "flex min-h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold text-[var(--muted)]"}><UserRound size={15}/> Individual</button>
        <button type="button" onClick={() => { setMode("organization"); setStep(1); setError(""); }} className={mode === "organization" ? "flex min-h-11 items-center justify-center gap-2 rounded-lg bg-white text-sm font-bold text-[var(--navy)] shadow-sm" : "flex min-h-11 items-center justify-center gap-2 rounded-lg text-sm font-semibold text-[var(--muted)]"}><Building2 size={15}/> Organisation</button>
      </div>

      {mode === "individual" ? (
        <form onSubmit={submitIndividual} className="mt-7 space-y-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className={labelClass}>First name<input required maxLength={100} autoComplete="given-name" value={individual.firstName} onChange={(e) => updateIndividual("firstName", e.target.value)} className={inputClass}/></label>
            <label className={labelClass}>Middle name (optional)<input maxLength={100} autoComplete="additional-name" value={individual.middleName} onChange={(e) => updateIndividual("middleName", e.target.value)} className={inputClass}/></label>
            <label className={labelClass}>Last name<input required maxLength={100} autoComplete="family-name" value={individual.lastName} onChange={(e) => updateIndividual("lastName", e.target.value)} className={inputClass}/></label>
            <label className={labelClass}>Email address<input required type="email" maxLength={320} autoComplete="email" value={individual.email} onChange={(e) => updateIndividual("email", e.target.value)} className={inputClass}/></label>
            <label className={labelClass}>Mobile phone<input required type="tel" maxLength={20} autoComplete="tel" placeholder="+254712345678" value={individual.phoneNumber} onChange={(e) => updateIndividual("phoneNumber", e.target.value)} className={inputClass}/></label>
            <label className={labelClass}>Country code (ISO 3166-1 alpha-2)<input required minLength={2} maxLength={2} value={individual.countryCode} onChange={(e) => updateIndividual("countryCode", e.target.value.toUpperCase())} className={inputClass}/></label>
          </div>
          <label className={labelClass}>Create password<input required type="password" minLength={12} maxLength={1024} autoComplete="new-password" value={individual.password} onChange={(e) => updateIndividual("password", e.target.value)} className={inputClass}/><span className="muted mt-1 block text-xs font-normal">Use at least 12 characters.</span></label>
          <div className="space-y-3 rounded-2xl bg-[var(--surface)] p-4 text-sm leading-6 text-[var(--ink)]">
            <label className="flex items-start gap-3"><input type="checkbox" checked={individualTerms} onChange={(e) => setIndividualTerms(e.target.checked)} className="mt-1 h-4 w-4"/><span>I acknowledge the current AssetPass account terms described in the interim <Link href="/terms" className="font-semibold text-[var(--teal-dark)] underline">Terms page</Link>.</span></label>
            <label className="flex items-start gap-3"><input type="checkbox" checked={individualPrivacy} onChange={(e) => setIndividualPrivacy(e.target.checked)} className="mt-1 h-4 w-4"/><span>I acknowledge the interim <Link href="/privacy" className="font-semibold text-[var(--teal-dark)] underline">AssetPass privacy notice</Link>.</span></label>
            <label className="flex items-start gap-3"><input type="checkbox" checked={individualMarketplaceTermsAccepted} onChange={(e) => setIndividualMarketplaceTermsAccepted(e.target.checked)} className="mt-1 h-4 w-4"/><span>I accept the current Marketplace participation conditions described in the interim <Link href="/terms" className="font-semibold text-[var(--teal-dark)] underline">Terms page</Link>. I understand final legally reviewed terms will be required before live transactions.</span></label>
            <label className="flex items-start gap-3"><input type="checkbox" checked={individualMarketplaceParticipationAccepted} onChange={(e) => setIndividualMarketplaceParticipationAccepted(e.target.checked)} className="mt-1 h-4 w-4"/><span>I explicitly choose to participate in AssetPass Marketplace. I understand this does not activate App access or authorise me to represent an organisation, list an asset, or prove ownership or custody.</span></label>
          </div>
          {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
          <button type="submit" disabled={busy} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[var(--teal)] px-5 text-sm font-bold text-white hover:bg-[var(--teal-dark)] disabled:opacity-60">{busy ? "Submitting…" : "Create Marketplace account"} <ArrowRight size={16}/></button>
          <p className="muted text-xs leading-5">New accounts remain inactive until the email address is verified. Verification is the routine account-activation gate; no generic administrator approval is required.</p>
        </form>
      ) : (
        <form onSubmit={submitOrganization} className="mt-7 space-y-5">
          <div className="flex items-center justify-between text-xs font-bold text-[var(--muted)]"><span>Step {step} of 3</span><span>{step === 1 ? "Organisation type" : step === 2 ? "Organisation details" : "Representative and consent"}</span></div>
          <div className="h-1.5 overflow-hidden rounded-full bg-[var(--surface)]"><div className="h-full rounded-full bg-[var(--teal)] transition-all" style={{ width: `${(step / 3) * 100}%` }}/></div>

          {step === 1 && (
            <div className="space-y-4">
              <label className={labelClass}>Organisation type<select required value={organization.organizationType} onChange={(e) => updateOrganization("organizationType", e.target.value)} className={inputClass}><option value="">Select organisation type</option>{ORGANIZATION_TYPES.map((value) => <option key={value}>{value}</option>)}</select></label>
              <label className={labelClass}>Registration or establishment status<select required value={organization.registrationStatus} onChange={(e) => updateOrganization("registrationStatus", e.target.value)} className={inputClass}><option value="">Select status</option>{REGISTRATION_STATUSES.map(([value,label]) => <option key={value} value={value}>{label}</option>)}</select></label>
              {organization.organizationType && <p className="rounded-xl bg-[var(--surface)] p-4 text-sm leading-6 text-[var(--muted)]">{organization.organizationType === "Government institution" ? "Public institutions can provide registration details or the establishing law, gazette notice or official reference." : organization.organizationType === "Educational institution" ? "Provide the institution subtype and applicable recognition or regulatory information." : organization.organizationType === "Healthcare institution" ? "Provide the facility subtype and applicable regulator or licensing information." : organization.organizationType === "Other" ? "You will be asked to describe the organisation so Platform Administration can classify the application." : "The following steps will request details and evidence appropriate to the organisation type and registration status."}</p>}
              <button type="button" onClick={continueFromType} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl bg-[var(--teal)] text-sm font-bold text-white">Continue <ArrowRight size={15}/></button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>Organisation display name<input required maxLength={200} value={organization.organizationDisplayName} onChange={(e) => updateOrganization("organizationDisplayName", e.target.value)} className={inputClass}/></label>
                <label className={labelClass}>Legal name (if different)<input maxLength={250} value={organization.legalName} onChange={(e) => updateOrganization("legalName", e.target.value)} className={inputClass}/></label>
                <label className={labelClass}>Industry / sector<input maxLength={120} value={organization.industrySector} onChange={(e) => updateOrganization("industrySector", e.target.value)} className={inputClass}/></label>
                <label className={labelClass}>Official organisation email<input required type="email" maxLength={320} value={organization.contactEmail} onChange={(e) => updateOrganization("contactEmail", e.target.value)} className={inputClass}/></label>
                <label className={labelClass}>Official organisation phone<input required type="tel" maxLength={20} value={organization.contactPhone} onChange={(e) => updateOrganization("contactPhone", e.target.value)} className={inputClass}/></label>
                <label className={labelClass}>Country code<input required minLength={2} maxLength={2} value={organization.countryCode} onChange={(e) => updateOrganization("countryCode", e.target.value.toUpperCase())} className={inputClass}/></label>
                <label className={labelClass}>County / region<input maxLength={160} value={organization.county} onChange={(e) => updateOrganization("county", e.target.value)} className={inputClass}/></label>
                <label className={labelClass}>City / locality<input maxLength={160} value={organization.city} onChange={(e) => updateOrganization("city", e.target.value)} className={inputClass}/></label>
              </div>
              <label className={labelClass}>Physical address<input required maxLength={2000} value={organization.physicalAddress} onChange={(e) => updateOrganization("physicalAddress", e.target.value)} className={inputClass}/></label>
              {registered && (
                <div className="grid gap-4 sm:grid-cols-2">
                  {requiresLegalStructure && <label className={labelClass}>Legal structure<select required value={organization.legalStructure} onChange={(e) => updateOrganization("legalStructure", e.target.value)} className={inputClass}><option value="">Select legal structure</option>{LEGAL_STRUCTURES.map((value) => <option key={value}>{value}</option>)}</select></label>}
                  <label className={labelClass}>Registration number<input required maxLength={100} value={organization.registrationNumber} onChange={(e) => updateOrganization("registrationNumber", e.target.value)} className={inputClass}/></label>
                  <label className={labelClass}>Registration authority<input required maxLength={160} value={organization.registrationAuthority} onChange={(e) => updateOrganization("registrationAuthority", e.target.value)} className={inputClass}/></label>
                  <label className={labelClass}>Registration date<input type="date" value={organization.registrationDate} onChange={(e) => updateOrganization("registrationDate", e.target.value)} className={inputClass}/></label>
                </div>
              )}
              {organization.registrationStatus === "established_by_law" && <label className={labelClass}>Establishing law / gazette / official reference<input required maxLength={500} value={organization.establishmentReference} onChange={(e) => updateOrganization("establishmentReference", e.target.value)} className={inputClass}/></label>}
              {educationOrHealth && <label className={labelClass}>Institution / facility subtype<input required maxLength={120} placeholder="e.g. university, primary school, clinic" value={organization.organizationSubtype} onChange={(e) => updateOrganization("organizationSubtype", e.target.value)} className={inputClass}/></label>}
              {organization.organizationType === "Other" && <label className={labelClass}>Describe the organisation<textarea required rows={3} maxLength={10000} value={organization.description} onChange={(e) => updateOrganization("description", e.target.value)} className={inputClass}/></label>}
              <label className={labelClass}>Additional organisation information (optional)<textarea rows={3} maxLength={10000} value={organization.governanceDescription} onChange={(e) => updateOrganization("governanceDescription", e.target.value)} className={inputClass}/></label>
              <div className="flex gap-3"><button type="button" onClick={() => setStep(1)} className="min-h-11 rounded-xl border border-[var(--line)] px-5 text-sm font-semibold text-[var(--navy)]">Back</button><button type="button" onClick={continueToRepresentative} className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--teal)] text-sm font-bold text-white">Continue <ArrowRight size={15}/></button></div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className={labelClass}>Representative first name<input required maxLength={100} value={organization.representativeFirstName} onChange={(e) => updateOrganization("representativeFirstName", e.target.value)} className={inputClass}/></label>
                <label className={labelClass}>Representative last name<input required maxLength={100} value={organization.representativeLastName} onChange={(e) => updateOrganization("representativeLastName", e.target.value)} className={inputClass}/></label>
                <label className={labelClass}>Representative email<input required type="email" maxLength={320} value={organization.representativeEmail} onChange={(e) => updateOrganization("representativeEmail", e.target.value)} className={inputClass}/></label>
                <label className={labelClass}>Position / title<input required maxLength={160} value={organization.representativePosition} onChange={(e) => updateOrganization("representativePosition", e.target.value)} className={inputClass}/></label>
                <label className={labelClass}>Relationship to organisation<input required maxLength={120} value={organization.registrationRelationship} onChange={(e) => updateOrganization("registrationRelationship", e.target.value)} className={inputClass}/></label>
              </div>
              <div className="space-y-3 rounded-2xl bg-[var(--surface)] p-4 text-sm leading-6 text-[var(--ink)]">
                <label className="flex items-start gap-3"><input type="checkbox" checked={authority} onChange={(e) => setAuthority(e.target.checked)} className="mt-1 h-4 w-4"/><span>I confirm that I am authorised to submit this application on behalf of the organisation and that the information provided is accurate.</span></label>
                <label className="flex items-start gap-3"><input type="checkbox" checked={organizationPrivacy} onChange={(e) => setOrganizationPrivacy(e.target.checked)} className="mt-1 h-4 w-4"/><span>I acknowledge the interim <Link href="/privacy" className="font-semibold text-[var(--teal-dark)] underline">AssetPass privacy notice</Link> for this application and representative details.</span></label>
                <label className="flex items-start gap-3"><input type="checkbox" checked={organizationMarketplaceTermsAccepted} onChange={(e) => setOrganizationMarketplaceTermsAccepted(e.target.checked)} className="mt-1 h-4 w-4"/><span>I am authorised to accept the current Marketplace participation conditions described in the interim <Link href="/terms" className="font-semibold text-[var(--teal-dark)] underline">Terms page</Link> on behalf of the organisation. I understand final legally reviewed terms will be required before live transactions.</span></label>
                <label className="flex items-start gap-3"><input type="checkbox" checked={organizationMarketplaceParticipationAccepted} onChange={(e) => setOrganizationMarketplaceParticipationAccepted(e.target.checked)} className="mt-1 h-4 w-4"/><span>I explicitly request Marketplace participation for this organisation. I understand this does not activate AssetPass App access or grant any individual the authority to list, sell, own or take custody of assets.</span></label>
              </div>
              <p className="muted text-xs leading-5">The representative email and official organisation email are recorded separately. The representative must later create or use an active, email-verified central AssetPass identity with the same representative email to accept the organisation claim invitation.</p>
              <div className="flex gap-3"><button type="button" onClick={() => setStep(2)} className="min-h-11 rounded-xl border border-[var(--line)] px-5 text-sm font-semibold text-[var(--navy)]">Back</button><button type="submit" disabled={busy} className="flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--teal)] text-sm font-bold text-white disabled:opacity-60">{busy ? "Submitting…" : "Submit organisation application"} <ArrowRight size={15}/></button></div>
            </div>
          )}
          {error && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
        </form>
      )}

      <p className="muted mt-7 border-t border-[var(--line)] pt-5 text-center text-sm">Already have an AssetPass identity? <Link href="/account/sign-in" className="font-bold text-[var(--teal-dark)] hover:underline">Sign in</Link></p>
    </section>
  );
}
