import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { products } from "../data/products";
import { searchProducts } from "../utils/searchProduct";
import { Star } from "lucide-react";
import NotFoundDog from "../components/notfounddog";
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

  const query = searchParams.get("q") || "";
  const trimmedQuery = query.trim();

  // searchProducts is strict: only products that match EVERYTHING the user
  // typed are returned, and kids products / kids queries return nothing.
  const matches = useMemo(
    () => (trimmedQuery ? searchProducts(products, trimmedQuery, 100) : []),
    [trimmedQuery],
  );

  const results = useMemo(() => {
    if (sortBy === "price-low") {
      return [...matches].sort((a, b) => Number(a.price) - Number(b.price));
    }
    if (sortBy === "price-high") {
      return [...matches].sort((a, b) => Number(b.price) - Number(a.price));
    }
    return matches; // relevance order from the search engine
  }, [matches, sortBy]);

  /* ---------- nothing typed ---------- */

  if (!trimmedQuery) {
    return (
      <section className="search-results-page">
        <div className="search-empty-query">
          Type something in the search bar to find products.
        </div>
      </section>
    );
  }

  /* ---------- product not found ---------- */

  if (results.length === 0) {
    return (
      <section className="search-results-page">
        <div className="search-notfound">
          <NotFoundDog />
            
            <h2>Error: 404</h2>
          <h3>Oops! Product not found</h3>

          <p className="search-notfound-message">
            We couldn't find anything matching <span>"{trimmedQuery}"</span>.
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
      </section>
    );
  }

  /* ---------- results ---------- */

  return (
    <section className="search-results-page">

      {/* RESULTS TOOLBAR: count + sort */}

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


      {/* PRODUCTS GRID */}

      <div className="search-products-grid">

        {results.map((product) => (

          <Link
            to={`/product/${product.id}`}
            className="search-product-card"
            key={product.id}
          >

            {/* PRODUCT IMAGE */}

            <div className="search-product-image">
              <img
                src={product.image}
                alt={product.name}
                loading="lazy"
              />
            </div>


            {/* PRODUCT INFORMATION */}

            <div className="search-product-info">

              {/* PRODUCT NAME */}

              <div className="search-product-name">
                {product.name}
              </div>


              {/* RATING
                  Uses product.rating when available; falls back to 5
                  stars so the look stays the same as before. Change the
                  fallback to 0 if you'd rather show empty stars. */}

              <div className="search-product-rating">
                <div className="search-rating-stars">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star
                      key={star}
                      className="search-rating-star"
                      size={18}
                      fill={
                        star <= Math.round(product.rating ?? 5)
                          ? "currentColor"
                          : "none"
                      }
                    />
                  ))}
                </div>
              </div>


              {/* DISCOUNT */}

              {product.discount && (
                <div className="search-product-discount">
                  {product.discount}
                </div>
              )}


              {/* PRICE */}

              <div className="search-price">
                <strong>
                  ₹{Number(product.price).toFixed(2)}
                </strong>

                {product.oldPrice && (
                  <del>
                    ₹{Number(product.oldPrice).toFixed(2)}
                  </del>
                )}
              </div>

            </div>

          </Link>

        ))}

      </div>

    </section>
  );
}

export default SearchResults;