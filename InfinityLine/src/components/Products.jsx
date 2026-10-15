import { useNavigate } from "react-router-dom";
import { products } from "../data/products";
import StarRating from "./StarRating";
import { getProductStats } from "../services/reviews";
import "./Products.css";


// Shows the average rating on a product card
// (nothing is shown until the product has at least one rating)
function CardRating({ product }) {
    const stats = getProductStats(product);

    if (stats.reviewCount === 0) return null;

    return (
        <div className="product-card-rating">

            <StarRating value={stats.rating} size={14} />

            <span className="product-card-rating-count">
                {stats.reviewCount.toLocaleString("en-IN")}
            </span>

        </div>
    );
}


function Products() {
    const navigate = useNavigate();


    const cardCategories = [
        {
            title: "Trending Now",
            category: "trending",
            route: "trending"
        },
        {
            title: "Best Selling",
            category: "best-sellings",
            route: "best-sellings"
        },
        {
            title: "Latest Collection",
            category: "new-arrivals",
            route: "new-arrivals"
        },
        {
            title: "Women",
            category: "Ladies-collection",
            route: "Ladies"
        },
        {
            title: "Men",
            category: "Gents",
            route: "Gents"
        },

    ];
function CardRating({ product }) {
    const stats = getProductStats(product);

    if (stats.reviewCount === 0) return null;

    return (
        <div className="product-card-rating">

            <span className="product-card-rating-value">
                {stats.rating.toFixed(1)}
            </span>

            <StarRating value={stats.rating} size={18} />

            <span className="product-card-rating-count">
                ({stats.reviewCount.toLocaleString("en-IN")})
            </span>

        </div>
    );
}

    const productMatchesCategory = (product, selectedCategory) => {

        if (!product.category) {
            return false;
        }

        // Agar category array hai
        if (Array.isArray(product.category)) {
            return product.category.some(
                (category) =>
                    category.toLowerCase() ===
                    selectedCategory.toLowerCase()
            );
        }


        return (
            product.category.toLowerCase() ===
            selectedCategory.toLowerCase()
        );
    };



    const openProduct = (id) => {
        navigate(`/product/${id}`);
    };


    const openCategory = (route) => {
        navigate(`/category/${route}`);
    };


    return (
        <section className="products-section">


            <div className="products-heading">

                <h2>Featured Products</h2>

                <span>
                    Discover our latest styles and exclusive deals
                </span>

            </div>



            <div className="products-container">

                {cardCategories.map((card, cardIndex) => {


                    const categoryProducts = products.filter(
                        (product) =>
                            productMatchesCategory(
                                product,
                                card.category
                            )
                    );



                    const displayProducts = categoryProducts.slice(0, 2);


                    return (

                        <div
                            className="product-outer-card"
                            key={card.category}
                        >


                            <div className="outer-card-heading">

                                <h3>
                                    {card.title}
                                </h3>


                                <span
                                    className="view-all"
                                    onClick={() =>
                                        openCategory(card.route)
                                    }
                                >
                                    View all
                                </span>

                            </div>


                            <div className="inner-products-grid">

                                {displayProducts.map((product) => (

                                    <div
                                        className="inner-product-card"
                                        key={`${card.category}-${product.id}`}
                                        onClick={() =>
                                            openProduct(product.id)
                                        }
                                    >

                                        {/* PRODUCT IMAGE */}
                                        <div className="product-image">

                                            <img
                                                src={product.image}
                                                alt={product.name}
                                            />

                                        </div>


                                        {/* PRODUCT INFORMATION */}
                                        <div className="product-info">

                                            {/* PRODUCT NAME */}
                                            <div className="product-name-heading">
                                                {product.name}
                                            </div>


                                            {/* RATING (average of all user ratings) */}
                                            
                                            <CardRating product={product} />


                                            {/* DISCOUNT */}
                                            {product.discount && (
                                                <div className="product-discount">
                                                    {product.discount}
                                                </div>
                                            )}


                                            {/* PRICE */}
                                            <div className="price">

                                                <strong>
                                                    ₹{product.price}.00
                                                </strong>

                                                {product.oldPrice && (
                                                    <del>
                                                        ₹{product.oldPrice}.00
                                                    </del>
                                                )}

                                            </div>


                                            {/* LIMITED DEAL */}
                                            <div className="limited-deal">

                                                <span>
                                                    Limited time deal
                                                </span>

                                            </div>

                                        </div>

                                    </div>

                                ))}


                                {/* AGAR CATEGORY MEIN PRODUCT NA HO */}
                                {displayProducts.length === 0 && (

                                    <div className="no-products">
                                        No products available
                                    </div>

                                )}

                            </div>

                        </div>

                    );

                })}

            </div>

        </section>
    );
}

export default Products;