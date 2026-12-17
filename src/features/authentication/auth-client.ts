export type AuthenticatedUser = {
  id: string;
  fullName: string;
  email: string;
  status: string;
  applicationEntitlements?: {
    assetpassApp: { active: boolean; grantedAt: string | null };
    marketplace: { active: boolean; grantedAt: string | null };
  };
  marketplaceOrganizationRepresentations?: Array<{
    grantId: string;
    organizationId: string;
    displayName: string;
    effectiveAt: string;
    expiresAt: string | null;
    authorityBasis: string;
  }>;
  /** Backend-resolved Marketplace Administrator appointment; never inferred from a Platform role. */
  marketplaceAdministrator?: {
    active: boolean;
    appointmentId: string | null;
    permissions: string[];
  };
  /** Effective Marketplace administration authority, including the protected Global Administrator grant. */
  marketplaceAdministration?: {
    globalAdministrator: boolean;
    active: boolean;
    appointmentId: string | null;
    permissions: string[];
  };
  profile?: unknown;
  platformRoles?: string[];
  platformPermissions?: string[];
  /** Resource-scoped listing capabilities supplied by the backend when seller-authority contracts are available. */
  marketplaceListingCapabilities?: string[];
  organizations?: unknown[];
  availableWorkspaces?: unknown[];
  defaultWorkspace?: unknown;
};

export type LoginResponse = {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
  user: AuthenticatedUser;
};

type RefreshResponse = {
  accessToken: string;
  tokenType: "Bearer";
  expiresIn: number;
};

type AuthListener = (user: AuthenticatedUser | null) => void;

const API_BASE_URL = "/api/v1";
let accessToken: string | null = null;
let csrfToken: string | null = null;
let currentUser: AuthenticatedUser | null = null;
let refreshInFlight: Promise<string | null> | null = null;
let restoreInFlight: Promise<AuthenticatedUser | null> | null = null;
const listeners = new Set<AuthListener>();

function notify() {
  for (const listener of listeners) listener(currentUser);
}

function setAuthenticatedState(token: string, user: AuthenticatedUser) {
  accessToken = token;
  currentUser = user;
  notify();
}

function clearLocalSession() {
  accessToken = null;
  csrfToken = null;
  currentUser = null;
  notify();
}

async function readPayload<T>(response: Response): Promise<T | null> {
  return response.json().catch(() => null) as Promise<T | null>;
}

async function isInvalidCsrfResponse(response: Response): Promise<boolean> {
  if (response.status !== 403) return false;
  const payload = await response.clone().json().catch(() => null) as { message?: unknown } | null;
  return payload?.message === "Invalid CSRF token.";
}

function errorMessage(payload: unknown, fallback: string): string {
  if (payload && typeof payload === "object" && "message" in payload) {
    const message = (payload as { message?: unknown }).message;
    if (typeof message === "string") return message;
    if (Array.isArray(message) && message.every((item) => typeof item === "string")) {
      return message.join(", ");
    }
  }
  return fallback;
}

export function subscribeToAuth(listener: AuthListener): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getCurrentUser(): AuthenticatedUser | null {
  return currentUser;
}

export function getAccessToken(): string | null {
  return accessToken;
}

let csrfBootstrapInFlight: Promise<string> | null = null;

