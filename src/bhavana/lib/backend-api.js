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

export async function fetchBackendApi(path, options = {}) {
  const retryableStatuses = new Set([502, 503, 504]);
  let lastError;

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      const response = await fetch(backendApiUrl(path), { cache: 'no-store', ...options });
      if (!retryableStatuses.has(response.status) || attempt === 2) return response;
      lastError = new Error(`Backend returned HTTP ${response.status} for /api/${path}.`);
    } catch (error) {
      lastError = error;
      if (attempt === 2) throw error;
    }

    await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
  }

  throw lastError;
}
