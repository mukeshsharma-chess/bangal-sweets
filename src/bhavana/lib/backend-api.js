const localBackendUrl = "http://localhost:4000";

function getBackendBaseUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_API_BASE_URL;

  if (configuredUrl) return configuredUrl.replace(/\/+$/, "");
  if (process.env.NODE_ENV !== "production") return localBackendUrl;

  throw new Error("Set NEXT_PUBLIC_API_BASE_URL in the environment variables.");
}

export function backendApiUrl(path) {
  const baseUrl = getBackendBaseUrl();
  const apiBase = baseUrl.endsWith("/api") ? baseUrl : `${baseUrl}/api`;
  const apiPath = String(path).replace(/^\/?api\//, "").replace(/^\/+/, "");
  return `${apiBase}/${apiPath}`;
}