async function bootstrapCsrfToken(): Promise<string> {
  if (csrfBootstrapInFlight) return csrfBootstrapInFlight;
  const operation = (async () => {
    const response = await fetch(`${API_BASE_URL}/auth/csrf`, {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    const payload = await readPayload<{ csrfToken?: string }>(response);
    if (!response.ok || typeof payload?.csrfToken !== "string") {
      throw new Error(errorMessage(payload, "Unable to establish a secure sign-in session."));
    }
    csrfToken = payload.csrfToken;
    return csrfToken;
  })();
  csrfBootstrapInFlight = operation;
  try {
    return await operation;
  } finally {
    if (csrfBootstrapInFlight === operation) csrfBootstrapInFlight = null;
  }
}

export async function login(email: string, password: string): Promise<LoginResponse> {
  const response = await fetch(`${API_BASE_URL}/auth/login`, {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const payload = await readPayload<LoginResponse & { message?: unknown }>(response);
  if (!response.ok) {
    throw new Error(errorMessage(payload, "Unable to sign in. Check your credentials and try again."));
  }
  if (!payload || typeof payload.accessToken !== "string" || !payload.user || typeof payload.user.id !== "string") {
    throw new Error("The authentication service returned an invalid response.");
  }
  accessToken = payload.accessToken;
  try {
    await bootstrapCsrfToken();
  } catch (error) {
    clearLocalSession();
    throw error;
  }
  setAuthenticatedState(payload.accessToken, payload.user);
  return payload;
}

export async function refreshAccessToken(): Promise<string | null> {
  if (refreshInFlight) return refreshInFlight;
  const operation = (async () => {
    let token = csrfToken ?? (await bootstrapCsrfToken());
    const makeRefreshRequest = () => fetch(`${API_BASE_URL}/auth/refresh`, {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { Accept: "application/json", "X-CSRF-Token": token },
    });
    let response = await makeRefreshRequest();
    if (await isInvalidCsrfResponse(response)) {
      token = await bootstrapCsrfToken();
      response = await makeRefreshRequest();
    }
    const payload = await readPayload<RefreshResponse>(response);
    if (!response.ok || typeof payload?.accessToken !== "string") {
      clearLocalSession();
      return null;
    }
    accessToken = payload.accessToken;
    return payload.accessToken;
  })();
  refreshInFlight = operation;
  try {
    return await operation;
  } finally {
    if (refreshInFlight === operation) refreshInFlight = null;
  }
}

export async function restoreSession(): Promise<AuthenticatedUser | null> {
  if (restoreInFlight) return restoreInFlight;
  const operation = (async () => {
    await bootstrapCsrfToken();
    const token = await refreshAccessToken();
    if (!token) return null;
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: { Accept: "application/json", Authorization: `Bearer ${token}` },
    });
    const user = await readPayload<AuthenticatedUser>(response);
    if (!response.ok || !user || typeof user.id !== "string") {
      clearLocalSession();
      return null;
    }
    setAuthenticatedState(token, user);
    return user;
  })();
  restoreInFlight = operation;
  try {
    return await operation;
  } finally {
    if (restoreInFlight === operation) restoreInFlight = null;
  }
}

export async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  const method = (init.method ?? "GET").toUpperCase();
  const csrfRequired = ["POST", "PUT", "PATCH", "DELETE"].includes(method);
  let requestCsrfToken = csrfRequired
    ? csrfToken ?? (await bootstrapCsrfToken())
    : null;
  const makeRequest = (bearerToken: string | null) => {
    const headers = new Headers(init.headers);
    headers.set("Accept", "application/json");
    if (bearerToken) headers.set("Authorization", `Bearer ${bearerToken}`);
    if (requestCsrfToken) headers.set("X-CSRF-Token", requestCsrfToken);
    return fetch(`${API_BASE_URL}${normalizedPath}`, {
      ...init, headers, credentials: "same-origin", cache: "no-store",
    });
  };
  const sendWithCsrfRecovery = async (bearerToken: string | null): Promise<Response> => {
    let response = await makeRequest(bearerToken);
    if (csrfRequired && await isInvalidCsrfResponse(response)) {
      requestCsrfToken = await bootstrapCsrfToken();
      response = await makeRequest(bearerToken);
    }
    return response;
  };
  let response = await sendWithCsrfRecovery(accessToken);
  if (response.status !== 401 || !accessToken) return response;
  const refreshed = await refreshAccessToken();
  if (!refreshed) return response;
  response = await sendWithCsrfRecovery(refreshed);
  return response;
}



export async function optInMarketplace(): Promise<void> {
  const response = await apiFetch("/auth/application-entitlements/marketplace/opt-in", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ acknowledgementAccepted: true, marketplaceTermsAccepted: true }),
  });
  const payload = await readPayload<{ message?: unknown }>(response);
  if (!response.ok) {
    throw new Error(errorMessage(payload, "Unable to activate Marketplace participation."));
  }
  await restoreSession();
}

