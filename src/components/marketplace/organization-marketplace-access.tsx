"use client";

import { useCallback, useEffect, useState } from "react";
import { apiFetch } from "@/features/authentication/auth-client";

type Organization = {
  id: string;
  displayName: string;
  category: string;
  status: string;
  permissions: string[];
  roles?: Array<{ key: string; name: string }>;
};
type Member = { id: string; status: string; user: { id: string; fullName: string; email: string; status: string } | null };
type AuthorityBasis = "organization_owner_approval" | "organization_admin_approval" | "documented_delegation" | "legal_representative_verification";
type Participation = {
  organizationId: string;
  marketplace: { active: boolean; grantedAt: string | null };
  representatives: Array<{
    id: string; userId: string; fullName: string; email: string; authorityBasis: AuthorityBasis;
    authorityReference: string | null; effectiveAt: string; expiresAt: string | null;
    revokedAt: string | null; revocationReason: string | null;
    membershipStatus: string; accountStatus: string; approvalStatus: string;
  }>;
  consentHistory: Array<{
    id: string; action: "opted_in" | "opted_out"; sourceApplication: "assetpass_app" | "marketplace";
    authorityRoleKey: string; authorityMembershipId: string; consentVersion: string | null;
    acknowledgementText: string | null; reason: string | null; recordedAt: string;
    actorName: string; actorEmail: string;
  }>;
  consentVersion: string;
  acknowledgementText: string;
};
const labels: Record<AuthorityBasis, string> = {
  organization_owner_approval: "Organisation Owner approval",
  organization_admin_approval: "Organisation Administrator approval",
  documented_delegation: "Documented delegation",
  legal_representative_verification: "Legal representative authority record",
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await apiFetch(path, init);
  const payload = await response.json().catch(() => null) as (T & { message?: string | string[] }) | null;
  if (!response.ok) {
    const message = payload && "message" in payload ? payload.message : "The request could not be completed.";
    throw new Error(Array.isArray(message) ? message.join(", ") : message || "The request could not be completed.");
  }
  return payload as T;
}

