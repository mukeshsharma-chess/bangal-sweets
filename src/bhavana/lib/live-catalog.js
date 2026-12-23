import { backendApiUrl } from "@/bhavana/lib/backend-api";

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
    const response = await fetch(backendApiUrl(type), { cache: "no-store" });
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
  const results = await Promise.all(["sweets", "namkeen"].map(async (type) => {
    try {
      const response = await fetch(backendApiUrl(`${type}/${encodedSlug}`), { cache: "no-store" });
      if (!response.ok) return null;
      const result = await response.json();
      return result.data ? normalizeProduct(result.data, type) : null;
    } catch {
      return null;
    }
  }));
  return results.find(Boolean) || null;
}


