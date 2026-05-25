const DEFAULT_API_BASE = "http://localhost:4000/api";

export function getAssetBase(): string {
  const apiBase = import.meta.env.VITE_API_BASE_URL ?? DEFAULT_API_BASE;
  return apiBase.replace(/\/api$/, "");
}

export function resolveAssetUrl(url?: string | null): string {
  if (!url) return "";
  if (/^(data:|blob:)/i.test(url)) return url;
  if (/^https?:\/\//i.test(url)) return url;

  const normalizedUrl = url.startsWith("/") ? url : `/${url}`;
  return `${getAssetBase()}${normalizedUrl}`;
}
