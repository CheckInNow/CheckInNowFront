import { ApiError, apiRequest } from "./api";

const STORAGE_KEY = "checkinnow.auth.tokens";

export type TokenResponse = {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
};

export type RegisterRequest = {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
};

export type LoginRequest = {
  email: string;
  password: string;
};

export type RefreshRequest = {
  accessToken: string;
  refreshToken: string;
};

export type ConfirmEmailRequest = {
  userId: string;
  token: string;
};

export type ResendVerificationRequest = {
  email: string;
};

function isTokenResponse(value: unknown): value is TokenResponse {
  if (typeof value !== "object" || value === null) {
    return false;
  }

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.accessToken === "string" &&
    typeof candidate.refreshToken === "string" &&
    typeof candidate.expiresAt === "string"
  );
}

function decodeJwtPayload(token: string): Record<string, unknown> | null {
  try {
    const parts = token.split(".");
    if (parts.length < 2) {
      return null;
    }

    const base64Url = parts[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "=",
    );
    const json = window.atob(padded);
    const parsed: unknown = JSON.parse(json);
    return typeof parsed === "object" && parsed !== null
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export function getUserRoles(): string[] {
  const tokens = getStoredTokens();
  if (!tokens?.accessToken) {
    return [];
  }

  const payload = decodeJwtPayload(tokens.accessToken);
  if (!payload) {
    return [];
  }

  const rawRole =
    payload.role ??
    payload.roles ??
    payload["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"];

  if (Array.isArray(rawRole)) {
    return rawRole.filter((r): r is string => typeof r === "string");
  }

  if (typeof rawRole === "string" && rawRole.length > 0) {
    return [rawRole];
  }

  return [];
}

export function isOrganizer(): boolean {
  return getUserRoles().some((role) => role.toLowerCase() === "organizer");
}

export function getStoredTokens(): TokenResponse | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    return isTokenResponse(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

export function setStoredTokens(tokens: TokenResponse): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tokens));
}

export function clearStoredTokens(): void {
  window.localStorage.removeItem(STORAGE_KEY);
}

export async function registerUser(payload: RegisterRequest): Promise<void> {
  await apiRequest<void>("/api/identity/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload: LoginRequest): Promise<TokenResponse> {
  const tokens = await apiRequest<TokenResponse>("/api/identity/login", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (!isTokenResponse(tokens)) {
    throw new ApiError(
      500,
      "Nieprawidłowa odpowiedź serwera podczas logowania.",
    );
  }

  setStoredTokens(tokens);
  return tokens;
}

export async function refreshTokens(
  payload: RefreshRequest,
): Promise<TokenResponse> {
  const tokens = await apiRequest<TokenResponse>("/api/identity/refresh", {
    method: "POST",
    body: JSON.stringify(payload),
  });

  if (!isTokenResponse(tokens)) {
    throw new ApiError(
      500,
      "Nieprawidłowa odpowiedź serwera podczas odświeżania tokenów.",
    );
  }

  setStoredTokens(tokens);
  return tokens;
}

export async function confirmEmailAddress(
  payload: ConfirmEmailRequest,
): Promise<void> {
  await apiRequest<void>("/api/identity/confirm-email", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function resendVerificationEmail(
  payload: ResendVerificationRequest,
): Promise<void> {
  await apiRequest<void>("/api/identity/resend-verification", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}