import { csrfSchema, tokensSchema } from "@/schemas/auth-schema";
import { apiRoutes } from "./routes";
import { getSession, saveSession, useAuthStore } from "./useAuthStore";

const apiUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");

export const BASE_URL =
  process.env.NODE_ENV === "development" &&
  typeof window !== "undefined" &&
  window.location.hostname === "localhost"
    ? apiUrl?.replace(/^http:\/\/127\.0\.0\.1(?=[:/]|$)/, "http://localhost")
    : apiUrl;

const publicRoutes = new Set<string>([
  apiRoutes.csrf,
  apiRoutes.profileChoices,
  apiRoutes.branches,
  apiRoutes.resetPassword,
  apiRoutes.confirmPassword,
  apiRoutes.login,
  apiRoutes.register,
  apiRoutes.googleChallenge,
  apiRoutes.google,
  apiRoutes.verifyEmail,
  apiRoutes.refresh,
  apiRoutes.logout,
]);

const csrfRoutes = new Set<string>([
  apiRoutes.login,
  apiRoutes.refresh,
  apiRoutes.logout,
]);

const pending = new Map<number, Promise<void>>();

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

  async function setCsrfHeader() {
    const data = await apiClient(apiRoutes.csrf, { cache: "no-store" });
    headers.set("X-CSRFToken", csrfSchema.parse(data).csrfToken);
  }
  if (csrfRoutes.has(endpoint)) await setCsrfHeader();

  function send(access?: string) {
    if (access) headers.set("Authorization", `Bearer ${access}`);
    return fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      credentials: "include",
      headers,
    });
  }

  const isPublic = publicRoutes.has(endpoint.split("?")[0]);
  if (!isPublic && getSession() === undefined) await refreshSession();
  const { generation, session: active } = useAuthStore.getState();
  const session = isPublic ? null : active;
  let response = await send(session?.access);

  if (
    response.status === 403 &&
    headers.has("X-CSRFToken") &&
    response.headers.get("content-type")?.includes("text/html") &&
    (await response.clone().text()).includes("CSRF verification failed")
  ) {
    await setCsrfHeader();
    response = await send(session?.access);
  }

  if (session && response.status === 401) {
    if (getSession() === session) await refreshSession();
    const current = getSession();
    if (current && useAuthStore.getState().generation === generation)
      response = await send(current.access);
  }

  if (!response.ok) {
    const data = await response.json().catch(() => null);
    throw new ApiError(
      response.status,
      data && typeof data === "object" ? data : {},
    );
  }
  const body = await response.text();
  return body ? JSON.parse(body) : (undefined as T);
}

async function renew(generation: number) {
  try {
    const data = await apiClient(apiRoutes.refresh, { method: "POST" });
    const session = tokensSchema.parse(data);

    if (useAuthStore.getState().generation === generation)
      useAuthStore.setState({ session });
  } catch (error) {
    if (
      useAuthStore.getState().generation === generation &&
      (getSession() === undefined ||
        (error instanceof ApiError && error.status === 401))
    ) {
      saveSession(null);
    }
    throw error;
  } finally {
    pending.delete(generation);
  }
}

export function refreshSession() {
  const { generation, session } = useAuthStore.getState();

  if (session === null) return Promise.resolve();
  const existing = pending.get(generation);

  if (existing) return existing;

  const refresh = renew(generation);
  pending.set(generation, refresh);

  return refresh;
}

export async function logout() {
  const { generation } = useAuthStore.getState();
  await apiClient(apiRoutes.logout, { method: "POST" });
  if (useAuthStore.getState().generation === generation) saveSession(null);
}
