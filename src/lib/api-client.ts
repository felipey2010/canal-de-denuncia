import { API_ROUTES } from "@/constants/routes";

export const AUTH_SESSION_EXPIRED_EVENT = "voz-segura:auth-session-expired";

export class ApiError extends Error {
  constructor(
    message: string,
    public status: number,
    public code?: string,
  ) {
    super(message);
  }
}

let refreshPromise: Promise<boolean> | null = null;

function isProtectedRequest(url: string) {
  return (
    url.startsWith("/api/admin/") ||
    url === API_ROUTES.auth.me ||
    url === API_ROUTES.auth.logout ||
    url === API_ROUTES.auth.changePassword
  );
}

async function renewAccessToken() {
  if (!refreshPromise) {
    refreshPromise = fetch(API_ROUTES.auth.refresh, {
      method: "POST",
      credentials: "same-origin",
      headers: { "Content-Type": "application/json" },
    })
      .then((response) => response.ok)
      .catch(() => false)
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

async function fetchWithSession(url: string, init?: RequestInit) {
  const headers = new Headers(init?.headers);
  const isFormData = typeof FormData !== "undefined" && init?.body instanceof FormData;
  if (!isFormData && !headers.has("Content-Type")) headers.set("Content-Type", "application/json");
  const requestInit: RequestInit = {
    ...init,
    credentials: init?.credentials ?? "same-origin",
    headers,
  };
  let response = await fetch(url, requestInit);

  if (response.status === 401 && isProtectedRequest(url)) {
    if (await renewAccessToken()) {
      response = await fetch(url, requestInit);
    } else if (typeof window !== "undefined") {
      window.dispatchEvent(new Event(AUTH_SESSION_EXPIRED_EVENT));
    }
  }
  return response;
}

async function readJson<T>(response: Response) {
  return (await response.json()) as T & { message?: string; code?: string };
}

export async function apiRequest<T>(
  url: string,
  init?: RequestInit,
  fallbackError = "Não foi possível concluir a operação.",
): Promise<T> {
  const response = await fetchWithSession(url, init);
  const body = await readJson<T>(response);
  if (!response.ok) throw new ApiError(body.message || fallbackError, response.status, body.code);
  return body;
}

export async function apiBlobRequest(
  url: string,
  init?: RequestInit,
  fallbackError = "Não foi possível baixar o arquivo.",
): Promise<Blob> {
  const response = await fetchWithSession(url, init);
  if (!response.ok) {
    const body = await readJson<{ message?: string; code?: string }>(response);
    throw new ApiError(body.message || fallbackError, response.status, body.code);
  }
  return response.blob();
}
