import { type Tokens, tokensSchema } from "@/schemas/auth-schema";
import { apiRoutes } from "./routes";
import { getSession, saveSession } from "./useAuthStore";

export const BASE_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
const publicRoutes = new Set<string>([
  apiRoutes.login,
  apiRoutes.register,
  apiRoutes.googleChallenge,
  apiRoutes.google,
  apiRoutes.verifyEmail,
  apiRoutes.refresh,
  apiRoutes.logout,
]);
const refreshSchema = tokensSchema.pick({ access: true });
const pending = new WeakMap<Tokens, Promise<void>>();

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly data: Record<string, unknown>,
  ) {
    const message = data.message ?? data.detail;
    super(typeof message === "string" ? message : "Помилка запиту до сервера");
  }
}

export async function apiClient<T>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  if (!BASE_URL) throw new Error("NEXT_PUBLIC_API_URL is missing");

  if (!endpoint.startsWith("/") || endpoint.startsWith("//")) {
    throw new Error("Expected a relative API path");
  }

  const headers = new Headers(options.headers);
  if (typeof options.body === "string" && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  function send(access?: string) {
    if (access) headers.set("Authorization", `Bearer ${access}`);
    return fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      credentials: "include",
      headers,
    });
  }

  const session = publicRoutes.has(endpoint) ? null : getSession();

  let response = await send(session?.access);

  if (session && response.status === 401) {
    if (getSession() === session) await refreshSession(session);
    const current = getSession();
    if (current?.refresh === session.refresh)
      response = await send(current.access);
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(
      response.status,
      data && typeof data === "object" ? data : {},
    );
  }
  if (response.status === 204) return undefined as T;
  return response.json();
}

async function renew(session: Tokens) {
  try {
    const data = await apiClient(apiRoutes.refresh, {
      method: "POST",
      body: JSON.stringify({ refresh: session.refresh }),
    });

    const { access } = refreshSchema.parse(data);

    if (getSession() === session) saveSession({ ...session, access });
  } catch (error) {
    if (
      getSession() === session &&
      error instanceof ApiError &&
      [400, 401, 403].includes(error.status)
    ) {
      saveSession(null);
    }
    throw error;
  } finally {
    pending.delete(session);
  }
}

export function refreshSession(session: Tokens) {
  const existing = pending.get(session);

  if (existing) return existing;

  const refresh = renew(session);

  pending.set(session, refresh);

  return refresh;
}

export async function logout() {
  const session = getSession();
  saveSession(null);
  if (!session) return;
  await apiClient(apiRoutes.logout, {
    method: "POST",
    body: JSON.stringify({ refresh: session.refresh }),
  });
}
