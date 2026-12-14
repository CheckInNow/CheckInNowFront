import {
  clearStoredTokens,
  getStoredTokens,
  refreshTokens,
} from "./auth";

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL?.replace(/\/+$/, "");

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

function getErrorMessage(body: unknown, status: number): string {
  if (typeof body === "object" && body !== null) {
    const candidate = body as Record<string, unknown>;

    if (typeof candidate.errors === "object" && candidate.errors !== null) {
      const errorEntries = Object.values(
        candidate.errors as Record<string, unknown>,
      );
      for (const entry of errorEntries) {
        if (Array.isArray(entry) && typeof entry[0] === "string" && entry[0].trim()) {
          return entry[0];
        }
      }
    }

    if (typeof candidate.detail === "string" && candidate.detail.trim()) {
      return candidate.detail;
    }

    if (typeof candidate.message === "string" && candidate.message.trim()) {
      return candidate.message;
    }

    if (typeof candidate.title === "string" && candidate.title.trim()) {
      return candidate.title;
    }
  }

  return `API request failed (${status}).`;
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  if (!apiBaseUrl) {
    throw new Error("Missing VITE_API_BASE_URL configuration.");
  }

  const headers = new Headers(options.headers);
  headers.set("Accept", "application/json");

  if (
    options.body != null &&
    !(options.body instanceof FormData) &&
    !headers.has("Content-Type")
  ) {
    headers.set("Content-Type", "application/json");
  }

  const normalizedPath = path.replace(/^\/+/, "");
  const response = await fetch(`${apiBaseUrl}/${normalizedPath}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  let body: unknown;

  if (text) {
    try {
      body = JSON.parse(text);
    } catch {
      body = text;
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, getErrorMessage(body, response.status));
  }

  return body as T;
}

export async function authorizedApiRequest<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const tokens = getStoredTokens();
  if (!tokens) {
    throw new ApiError(401, "You must be signed in to perform this action.");
  }

  const buildHeaders = (accessToken: string): Headers => {
    const headers = new Headers(options.headers);
    headers.set("Authorization", `Bearer ${accessToken}`);
    return headers;
  };

  try {
    return await apiRequest<T>(path, {
      ...options,
      headers: buildHeaders(tokens.accessToken),
    });
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      try {
        const refreshed = await refreshTokens({
          accessToken: tokens.accessToken,
          refreshToken: tokens.refreshToken,
        });

        return await apiRequest<T>(path, {
          ...options,
          headers: buildHeaders(refreshed.accessToken),
        });
      } catch {
        clearStoredTokens();
        throw new ApiError(401, "Your session has expired. Please sign in again.");
      }
    }

    throw error;
  }
}