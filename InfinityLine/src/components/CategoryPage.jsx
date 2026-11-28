
import { useParams } from "react-router-dom";
import { useEffect, useState } from "react";

import ProductCard from "./ProductCard";
import { fetchProducts } from "../services/productsApi";
import Loader from "./Loader";

import "./CategoryPage.css";

// "T Shirts" -> "t-shirts"
const normalize = (value) =>
  String(value ?? "")
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-");

function CategoryPage() {
  const { category } = useParams();

  const [loading, setLoading] = useState(true);
  const [products, setProducts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await fetchProducts();

        if (isMounted) {
          setProducts(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Category products fetch error:", err);

        if (isMounted) {
          setError("Unable to load products. Please try again.");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  // Show loader while API is fetching products
  if (loading) {
    return <Loader />;
  }

  if (error) {
    return (
      <section className="category-page">
        <p>Unable to load products: {error}</p>
      </section>
    );
  }

  const selectedCategory = normalize(category);

  // Existing category and gender filtering preserved
  const categoryProducts = products.filter((product) => {
    const productCategories = Array.isArray(product.category)
      ? product.category
      : product.category
        ? [product.category]
        : [];

    const normalizedCategories = productCategories.map(normalize);
    const productGender = normalize(product.gender);

    return (
      normalizedCategories.includes(selectedCategory) ||
      productGender === selectedCategory
    );
  });

  return (
    <section className="category-page">
      <div className="product-grid">
        {categoryProducts.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            showAddToCart={true}
          />
        ))}

        {categoryProducts.length === 0 && (
          <div className="no-products">
            No products available in this category.
          </div>
        )}
      </div>
    </section>
  );
}

export default CategoryPage;
