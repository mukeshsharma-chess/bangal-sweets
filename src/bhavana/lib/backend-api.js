const localBackendUrl = "http://localhost:4000";

const retryableStatuses = new Set([502, 503, 504]);
const retryableNetworkCodes = new Set([
  "ECONNRESET",
  "ECONNREFUSED",
  "EAI_AGAIN",
  "ETIMEDOUT",
  "ERR_HTTP2_STREAM_ERROR",
  "UND_ERR_CONNECT_TIMEOUT",
  "UND_ERR_HEADERS_TIMEOUT",
  "UND_ERR_SOCKET",
]);

function getBackendBaseUrl() {
  const configuredUrl =
    process.env.NEXT_PUBLIC_API_BASE_URL?.trim();

  if (configuredUrl) {
    return configuredUrl.replace(/\/+$/, "");
  }

  if (process.env.NODE_ENV !== "production") {
    return localBackendUrl;
  }

  throw new Error(
    "Set NEXT_PUBLIC_API_BASE_URL in the environment variables."
  );
}

export function backendApiUrl(path) {
  const baseUrl = getBackendBaseUrl();

  const apiBase = baseUrl.endsWith("/api")
    ? baseUrl
    : `${baseUrl}/api`;

  const apiPath = String(path)
    .replace(/^\/?api\//, "")
    .replace(/^\/+/, "");

  return `${apiBase}/${apiPath}`;
}

export async function fetchBackendApi(path, options = {}) {
  const url = backendApiUrl(path);
  const maxAttempts = 3;

  let lastError;

  console.log("[Backend API] Request URL:", url);

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      console.log(
        `[Backend API] Attempt ${attempt + 1}/${maxAttempts}:`,
        url
      );

      const response = await fetch(url, {
        cache: "no-store",
        ...options,
        signal: options.signal || AbortSignal.timeout(30000),
      });

      console.log("[Backend API] Response:", {
        url,
        status: response.status,
        statusText: response.statusText,
      });

      if (!response.ok && response.status !== 404) {
        const responseBody = await response
          .clone()
          .text()
          .catch(() => "");

        console.error("[Backend API] Error:", {
          url,
          status: response.status,
          body: responseBody.slice(0, 1000),
        });
      }

      if (
        !retryableStatuses.has(response.status) ||
        attempt === maxAttempts - 1
      ) {
        return response;
      }

      lastError = new Error(
        `Backend returned HTTP ${response.status} for ${url}`
      );

      lastError.status = response.status;
      lastError.endpoint = url;

    } catch (error) {
      const retryableNetworkFailure =
        retryableNetworkCodes.has(error?.cause?.code) ||
        error?.name === "AbortError" ||
        error?.name === "TimeoutError";

      if (!retryableNetworkFailure) throw error;

      lastError = error;

      console.error("[Backend API] Request failed:", {
        url,
        attempt: attempt + 1,
        message: error.message,
        cause: error.cause?.code,
      });

      if (attempt === maxAttempts - 1) {
        throw error;
      }
    }

    await new Promise((resolve) =>
      setTimeout(resolve, 1000 * (attempt + 1))
    );
  }

  throw lastError;
}
