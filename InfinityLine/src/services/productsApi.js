
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// Shared products cache
let cachedProducts = null;
let productsRequest = null;

// Check whether products are already cached
export function hasCachedProducts() {
  return cachedProducts !== null;
}

// Fetch products with shared caching
export async function fetchProducts() {
  // Return cached data immediately
  if (cachedProducts !== null) {
    return cachedProducts;
  }

  // Reuse an already running API request
  if (productsRequest) {
    return productsRequest;
  }

  productsRequest = (async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/products`);

      if (!response.ok) {
        throw new Error(
          "Failed to fetch products from the server"
        );
      }

      const data = await response.json();

      let products;

      if (Array.isArray(data)) {
        products = data;
      } else if (Array.isArray(data.products)) {
        products = data.products;
      } else {
        throw new Error(
          "Unexpected products API response format"
        );
      }

      cachedProducts = products;

      return cachedProducts;
    } catch (error) {
      // Allow retry after a failed request
      productsRequest = null;
      throw error;
    }
  })();

  return productsRequest;
}

// Clear cache when products are updated
export function clearProductsCache() {
  cachedProducts = null;
  productsRequest = null;
}
