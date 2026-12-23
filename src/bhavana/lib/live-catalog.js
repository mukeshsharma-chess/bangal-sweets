import { fetchBackendApi } from "@/bhavana/lib/backend-api";

export function normalizeProduct(product, type) {
  const category = type === "sweets" ? "Sweets" : "Namkeen";
  return {
    ...product,
    category: product.category || category,
    tag: product.tag || "",
    title: product.name,
    shortDescription: product.shortDescription || "",
    description: product.description || "",
    shelfLife: product.shelfLife || "Ask in store",
    art: product.art || (type === "sweets" ? "sweet" : "mix"),
    gallery: product.gallery || ["main", "closeup", "packaging"],
    packaging: Array.isArray(product.packaging) ? product.packaging : [],
  };
}

export async function getLiveProducts(type, { strict = false } = {}) {
  try {
    const response = await fetchBackendApi(type);
    if (!response.ok) {
      const error = new Error(`Backend returned HTTP ${response.status} for /api/${type}.`);
      error.status = response.status;
      throw error;
    }
    const result = await response.json();
    if (!Array.isArray(result.data)) throw new Error(`Backend response for /api/${type} did not contain a data array.`);
    return result.data.map((product) => normalizeProduct(product, type));
  } catch (error) {
    if (strict) {
      if (!error.endpoint) error.endpoint = `/api/${type}`;
      throw error;
    }
    return [];
  }
}

export async function getAllLiveProducts(options) {
  const [sweets, namkeen] = await Promise.all([getLiveProducts("sweets", options), getLiveProducts("namkeen", options)]);
  return [...sweets, ...namkeen];
}

export async function getLiveProductBySlug(slug) {
  const encodedSlug = encodeURIComponent(slug);
  for (const type of ["sweets", "namkeen"]) {
    try {
      const response = await fetchBackendApi(`${type}/${encodedSlug}`);
      if (response.status === 404) continue;
      if (!response.ok) continue;
      const result = await response.json();
      if (result.data) return normalizeProduct(result.data, type);
    } catch {
      // Try the other catalog when this lookup fails.
    }
  }
  return null;
}


