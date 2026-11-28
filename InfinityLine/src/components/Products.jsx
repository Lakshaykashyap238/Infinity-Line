
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, Clock3 } from "lucide-react";

import { fetchProducts } from "../services/productsApi";
import CardRating from "./CardRating";
import Loader from "./Loader";

import "./Products.css";

const cardCategories = [
    {
        title: "Trending Now",
        category: "trending",
        route: "trending",
        subtitle: "Styles everyone is loving",
    },
    {
        title: "Best Selling",
        category: "best-sellings",
        route: "best-sellings",
        subtitle: "Our most popular picks",
    },
    {
        title: "Latest Collection",
        category: "new-arrivals",
        route: "new-arrivals",
        subtitle: "Fresh styles, just arrived",
    },
    {
        title: "Women",
        category: "Ladies-collection",
        route: "Ladies",
        subtitle: "Explore women's fashion",
    },
    {
        title: "Men",
        category: "Gents",
        route: "Gents",
        subtitle: "Discover men's essentials",
    },
];

const productMatchesCategory = (productCategory, targetCategory) => {
    if (!productCategory) return false;

    const categories = Array.isArray(productCategory)
        ? productCategory
        : [productCategory];

    return categories.some(
        (category) =>
            String(category).toLowerCase() ===
            String(targetCategory).toLowerCase()
    );
};

function Products() {
    const navigate = useNavigate();

    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        let isMounted = true;

        const loadProducts = async () => {
            try {
                setLoading(true);
                setError(false);

                const data = await fetchProducts();

                if (isMounted) {
                    setProducts(Array.isArray(data) ? data : []);
                }
            } catch (err) {
                console.error("Products loading error:", err);

                if (isMounted) {
                    setError(true);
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

    const openProduct = (id) => {
        navigate(`/product/${id}`);
    };

    const openCategory = (route) => {
        navigate(`/category/${route}`);
    };

    const getDiscountLabel = (discount) => {
        if (discount === undefined || discount === null || discount === "") {
            return null;
        }

        const value = String(discount);

        return value.includes("%") ? value : `${value}% OFF`;
    };

    return (
        <section className="products-section">

            <div className="products-heading">
                <span className="products-eyebrow">CURATED FOR YOU</span>
                <h2>Explore Our Collections</h2>
                <p>Discover styles made for every moment.</p>
            </div>

            {loading ? (
                <div
                    className="products-loading products-loading-reserved"
                    aria-label="Loading products"
                    role="status"
                >
                    <Loader />
                </div>
            ) : error ? (
                <div className="products-message">
                    Unable to load products. Please try again later.
                </div>
            ) : (
                <div className="products-container">
                    {cardCategories.map((categoryItem) => {
                        const categoryProducts = products
                            .filter((product) =>
                                productMatchesCategory(
                                    product.category,
                                    categoryItem.category
                                )
                            )
                            .slice(0, 2);

                        return (
                            <article
                                className="product-outer-card"
                                key={categoryItem.category}
                            >
                                <div className="outer-card-heading">
                                    <div className="outer-heading-content">
                                        <h3>{categoryItem.title}</h3>
                                        <p>{categoryItem.subtitle}</p>
                                    </div>

                                    <button
                                        type="button"
                                        className="view-all-button"
                                        onClick={() =>
                                            openCategory(categoryItem.route)
                                        }
                                    >
                                        View all
                                        <ChevronRight size={15} />
                                    </button>
                                </div>

                                {categoryProducts.length > 0 ? (
                                    <div className="inner-products-grid">
                                        {categoryProducts.map((product) => (
                                            <article
                                                className="inner-product-card"
                                                key={product.id}
                                            >
                                                <div
                                                    className="product-image"
                                                    onClick={() =>
                                                        openProduct(product.id)
                                                    }
                                                    role="button"
                                                    tabIndex={0}
                                                    onKeyDown={(event) => {
                                                        if (
                                                            event.key === "Enter" ||
                                                            event.key === " "
                                                        ) {
                                                            event.preventDefault();
                                                            openProduct(product.id);
                                                        }
                                                    }}
                                                    aria-label={`View ${product.name}`}
                                                >
                                                    <img
                                                        src={product.image}
                                                        alt={product.name}
                                                        loading="lazy"
                                                    />
                                                </div>

                                                <div className="product-info">
                                                    {product.discount !== undefined &&
                                                        product.discount !== null &&
                                                        product.discount !== "" && (
                                                            <span className="product-discount">
                                                                {getDiscountLabel(
                                                                    product.discount
                                                                )}
                                                            </span>
                                                        )}

                                                    <h4
                                                        className="product-name-heading"
                                                        onClick={() =>
                                                            openProduct(product.id)
                                                        }
                                                        role="button"
                                                        tabIndex={0}
                                                        onKeyDown={(event) => {
                                                            if (
                                                                event.key === "Enter" ||
                                                                event.key === " "
                                                            ) {
                                                                event.preventDefault();
                                                                openProduct(product.id);
                                                            }
                                                        }}
                                                    >
                                                        {product.name}
                                                    </h4>

                                                    <div className="product-rating">
                                                        <CardRating product={product} />
                                                    </div>

                                                    <div className="price">
                                                        <strong>
                                                            ₹{product.price}
                                                        </strong>

                                                        {product.oldPrice && (
                                                            <del>
                                                                ₹{product.oldPrice}
                                                            </del>
                                                        )}
                                                    </div>

                                                    <div className="limited-deal">
                                                        <Clock3
                                                            size={12}
                                                            className="deal-icon"
                                                        />
                                                        <span>
                                                            Limited time deal
                                                        </span>
                                                    </div>
                                                </div>
                                            </article>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="no-products">
                                        No products available
                                    </div>
                                )}
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}

export default Products;