export async function revokeMarketplace(reason: string): Promise<void> {
  const response = await apiFetch("/auth/application-entitlements/marketplace/revoke", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason }),
  });
  const payload = await readPayload<{ message?: unknown }>(response);
  if (!response.ok) {
    throw new Error(errorMessage(payload, "Unable to revoke Marketplace participation."));
  }
  await restoreSession();
}

export async function verifyEmailAddress(token: string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/auth/verify-email`, {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ token }),
  });
  const payload = await readPayload<{ message?: unknown }>(response);
  if (!response.ok) throw new Error(errorMessage(payload, "This verification link is invalid or has expired."));
  return { message: typeof payload?.message === "string" ? payload.message : "Your email address has been verified. You can now sign in." };
}

export async function resendEmailVerification(email: string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/auth/resend-verification`, {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ email }),
  });
  const payload = await readPayload<{ message?: unknown }>(response);
  if (!response.ok) throw new Error(errorMessage(payload, "Unable to request another verification email."));
  return { message: typeof payload?.message === "string" ? payload.message : "If the address can be registered, a verification email will be sent shortly." };
}

export async function verifyOrganizationOnboardingEmail(token: string): Promise<{ message: string; onboardingSessionToken: string; onboardingSessionExpiresAt: string }> {
  const response = await fetch(`${API_BASE_URL}/organizations/onboarding/verify-email`, {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ token }),
  });
  const payload = await readPayload<{ message?: unknown; onboardingSessionToken?: unknown; onboardingSessionExpiresAt?: unknown }>(response);
  if (!response.ok) throw new Error(errorMessage(payload, "This organisation verification link is invalid or has expired."));
  if (typeof payload?.onboardingSessionToken !== "string" || typeof payload.onboardingSessionExpiresAt !== "string") {
    throw new Error("The organisation onboarding session could not be restored. Please contact support.");
  }
  return {
    message: typeof payload.message === "string" ? payload.message : "Representative email verified. Your organisation application has entered review.",
    onboardingSessionToken: payload.onboardingSessionToken,
    onboardingSessionExpiresAt: payload.onboardingSessionExpiresAt,
  };
}

export async function resendOrganizationOnboardingVerification(representativeEmail: string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/organizations/onboarding/resend-verification`, {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ representativeEmail }),
  });
  const payload = await readPayload<{ message?: unknown }>(response);
  if (!response.ok) throw new Error(errorMessage(payload, "Unable to request another representative verification email."));
  return { message: typeof payload?.message === "string" ? payload.message : "If a pending organisation application exists, a verification email will be sent." };
}

export async function requestPasswordReset(email: string): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/auth/password-reset/request`, {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ email }),
  });
  const payload = await readPayload<{ message?: string }>(response);
  if (!response.ok) {
    throw new Error(errorMessage(payload, "Unable to request password reset. Please try again."));
  }
  return { message: payload?.message ?? "If an account exists for that email address, password reset instructions will be sent shortly." };
}

export async function resetPassword(token: string, newPassword: string): Promise<void> {
  const response = await fetch(`${API_BASE_URL}/auth/password-reset/confirm`, {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ token, newPassword }),
  });
  const payload = await readPayload<{ message?: unknown }>(response);
  if (!response.ok) {
    throw new Error(errorMessage(payload, "This reset link is invalid or has expired."));
  }
  clearLocalSession();
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<void> {
  if (!accessToken) throw new Error("Your session has expired. Sign in again.");
  const token = csrfToken ?? (await bootstrapCsrfToken());
  const response = await fetch(`${API_BASE_URL}/auth/change-password`, {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${accessToken}`,
      "X-CSRF-Token": token,
    },
    body: JSON.stringify({ currentPassword, newPassword }),
  });
  const payload = await readPayload<{ message?: unknown }>(response);
  if (!response.ok) {
    throw new Error(errorMessage(payload, "Unable to change your password. Please try again."));
  }
  clearLocalSession();
}

export async function logout(): Promise<void> {
  try {
    const token = csrfToken ?? (await bootstrapCsrfToken());
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: { Accept: "application/json", "X-CSRF-Token": token },
    });
  } finally {
    clearLocalSession();
  }
}
