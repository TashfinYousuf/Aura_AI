// Lightweight Supabase Auth client using the official Auth HTTP API.
// Keeps the browser session in localStorage and uses PKCE for OAuth redirects.
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export type AuraUser = {
  id: string;
  email?: string;
  user_metadata?: Record<string, unknown>;
};

export type AuraSession = {
  access_token: string;
  refresh_token: string;
  expires_at: number;
  user: AuraUser;
};

const SESSION_KEY = "aura_supabase_session";
const VERIFIER_KEY = "aura_supabase_pkce_verifier";

function config() {
  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    throw new Error("Supabase is not configured. Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY.");
  }
  return { url: SUPABASE_URL.replace(/\/$/, ""), key: SUPABASE_ANON_KEY };
}

function emitAuthChange() {
  if (typeof window !== "undefined") window.dispatchEvent(new Event("aura-auth-change"));
}

function readStoredSession(): AuraSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) as AuraSession : null;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

function saveSession(session: AuraSession | null) {
  if (typeof window === "undefined") return;
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
  emitAuthChange();
}

async function authRequest(path: string, init: RequestInit = {}) {
  const { url, key } = config();
  const response = await fetch(`${url}/auth/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      "Content-Type": "application/json",
      ...(init.headers || {}),
    },
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(payload.msg || payload.message || payload.error_description || payload.error || "Authentication request failed.");
  }
  return payload;
}

function normalizeSession(payload: any): AuraSession | null {
  if (!payload?.access_token || !payload?.refresh_token || !payload?.user?.id) return null;
  return {
    access_token: payload.access_token,
    refresh_token: payload.refresh_token,
    expires_at: payload.expires_at || Math.floor(Date.now() / 1000) + (payload.expires_in || 3600),
    user: payload.user,
  };
}

export async function getSession(): Promise<AuraSession | null> {
  const current = readStoredSession();
  if (!current) return null;
  if (current.expires_at > Math.floor(Date.now() / 1000) + 60) return current;
  try {
    const refreshed = await authRequest("token?grant_type=refresh_token", {
      method: "POST",
      body: JSON.stringify({ refresh_token: current.refresh_token }),
    });
    const next = normalizeSession(refreshed);
    saveSession(next);
    return next;
  } catch {
    saveSession(null);
    return null;
  }
}

export function onAuthStateChange(callback: (session: AuraSession | null) => void) {
  const listener = async () => callback(await getSession());
  window.addEventListener("aura-auth-change", listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener("aura-auth-change", listener);
    window.removeEventListener("storage", listener);
  };
}

export async function signInWithPassword(email: string, password: string) {
  const payload = await authRequest("token?grant_type=password", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  const session = normalizeSession(payload);
  if (session) saveSession(session);
  return { session, user: payload.user };
}

export async function signUpWithPassword(email: string, password: string) {
  const { verifier, challenge } = await createPkceChallenge();
  sessionStorage.setItem(VERIFIER_KEY, verifier);
  const payload = await authRequest(`signup?code_challenge=${encodeURIComponent(challenge)}&code_challenge_method=s256`, {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  const session = normalizeSession(payload);
  if (session) {
    sessionStorage.removeItem(VERIFIER_KEY);
    saveSession(session);
  }
  return { session, user: payload.user, needsEmailConfirmation: !session };
}

function base64Url(bytes: Uint8Array) {
  let binary = "";
  bytes.forEach((byte) => binary += String.fromCharCode(byte));
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function createPkceChallenge() {
  const random = crypto.getRandomValues(new Uint8Array(64));
  const verifier = base64Url(random);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return { verifier, challenge: base64Url(new Uint8Array(digest)) };
}

export async function signInWithOAuth(provider: "google" | "facebook") {
  const { url, key } = config();
  const { verifier, challenge } = await createPkceChallenge();
  sessionStorage.setItem(VERIFIER_KEY, verifier);
  const redirectTo = `${window.location.origin}/`;
  const authorize = new URL(`${url}/auth/v1/authorize`);
  authorize.searchParams.set("provider", provider);
  authorize.searchParams.set("redirect_to", redirectTo);
  authorize.searchParams.set("code_challenge", challenge);
  authorize.searchParams.set("code_challenge_method", "s256");
  authorize.searchParams.set("flow_type", "pkce");
  authorize.searchParams.set("apikey", key);
  window.location.assign(authorize.toString());
}

export async function exchangeCodeForSession(code: string) {
  const verifier = sessionStorage.getItem(VERIFIER_KEY);
  if (!verifier) throw new Error("OAuth verification expired. Please try signing in again.");
  const payload = await authRequest("token?grant_type=pkce", {
    method: "POST",
    body: JSON.stringify({ auth_code: code, code_verifier: verifier }),
  });
  sessionStorage.removeItem(VERIFIER_KEY);
  const session = normalizeSession(payload);
  if (!session) throw new Error("Supabase did not return a valid session.");
  saveSession(session);
  return session;
}

export async function resetPasswordForEmail(email: string) {
  const redirectTo = `${window.location.origin}/?recovery=1`;
  const { verifier, challenge } = await createPkceChallenge();
  sessionStorage.setItem(VERIFIER_KEY, verifier);
  return authRequest(`recover?redirect_to=${encodeURIComponent(redirectTo)}&code_challenge=${encodeURIComponent(challenge)}&code_challenge_method=s256`, {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export async function updatePassword(password: string) {
  const session = await getSession();
  if (!session) throw new Error("Password reset session expired. Request a new reset link.");
  const { url, key } = config();
  const response = await fetch(`${url}/auth/v1/user`, {
    method: "PUT",
    headers: { apikey: key, Authorization: `Bearer ${session.access_token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ password }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.msg || payload.message || "Could not update password.");
  return payload;
}

export async function signOut() {
  const session = await getSession();
  if (session) {
    try {
      await authRequest("logout", {
        method: "POST",
        headers: { Authorization: `Bearer ${session.access_token}` },
      });
    } finally {
      saveSession(null);
    }
  } else {
    saveSession(null);
  }
}
