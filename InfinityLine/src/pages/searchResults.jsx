
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";

import { fetchProducts } from "../services/productsApi";

import Loader from "../components/Loader";
import { searchProducts } from "../utils/searchProduct";
import ProductCard from "../components/ProductCard";
import NotFoundDog from "../components/NotFoundDog";

import "./searchResults.css";
import "./searchNotFound.css";

const SORT_OPTIONS = [
  { value: "relevance", label: "Relevance" },
  { value: "price-low", label: "Price: Low to High" },
  { value: "price-high", label: "Price: High to Low" },
];

function SearchResults() {
  const [searchParams] = useSearchParams();

  const [sortBy, setSortBy] = useState("relevance");
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const query = searchParams.get("q") || "";
  const trimmedQuery = query.trim();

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
        console.error("Search products fetch error:", err);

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

  const matches = useMemo(
    () =>
      trimmedQuery
        ? searchProducts(products, trimmedQuery, 100)
        : [],
    [products, trimmedQuery]
  );

  const results = useMemo(() => {
    if (sortBy === "price-low") {
      return [...matches].sort(
        (a, b) => Number(a.price) - Number(b.price)
      );
    }

    if (sortBy === "price-high") {
      return [...matches].sort(
        (a, b) => Number(b.price) - Number(a.price)
      );
    }

    return matches;
  }, [matches, sortBy]);

  if (!trimmedQuery) {
    return (
      <section className="search-results-page">
        <div className="search-empty-query">
          Type something in the search bar to find products.
        </div>
      </section>
    );
  }

  return (
    <section className="search-results-page">
      {loading ? (
        <div
          className="search-loading-area"
          role="status"
          aria-label="Loading search results"
        >
          <Loader />
        </div>
      ) : error ? (
        <div className="search-empty-query">{error}</div>
      ) : results.length === 0 ? (
        <div className="search-notfound">
          <NotFoundDog />
          <h2>Error: 404</h2>
          <h3>Oops! Product not found</h3>
          <p className="search-notfound-message">
            We couldn't find anything matching{" "}
            <span>"{trimmedQuery}"</span>.
          </p>

          <div className="search-notfound-tips">
            <strong>Try this:</strong>
            <ul>
              <li>Check the spelling of the words you typed</li>
              <li>Use fewer or more general words, like "shirt"</li>
              <li>Search by product type, colour or brand</li>
            </ul>
          </div>

          <Link to="/" className="search-notfound-button">
            Continue shopping
          </Link>
        </div>
      ) : (
        <>
          <div className="search-results-toolbar">
            <p className="search-results-count">
              <strong>{results.length}</strong>{" "}
              {results.length === 1 ? "result" : "results"} for{" "}
              <span>"{trimmedQuery}"</span>
            </p>

            <label className="search-sort">
              Sort by:
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="product-grid">
            {results.map((product) => (
              <ProductCard
                key={product.id || product._id}
                product={product}
                showAddToCart={true}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

export default SearchResults;
