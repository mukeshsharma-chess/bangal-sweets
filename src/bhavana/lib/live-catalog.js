const BACKEND_URL = (process.env.NEXT_PUBLIC_BACKEND_URL || process.env.BACKEND_URL || "http://localhost:4000").replace(/\/$/, "");

function normalizeProduct(product, type) {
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

export async function getLiveProducts(type) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/${type}`, { cache: "no-store" });
    if (!response.ok) return [];
    const result = await response.json();
    return (Array.isArray(result.data) ? result.data : []).map((product) => normalizeProduct(product, type));
  } catch {
    return [];
  }
}

export async function getAllLiveProducts() {
  const [sweets, namkeen] = await Promise.all([getLiveProducts("sweets"), getLiveProducts("namkeen")]);
  return [...sweets, ...namkeen];
}

export async function getLiveProductBySlug(slug) {
  const encodedSlug = encodeURIComponent(slug);
  const results = await Promise.all(["sweets", "namkeen"].map(async (type) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/${type}/${encodedSlug}`, { cache: "no-store" });
      if (!response.ok) return null;
      const result = await response.json();
      return result.data ? normalizeProduct(result.data, type) : null;
    } catch {
      return null;
    }
  }));
  return results.find(Boolean) || null;
}


