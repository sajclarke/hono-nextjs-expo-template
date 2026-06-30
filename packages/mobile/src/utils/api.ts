import AsyncStorage from "@react-native-async-storage/async-storage";
import { API_VERSION } from "@app/shared";

const BASE_URL = process.env["EXPO_PUBLIC_API_URL"] ?? "http://localhost:3000";
const API_BASE = `${BASE_URL}/api/${API_VERSION}`;
const AUTH_BASE = `${BASE_URL}/api/auth`;

export const SESSION_KEY = "@sessionToken";
const SESSION_DATA_KEY = "@sessionData";

// ---------------------------------------------------------------------------
// Core fetch helper
// ---------------------------------------------------------------------------
async function request<T>(url: string, init: RequestInit = {}): Promise<T> {
  const token = await AsyncStorage.getItem(SESSION_KEY);
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(url, { ...init, headers });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`${res.status}: ${text}`);
  }
  // 204 No Content
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

// ---------------------------------------------------------------------------
// Typed API surface
// ---------------------------------------------------------------------------
export const api = {
  /** GET /api/v1/<path> */
  get: <T>(path: string) => request<T>(`${API_BASE}${path}`, { method: "GET" }),

  /** POST /api/v1/<path> */
  post: <T>(path: string, body?: unknown) =>
    request<T>(`${API_BASE}${path}`, {
      method: "POST",
      body: JSON.stringify(body),
    }),

  /** PUT /api/v1/<path> */
  put: <T>(path: string, body?: unknown) =>
    request<T>(`${API_BASE}${path}`, {
      method: "PUT",
      body: JSON.stringify(body),
    }),

  /** PATCH /api/v1/<path> */
  patch: <T>(path: string, body?: unknown) =>
    request<T>(`${API_BASE}${path}`, {
      method: "PATCH",
      body: JSON.stringify(body),
    }),

  /** DELETE /api/v1/<path> */
  delete: <T>(path: string) => request<T>(`${API_BASE}${path}`, { method: "DELETE" }),

  /**
   * Multipart upload to POST /api/v1/uploads.
   * Returns { url } — the stored image URL.
   */
  upload: (uri: string, onProgress?: (pct: number) => void): Promise<{ url: string }> =>
    new Promise(async (resolve, reject) => {
      try {
        const token = await AsyncStorage.getItem(SESSION_KEY);
        const form = new FormData();
        const name = uri.split("/").pop() ?? "photo.jpg";
        form.append("file", { uri, name, type: "image/jpeg" } as unknown as Blob);

        const xhr = new XMLHttpRequest();
        xhr.open("POST", `${API_BASE}/uploads`);
        if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
        if (onProgress) {
          xhr.upload.onprogress = (e) => {
            if (e.lengthComputable) onProgress(e.loaded / e.total);
          };
        }
        xhr.onload = () => {
          if (xhr.status >= 200 && xhr.status < 300) {
            resolve(JSON.parse(xhr.responseText) as { url: string });
          } else {
            reject(new Error(`Upload failed: ${xhr.status}`));
          }
        };
        xhr.onerror = () => reject(new Error("Network error during upload"));
        xhr.send(form);
      } catch (e) {
        reject(e);
      }
    }),

  // -------------------------------------------------------------------------
  // Auth (not under /v1 — Better Auth mounts at /api/auth/*)
  // -------------------------------------------------------------------------
  auth: {
    anonymous: () =>
      request<AuthSession>(`${AUTH_BASE}/anonymous`, { method: "POST" }),
    signIn: (email: string, password: string) =>
      request<AuthSession>(`${AUTH_BASE}/sign-in/email`, {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }),
    signUp: (email: string, password: string, name: string) =>
      request<AuthSession>(`${AUTH_BASE}/sign-up/email`, {
        method: "POST",
        body: JSON.stringify({ email, password, name }),
      }),
    signOut: () =>
      request<void>(`${AUTH_BASE}/sign-out`, { method: "POST" }),
    linkAccount: (email: string, password: string, name: string) =>
      request<AuthSession>(`${AUTH_BASE}/link-account`, {
        method: "POST",
        body: JSON.stringify({ email, password, name }),
      }),
  },
};

// ---------------------------------------------------------------------------
// Helpers for session persistence
// ---------------------------------------------------------------------------
export async function saveSession(session: AuthSession): Promise<void> {
  await AsyncStorage.setItem(SESSION_KEY, session.token);
  await AsyncStorage.setItem(SESSION_DATA_KEY, JSON.stringify(session));
}

export async function loadSession(): Promise<AuthSession | null> {
  const raw = await AsyncStorage.getItem(SESSION_DATA_KEY);
  return raw ? (JSON.parse(raw) as AuthSession) : null;
}

export async function clearSession(): Promise<void> {
  await AsyncStorage.multiRemove([SESSION_KEY, SESSION_DATA_KEY]);
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------
export interface AuthSession {
  token: string;
  user: {
    id: string;
    isAnonymous: boolean;
    email?: string | null;
    name?: string | null;
  };
}
