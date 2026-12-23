const BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");

export function getToken(): string | null {
  return localStorage.getItem("bulganins_admin_token");
}

export function setTokens(accessToken: string, refreshToken?: string) {
  localStorage.setItem("bulganins_admin_token", accessToken);
  if (refreshToken) {
    localStorage.setItem("bulganins_admin_refresh_token", refreshToken);
  }
}

export function clearTokens() {
  localStorage.removeItem("bulganins_admin_token");
  localStorage.removeItem("bulganins_admin_refresh_token");
}

export interface ApiPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResult<T> {
  success: boolean;
  data: T;
  pagination?: ApiPagination;
  message?: string;
}

export class ApiError extends Error {
  status: number;
  details?: unknown;
  constructor(message: string, status: number, details?: unknown) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function buildUrl(path: string, params?: Record<string, string | number | boolean | undefined | null>) {
  const full = `${BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
  if (!params) return full;
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "") {
      search.set(k, String(v));
    }
  }
  const qs = search.toString();
  return qs ? `${full}?${qs}` : full;
}

export async function apiRequest<T = any>(
  path: string,
  options: RequestInit & { params?: Record<string, string | number | boolean | undefined | null> } = {}
): Promise<ApiResult<T>> {
  const { params, headers, body, ...rest } = options;
  const token = getToken();
  const isFormData = body instanceof FormData;

  const finalHeaders: Record<string, string> = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(headers as Record<string, string> | undefined),
  };

  const res = await fetch(buildUrl(path, params), {
    ...rest,
    headers: finalHeaders,
    body,
    credentials: "include",
  });

  if (res.status === 401 && path !== "/api/auth/login") {
    clearTokens();
  }

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    throw new ApiError(
      json?.error?.message ?? json?.message ?? `Request failed (${res.status})`,
      res.status,
      json?.error?.details
    );
  }
  return json as ApiResult<T>;
}

export async function downloadFile(path: string, filename: string) {
  const token = getToken();
  const res = await fetch(buildUrl(path), {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    credentials: "include",
  });
  if (!res.ok) throw new ApiError(`Download failed (${res.status})`, res.status);
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function resolveAssetUrl(url?: string | null): string {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${BASE_URL}${url.startsWith("/") ? url : `/${url}`}`;
}