function OrganizationCard({ organization }: { organization: Organization }) {
  const [data, setData] = useState<Participation | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [acknowledged, setAcknowledged] = useState(false);
  const [memberId, setMemberId] = useState("");
  const roleKeys = organization.roles?.map((role) => role.key) ?? [];
  const authorityOptions: AuthorityBasis[] = [
    ...(roleKeys.includes("organization_owner") ? ["organization_owner_approval" as const] : []),
    ...(roleKeys.includes("organization_admin") ? ["organization_admin_approval" as const] : []),
    "documented_delegation",
    "legal_representative_verification",
  ];
  const [basis, setBasis] = useState<AuthorityBasis>(
    roleKeys.includes("organization_owner") ? "organization_owner_approval"
      : roleKeys.includes("organization_admin") ? "organization_admin_approval"
      : "documented_delegation",
  );
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const refresh = useCallback(async () => {
    const [participation, organizationMembers] = await Promise.all([
      request<Participation>(`/organizations/${organization.id}/marketplace/participation`),
      request<Member[]>(`/organizations/${organization.id}/members`),
    ]);
    setData(participation);
    setMembers(organizationMembers);
  }, [organization.id]);

  useEffect(() => {
    let mounted = true;
    Promise.all([
      request<Participation>(`/organizations/${organization.id}/marketplace/participation`),
      request<Member[]>(`/organizations/${organization.id}/members`),
    ]).then(([participation, organizationMembers]) => {
      if (!mounted) return;
      setData(participation); setMembers(organizationMembers);
    }).catch((cause: unknown) => {
      if (mounted) setError(cause instanceof Error ? cause.message : "Unable to load organisation Marketplace settings.");
    }).finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, [organization.id]);

  async function enable() {
    if (!data || !acknowledged) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await request(`/organizations/${organization.id}/application-entitlements/marketplace/opt-in`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ acknowledgementAccepted: true, consentVersion: data.consentVersion, sourceApplication: "marketplace" }),
      });
      setAcknowledged(false); await refresh(); setNotice("Organisation Marketplace participation is active.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to enable Marketplace participation."); }
    finally { setBusy(false); }
  }

  async function disable() {
    const reason = window.prompt("Why is the organisation turning off Marketplace participation?");
    if (!reason?.trim()) return;
    if (!window.confirm("Turn off organisation Marketplace participation? All active representative grants will also be revoked.")) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await request(`/organizations/${organization.id}/application-entitlements/marketplace/revoke`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason: reason.trim(), sourceApplication: "marketplace" }),
      });
      await refresh(); setNotice("Marketplace participation and active representative grants were revoked.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to turn off Marketplace participation."); }
    finally { setBusy(false); }
  }

  async function grant(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!memberId) return;
    if ((basis === "documented_delegation" || basis === "legal_representative_verification") && !reference.trim()) {
      setError("An authority reference is required for this basis."); return;
    }
    setBusy(true); setError(""); setNotice("");
    try {
      await request(`/organizations/${organization.id}/marketplace/representatives`, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: memberId, authorityBasis: basis, ...(reference.trim() ? { authorityReference: reference.trim() } : {}) }),
      });
      setMemberId(""); setReference(""); await refresh(); setNotice("Marketplace representative authority was recorded.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to grant representative authority."); }
    finally { setBusy(false); }
  }

  async function revoke(grantId: string) {
    const reason = window.prompt("Reason for revoking this representative's Marketplace authority?");
    if (!reason?.trim()) return;
    setBusy(true); setError(""); setNotice("");
    try {
      await request(`/organizations/${organization.id}/marketplace/representatives/${grantId}/revoke`, {
        method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reason: reason.trim() }),
      });
      await refresh(); setNotice("Representative authority was revoked.");
    } catch (cause) { setError(cause instanceof Error ? cause.message : "Unable to revoke representative authority."); }
    finally { setBusy(false); }
  }

  if (loading) return <article className="rounded-2xl border border-[var(--line)] bg-white p-5 text-sm text-[var(--muted)]">Loading {organization.displayName}…</article>;
  return (
    <article className="rounded-2xl border border-[var(--line)] bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h3 className="font-bold text-[var(--navy)]">{organization.displayName}</h3><p className="muted mt-1 text-xs">{organization.category}</p></div>
        <span className={data?.marketplace.active ? "rounded-full bg-[#eaf7f3] px-3 py-1 text-xs font-bold text-[var(--teal-dark)]" : "rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600"}>{data?.marketplace.active ? "Marketplace active" : "Not participating"}</span>
      </div>
      {error && <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}
      {notice && <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">{notice}</p>}
      {!data ? <p className="muted mt-3 text-sm">{error || "Marketplace settings are unavailable."}</p> : !data.marketplace.active ? (
        <div className="mt-4 rounded-xl bg-[var(--surface)] p-4">
          <p className="text-xs font-bold text-[var(--navy)]">Participation notice · {data.consentVersion}</p>
          <p className="muted mt-2 text-sm leading-6">{data.acknowledgementText}</p>
          <label className="mt-3 flex items-start gap-2 text-xs leading-5 text-[var(--ink)]"><input type="checkbox" checked={acknowledged} onChange={(event) => setAcknowledged(event.target.checked)} className="mt-1"/><span>I am authorised to make this decision for the organisation and accept the notice on its behalf.</span></label>
          <button type="button" onClick={() => void enable()} disabled={busy || !acknowledged} className="mt-3 min-h-10 rounded-lg bg-[var(--teal)] px-4 text-sm font-bold text-white disabled:opacity-50">{busy ? "Saving…" : "Enable Marketplace participation"}</button>
        </div>
      ) : (
        <div className="mt-4">
          <p className="muted text-sm">Enabled {data.marketplace.grantedAt ? new Date(data.marketplace.grantedAt).toLocaleString() : ""}. App access and organisation membership are unchanged.</p>
          <button type="button" onClick={() => void disable()} disabled={busy} className="mt-3 min-h-10 rounded-lg border border-rose-200 px-4 text-sm font-semibold text-rose-700 disabled:opacity-50">Turn off organisation Marketplace participation</button>
          <div className="mt-5 border-t border-[var(--line)] pt-4">
            <h4 className="text-sm font-bold text-[var(--navy)]">Marketplace representatives</h4>
            <p className="muted mt-1 text-xs">Only approved, active organisation members may receive explicit representation authority.</p>
            <form onSubmit={(event) => void grant(event)} className="mt-3 grid gap-2 sm:grid-cols-2">
              <select required value={memberId} onChange={(event) => setMemberId(event.target.value)} className="min-h-10 rounded-lg border border-[var(--line)] bg-white px-3 text-sm"><option value="">Select active member</option>{members.filter((m) => m.status === "active" && m.user?.status === "active").map((m) => m.user && <option key={m.user.id} value={m.user.id}>{m.user.fullName} · {m.user.email}</option>)}</select>
              <select value={basis} onChange={(event) => setBasis(event.target.value as AuthorityBasis)} className="min-h-10 rounded-lg border border-[var(--line)] bg-white px-3 text-sm">{authorityOptions.map((key) => <option key={key} value={key}>{labels[key]}</option>)}</select>
              {(basis === "documented_delegation" || basis === "legal_representative_verification") && <input required value={reference} onChange={(event) => setReference(event.target.value)} maxLength={2000} placeholder="Authority / evidence reference" className="min-h-10 rounded-lg border border-[var(--line)] px-3 text-sm sm:col-span-2"/>}
              <button type="submit" disabled={busy || !memberId || ((basis === "documented_delegation" || basis === "legal_representative_verification") && !reference.trim())} className="min-h-10 rounded-lg bg-[var(--navy)] px-4 text-sm font-bold text-white disabled:opacity-50">Grant representative authority</button>
            </form>
            <div className="mt-3 space-y-2">{data.representatives.map((rep) => {
              const expired = rep.expiresAt ? new Date(rep.expiresAt).getTime() <= Date.now() : false;
              const eligible = rep.membershipStatus === "active" && rep.accountStatus === "active" && rep.approvalStatus === "approved";
              const current = !rep.revokedAt && !expired && new Date(rep.effectiveAt).getTime() <= Date.now() && eligible;
              return <div key={rep.id} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[var(--surface)] p-3">
                <div><p className="text-sm font-semibold text-[var(--ink)]">{rep.fullName} · {rep.email}</p><p className="muted mt-1 text-xs">{labels[rep.authorityBasis]}{rep.expiresAt ? ` · Expires ${new Date(rep.expiresAt).toLocaleDateString()}` : ""}{rep.revocationReason ? ` · ${rep.revocationReason}` : ""}</p></div>
                <div className="flex items-center gap-2"><span className="text-xs text-[var(--muted)]">{rep.revokedAt ? "Revoked" : expired ? "Expired" : !eligible ? "Not currently eligible" : current ? "Active" : "Scheduled"}</span>{current && <button type="button" onClick={() => void revoke(rep.id)} disabled={busy} className="text-xs font-semibold text-rose-700 underline">Revoke</button>}</div>
              </div>;
            })}</div>
          </div>
        </div>
      )}
      <div className="mt-5 border-t border-[var(--line)] pt-4">
        <h4 className="text-sm font-bold text-[var(--navy)]">Consent history</h4>
        <div className="mt-2 space-y-2">{data?.consentHistory.map((entry) => <div key={entry.id} className="rounded-lg bg-[var(--surface)] p-3"><p className="text-xs font-semibold text-[var(--ink)]">{entry.action === "opted_in" ? "Participation enabled" : "Participation disabled"} by {entry.actorName}</p><p className="muted mt-1 text-xs">{new Date(entry.recordedAt).toLocaleString()} · Via {entry.sourceApplication === "assetpass_app" ? "AssetPass App" : "Marketplace"} · Authorised as {entry.authorityRoleKey.replaceAll("_", " ")}{entry.consentVersion ? ` · Version ${entry.consentVersion}` : ""}{entry.reason ? ` · ${entry.reason}` : ""}</p></div>)}</div>
      </div>
    </article>
  );
}

export function OrganizationMarketplaceAccess({ organizations }: { organizations: Organization[] }) {
  const manageable = organizations.filter((organization) => organization.permissions?.includes("organization.marketplace.manage"));
  if (manageable.length === 0) return null;
  return (
    <section className="mt-7 rounded-2xl border border-[var(--line)] bg-[var(--surface)] p-5">
      <div><h2 className="text-base font-bold text-[var(--navy)]">Organisation Marketplace participation</h2><p className="muted mt-1 text-sm leading-6">Manage participation and explicitly authorised representatives for organisations where your current role grants the Marketplace management permission.</p></div>
      <div className="mt-4 space-y-4">{manageable.map((organization) => <OrganizationCard key={organization.id} organization={organization}/>)}</div>
    </section>
  );
}
