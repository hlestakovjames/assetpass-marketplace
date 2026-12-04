"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, RefreshCw, ShieldCheck, Upload } from "lucide-react";

type ApplicationSession = {
  applicationId: string;
  status: string;
  sourceApplication?: string;
  marketplaceParticipationAcknowledgedAt?: string | null;
  marketplaceConsentVersion?: string | null;
  representative: { firstName: string; lastName: string; email: string };
  organization: { id: string; displayName: string; status: string } | null;
  submittedAt: string;
  updatedAt: string;
  requiredEvidenceTypes: string[];
  evidence: Array<{
    id: string;
    evidenceType: string;
    originalFileName: string;
    contentType: string;
    fileSizeBytes: number;
    uploadStatus: string;
    reviewStatus: string;
    uploadedAt: string | null;
    reviewedAt: string | null;
  }>;
};

export function OrganizationApplicationStatus() {
  const [application, setApplication] = useState<ApplicationSession | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [evidenceType, setEvidenceType] = useState("representative_authority");
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const token = window.sessionStorage.getItem("assetpass.marketplace.organizationOnboarding.token");
    if (!token) {
      setError("This temporary application session is unavailable in this browser. Use the application reference and representative email if you need help from AssetPass support.");
      setLoading(false);
      return;
    }
    try {
      const response = await fetch("/api/v1/organizations/onboarding/session", {
        method: "GET",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          Accept: "application/json",
          "X-Organization-Onboarding-Session": token,
        },
      });
      const payload = await response.json().catch(() => null) as ApplicationSession | { message?: unknown } | null;
      if (!response.ok || !payload || !("applicationId" in payload)) {
        const message = payload && "message" in payload && typeof payload.message === "string"
          ? payload.message
          : "Unable to retrieve the organisation application status.";
        throw new Error(message);
      }
      setApplication(payload);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Unable to retrieve the organisation application status.");
    } finally {
      setLoading(false);
    }
  }, []);

  async function uploadEvidence() {
    if (!selectedFile) {
      setUploadError("Choose a PDF, JPEG or PNG evidence file first.");
      return;
    }
    if (selectedFile.size < 1 || selectedFile.size > 10 * 1024 * 1024) {
      setUploadError("Evidence files must be between 1 byte and 10 MB.");
      return;
    }
    if (!["application/pdf", "image/jpeg", "image/png"].includes(selectedFile.type)) {
      setUploadError("Evidence files must be PDF, JPEG or PNG.");
      return;
    }
    const token = window.sessionStorage.getItem("assetpass.marketplace.organizationOnboarding.token");
    if (!token) {
      setUploadError("The temporary application session is unavailable. Submit a new application or contact AssetPass support.");
      return;
    }
    setUploading(true);
    setUploadError("");
    try {
      const createResponse = await fetch("/api/v1/organizations/onboarding/session/evidence/upload-url", {
        method: "POST",
        credentials: "same-origin",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          "X-Organization-Onboarding-Session": token,
        },
        body: JSON.stringify({
          evidenceType,
          originalFileName: selectedFile.name,
          contentType: selectedFile.type,
          fileSizeBytes: selectedFile.size,
        }),
      });
      const upload = await createResponse.json().catch(() => ({})) as {
        evidenceId?: string;
        uploadUrl?: string;
        method?: "PUT";
        headers?: Record<string, string>;
        message?: unknown;
      };
      if (!createResponse.ok || !upload.evidenceId || !upload.uploadUrl || !upload.headers) {
        throw new Error(typeof upload.message === "string" ? upload.message : "Unable to prepare a private evidence upload.");
      }

      const storageResponse = await fetch(upload.uploadUrl, {
        method: upload.method ?? "PUT",
        headers: upload.headers,
        body: selectedFile,
      });
      if (!storageResponse.ok) {
        throw new Error("The private storage upload failed. Please retry; if this continues, contact AssetPass support.");
      }

      const completeResponse = await fetch(
        `/api/v1/organizations/onboarding/session/evidence/${encodeURIComponent(upload.evidenceId)}/complete`,
        {
          method: "POST",
          credentials: "same-origin",
          cache: "no-store",
          headers: {
            Accept: "application/json",
            "X-Organization-Onboarding-Session": token,
          },
        },
      );
      const completed = await completeResponse.json().catch(() => ({})) as { message?: unknown };
      if (!completeResponse.ok) {
        throw new Error(typeof completed.message === "string" ? completed.message : "The uploaded evidence could not be verified.");
      }
      setSelectedFile(null);
      await load();
    } catch (cause) {
      setUploadError(cause instanceof Error ? cause.message : "Unable to upload organisation evidence.");
    } finally {
      setUploading(false);
    }
  }

  useEffect(() => {
    void Promise.resolve().then(() => load());
  }, [load]);

  return (
    <section className="rounded-3xl border border-[var(--line)] bg-white p-7 shadow-sm sm:p-9">
      <Link href="/" className="inline-flex items-center gap-2 text-sm font-semibold text-[var(--muted)] hover:text-[var(--navy)]"><ArrowLeft size={15}/> Back to Marketplace</Link>
      <span className="mt-7 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#eaf7f3] text-[var(--teal-dark)]"><ShieldCheck size={23}/></span>
      <p className="eyebrow mt-6">Restricted application session</p>
      <h1 className="mt-2 text-2xl font-extrabold text-[var(--navy)]">Organisation application status</h1>
      <p className="muted mt-3 text-sm leading-6">This temporary session can only view the organisation application submitted from this browser. It is separate from an AssetPass account.</p>
      {loading && <p className="mt-6 text-sm text-[var(--muted)]">Loading application status…</p>}
      {error && <div role="alert" className="mt-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm leading-6 text-rose-800">{error}</div>}
      {application && (
        <div className="mt-6 space-y-4">
          <div className="rounded-2xl bg-[var(--surface)] p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Organisation</p>
            <h2 className="mt-2 text-lg font-bold text-[var(--navy)]">{application.organization?.displayName ?? "Organisation details pending"}</h2>
            <p className="mt-2 text-sm text-[var(--muted)]">Application status: <strong className="capitalize text-[var(--ink)]">{application.status.replaceAll("_", " ")}</strong></p>
            <p className="mt-1 text-sm text-[var(--muted)]">Organisation status: <strong className="capitalize text-[var(--ink)]">{(application.organization?.status ?? "unknown").replaceAll("_", " ")}</strong></p>
          </div>
          <div className="rounded-2xl border border-[var(--line)] p-5">
            <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Named representative</p>
            <p className="mt-2 text-sm font-semibold text-[var(--ink)]">{application.representative.firstName} {application.representative.lastName}</p>
            <p className="mt-1 break-all text-sm text-[var(--muted)]">{application.representative.email}</p>
          </div>
          <section className="rounded-2xl border border-[var(--line)] p-5">
            <h2 className="text-base font-bold text-[var(--navy)]">Required organisation evidence</h2>
            <p className="muted mt-2 text-sm leading-6">Upload the evidence requested for this organisation type and registration status. Files are sent directly to private storage using a short-lived upload URL, then verified by AssetPass.</p>
            <div className="mt-4 space-y-3">
              {(application.requiredEvidenceTypes ?? []).map((requiredType) => {
                const matching = application.evidence?.filter((item) => item.evidenceType === requiredType) ?? [];
                const accepted = matching.some((item) => item.uploadStatus === "uploaded" && item.reviewStatus === "accepted");
                return (
                  <div key={requiredType} className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface)] p-3">
                    <div>
                      <p className="text-sm font-semibold text-[var(--ink)]">{requiredType.replaceAll("_", " ")}</p>
                      <p className="mt-1 text-xs text-[var(--muted)]">{matching.length ? matching.map((item) => item.reviewStatus.replaceAll("_", " ")).join(", ") : "Not uploaded"}</p>
                    </div>
                    <span className={accepted ? "text-xs font-bold text-[var(--teal-dark)]" : "text-xs font-semibold text-amber-700"}>{accepted ? "Accepted" : "Required"}</span>
                  </div>
                );
              })}
            </div>
            <div className="mt-5 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
              <label className="text-xs font-bold text-[var(--ink)]">Evidence category
                <select value={evidenceType} onChange={(event) => setEvidenceType(event.target.value)} className="mt-2 min-h-11 w-full rounded-xl border border-[var(--line)] bg-white px-3 text-sm font-normal">
                  <option value="representative_authority">Representative authority</option>
                  <option value="registration_certificate">Registration certificate</option>
                  <option value="establishment_instrument">Establishment instrument</option>
                  <option value="governing_document">Governing document</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <label className="text-xs font-bold text-[var(--ink)]">Evidence file
                <input type="file" accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png" onChange={(event) => setSelectedFile(event.target.files?.[0] ?? null)} className="mt-2 block min-h-11 w-full rounded-xl border border-[var(--line)] bg-white px-3 py-2 text-xs font-normal"/>
              </label>
              <button type="button" onClick={() => void uploadEvidence()} disabled={uploading || !selectedFile} className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[var(--teal)] px-4 text-sm font-bold text-white disabled:opacity-50"><Upload size={15}/>{uploading ? "Uploading…" : "Upload"}</button>
            </div>
            {uploadError && <p role="alert" className="mt-3 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs leading-5 text-rose-700">{uploadError}</p>}
            {(application.evidence?.length ?? 0) > 0 && (
              <div className="mt-5 border-t border-[var(--line)] pt-4">
                <p className="text-xs font-bold uppercase tracking-wide text-[var(--muted)]">Uploaded files</p>
                <ul className="mt-2 space-y-2">
                  {application.evidence.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 rounded-xl bg-[var(--surface)] p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[var(--ink)]">{item.originalFileName}</p>
                        <p className="mt-1 text-xs text-[var(--muted)]">{item.evidenceType.replaceAll("_", " ")} · {Math.ceil(item.fileSizeBytes / 1024)} KB</p>
                      </div>
                      <span className="shrink-0 text-xs font-semibold capitalize text-[var(--muted)]">{item.uploadStatus.replaceAll("_", " ")} · {item.reviewStatus.replaceAll("_", " ")}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
          <p className="text-xs leading-5 text-[var(--muted)]">The named representative must verify this email address to complete the mailbox check and allow the organisation application to proceed through its activation path. Email verification confirms control of the mailbox; it does not certify the organisation&apos;s legal existence or the representative&apos;s authority. This application session does not grant App access or representative authority.</p>
        </div>
      )}
      <button type="button" onClick={() => void load()} disabled={loading} className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-xl border border-[var(--line)] px-4 text-sm font-semibold text-[var(--navy)] disabled:opacity-50"><RefreshCw size={15}/> Refresh status</button>
    </section>
  );
}
