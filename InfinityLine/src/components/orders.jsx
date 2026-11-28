
import { useEffect, useState } from "react";
import { Search, ChevronDown, RefreshCcw } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { products } from "../data/products";
import { useAuth } from "../context/AuthContext";
import { getOrders } from "../services/ordersApi";
import OrderTracker from "./OrderTracker";
import Loader from "./Loader";
import "./orders.css";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [activeTab, setActiveTab] = useState("orders");
  const [searchQuery, setSearchQuery] = useState("");
  const [orderPeriod, setOrderPeriod] = useState("past 3 months");
  const [trackedOrderId, setTrackedOrderId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const navigate = useNavigate();
  const { user, setAuthModal } = useAuth();

  // -----------------------------------------
  // LOAD ORDERS FROM MONGODB
  // -----------------------------------------

  useEffect(() => {
    let isMounted = true;

    const fetchUserOrders = async () => {
      if (!user) {
        setOrders([]);
        setLoading(false);
        setError("");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await getOrders();

        // Supports both { success: true, orders: [] }
        // and a direct array response.
        const fetchedOrders = Array.isArray(response)
          ? response
          : response.orders || response.data || [];

        if (!Array.isArray(fetchedOrders)) {
          throw new Error("Invalid orders response from server.");
        }

        if (isMounted) {
          setOrders(fetchedOrders);
        }
      } catch (err) {
        console.error("Failed to fetch orders:", err);

        if (isMounted) {
          setOrders([]);
          setError(
            err.message || "Unable to load your orders. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    fetchUserOrders();

    return () => {
      isMounted = false;
    };
  }, [user]);

  // -----------------------------------------
  // SHIP TO NAME
  // -----------------------------------------

  const getShipToName = (order) =>
    order.address?.fullName || order.customerName || "Customer";

  // -----------------------------------------
  // DATE FORMAT
  // -----------------------------------------

  const formatOrderDate = (value) => {
    if (!value) return "—";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) {
      return value;
    }

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  // -----------------------------------------
  // ORDER TOTAL
  // -----------------------------------------

  const getOrderTotal = (order) => {
    const total = Number(
      order.orderTotal ??
        order.grandTotal ??
        (order.items || []).reduce(
          (sum, item) =>
            sum +
            Number(item.price || 0) * Number(item.quantity || 1),
          0
        )
    );

    return total.toLocaleString("en-IN");
  };

  // -----------------------------------------
  // NAVIGATION
  // -----------------------------------------

  const handleOrderDetails = (orderId) => {
    navigate(`/order/${encodeURIComponent(orderId)}`);
  };

  const handleProductClick = (item) => {
    const productId = item.productId || item.id;

    if (!productId) return;

    const color = item.selectedColor || "";

    navigate(
      `/product/${productId}?color=${encodeURIComponent(color)}`
    );
  };

  // -----------------------------------------
  // SEARCH NORMALIZATION
  // -----------------------------------------

  const normalizeText = (value) => {
    return String(value || "")
      .toLowerCase()
      .replace(/[’']/g, "")
      .replace(/[_/\\]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  };

  const normalizeSearchTerms = (value) => {
    let text = normalizeText(value);

    text = text.replace(/\bt[\s-]+shirts?\b/g, "tshirt");
    text = text.replace(/\btshirts?\b/g, "tshirt");

    return text
      .split(" ")
      .map((word) => {
        if (!word) return "";

        if (word === "tshirt") return "tshirt";

        if (word === "ladies") return "ladies";

        if (word.endsWith("ies") && word.length > 4) {
          return word.slice(0, -1);
        }

        if (word.endsWith("es") && word.length > 4) {
          const withoutEs = word.slice(0, -2);

          if (
            withoutEs.endsWith("s") ||
            withoutEs.endsWith("x") ||
            withoutEs.endsWith("z") ||
            withoutEs.endsWith("ch") ||
            withoutEs.endsWith("sh")
          ) {
            return withoutEs;
          }

          return word.slice(0, -1);
        }

        if (
          word.endsWith("s") &&
          !word.endsWith("ss") &&
          word.length > 3
        ) {
          return word.slice(0, -1);
        }

        return word;
      })
      .filter(Boolean);
  };

  // -----------------------------------------
  // GET PRODUCT DATA
  // -----------------------------------------

  const getMatchedProduct = (item) => {
    const productId = item.productId || item.id;

    return products.find(
      (product) => String(product.id) === String(productId)
    );
  };

  // -----------------------------------------
  // PRODUCT TYPE DETECTION
  // -----------------------------------------

  const getProductTypes = (item) => {
    const matchedProduct = getMatchedProduct(item);

    const name = normalizeText(matchedProduct?.name || item.name);
    const category = normalizeText(matchedProduct?.category || "");

    const types = new Set();

    const categoryTypeMap = {
      shirt: "shirt",
      shirts: "shirt",
      "t-shirt": "tshirt",
      "t-shirts": "tshirt",
      tshirt: "tshirt",
      tshirts: "tshirt",
      hoodie: "hoodie",
      hoodies: "hoodie",
      kurti: "kurti",
      kurtis: "kurti",
      kurtees: "kurti",
      top: "top",
      tops: "top",
      dress: "dress",
      dresses: "dress",
      jeans: "jeans",
      jean: "jeans",
      trouser: "trouser",
      trousers: "trouser",
      sweatshirt: "sweatshirt",
      sweatshirts: "sweatshirt",
    };

    if (categoryTypeMap[category]) {
      types.add(categoryTypeMap[category]);
    }

    if (/\bshirt[\s-]+dress\b/.test(name)) {
      types.add("shirtdress");
    }

    if (/\bt[\s-]*shirts?\b/.test(name)) {
      types.add("tshirt");
    }

    if (/\btshirts?\b/.test(name)) {
      types.add("tshirt");
    }

    const nameWithoutCompounds = name
      .replace(/\bt[\s-]*shirts?\b/g, " ")
      .replace(/\bshirt[\s-]+dress\b/g, " ");

    if (/\bshirts?\b/.test(nameWithoutCompounds)) {
      types.add("shirt");
    }

    if (/\bhoodies?\b/.test(name)) {
      types.add("hoodie");
    }

    if (/\bkurti(?:s|es)?\b/.test(name)) {
      types.add("kurti");
    }

    if (/\btops?\b/.test(name)) {
      types.add("top");
    }

    if (!/\bshirt[\s-]+dress\b/.test(name)) {
      if (/\bdresses?\b/.test(name)) {
        types.add("dress");
      }
    }

    if (/\bjeans?\b/.test(name)) {
      types.add("jeans");
    }

    if (/\btrousers?\b/.test(name)) {
      types.add("trouser");
    }

    if (/\bsweatshirts?\b/.test(name)) {
      types.add("sweatshirt");
    }

    return types;
  };

  // -----------------------------------------
  // SEARCH FIELDS
  // -----------------------------------------

  const getSearchFields = (item) => {
    const matchedProduct = getMatchedProduct(item);

    const category = normalizeText(matchedProduct?.category || "");
    const gender = normalizeText(matchedProduct?.gender || "");
    const name = normalizeText(matchedProduct?.name || item.name);
    const color = normalizeText(item.selectedColor || "");
    const size = normalizeText(item.selectedSize || "");

    return {
      name,
      category,
      gender,
      color,
      size,
    };
  };

  // -----------------------------------------
  // CHECK SINGLE SEARCH TERM
  // -----------------------------------------

  const termMatchesProduct = (term, item) => {
    const fields = getSearchFields(item);
    const productTypes = getProductTypes(item);

    const productTypeTerms = new Set([
      "shirt",
      "tshirt",
      "hoodie",
      "kurti",
      "top",
      "dress",
      "jeans",
      "trouser",
      "sweatshirt",
    ]);

    if (productTypeTerms.has(term)) {
      return productTypes.has(term);
    }

    const genderTerms = {
      men: ["men", "gents", "male"],
      gents: ["men", "gents", "male"],
      male: ["men", "gents", "male"],
      women: ["women", "ladies", "female"],
      ladies: ["women", "ladies", "female"],
      female: ["women", "ladies", "female"],
    };

    if (genderTerms[term]) {
      const relatedTerms = genderTerms[term];

      return relatedTerms.some(
        (value) =>
          fields.gender === value ||
          fields.category === value ||
          fields.name.split(" ").includes(value)
      );
    }

    const searchableFields = [
      fields.name,
      fields.category,
      fields.gender,
      fields.color,
      fields.size,
    ];

    return searchableFields.some((field) => {
      const words = normalizeSearchTerms(field);
      return words.includes(term);
    });
  };

  // -----------------------------------------
  // FILTER ORDERS
  // -----------------------------------------

  const filteredOrders = orders.filter((order) => {
    const query = normalizeSearchTerms(searchQuery);

    if (query.length === 0) {
      return true;
    }

    // Search by order number as well.
    const orderNumber = normalizeText(order.orderId);

    if (query.every((term) => orderNumber.includes(term))) {
      return true;
    }

    return (order.items || []).some((product) =>
      query.every((term) => termMatchesProduct(term, product))
    );
  });

  // -----------------------------------------
  // BUY AGAIN FILTER
  // -----------------------------------------

  const buyAgainProducts = orders
    .flatMap((order) => order.items || [])
    .filter((product) => {
      const query = normalizeSearchTerms(searchQuery);

      if (query.length === 0) {
        return true;
      }

      return query.every((term) =>
        termMatchesProduct(term, product)
      );
    });

  // -----------------------------------------
  // NOT YET SHIPPED
  // -----------------------------------------

  const notShippedOrders = orders.filter((order) =>
    ["Ordered", "Confirmed", "Processing", "Not Yet Shipped"].includes(
      order.status
    )
  );

  // -----------------------------------------
  // HANDLERS
  // -----------------------------------------

  const handleSearch = (e) => {
    e.preventDefault();
  };

  const handleBuyAgain = (item) => {
    handleProductClick(item);
  };

  const handleTrackPackage = (order) => {
    setTrackedOrderId((prev) =>
      prev === order.orderId ? null : order.orderId
    );
  };

  const handleProductReview = (product) => {
    console.log("Review product:", product);
  };

  // -----------------------------------------
  // NOT LOGGED IN
  // -----------------------------------------

  if (!user) {
    return (
      <div className="orders-page">
        <div className="orders-container">
          <div className="orders-top">
            <h1>Your Orders</h1>
          </div>

          <div className="orders-empty">
            <h2>Please sign in to see your orders</h2>
            <p>Sign in to view the products you have ordered.</p>

            <button
              type="button"
              className="order-details-btn"
              onClick={() => setAuthModal("signin")}
            >
              Sign In
            </button>
          </div>
        </div>
      </div>
    );
  }



 // -----------------------------------------
// LOADING
// -----------------------------------------

if (loading) {
  return (
    <div className="orders-page">
      <div className="orders-container">
        <Loader />
      </div>
    </div>
  );
}
  // -----------------------------------------
  // API ERROR
  // -----------------------------------------

  if (error) {
    return (
      <div className="orders-page">
        <div className="orders-container">
          <div className="orders-top">
            <h1>Your Orders</h1>
          </div>

          <div className="orders-empty">
            <h2>Unable to load orders</h2>
            <p>{error}</p>

            <button
              type="button"
              className="order-details-btn"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -----------------------------------------
  // MAIN UI
  // -----------------------------------------

  return (
    <div className="orders-page">
      <div className="orders-container">
        {/* TOP */}

        <div className="orders-top">
          <h1>Your Orders</h1>

          <form className="orders-search" onSubmit={handleSearch}>
            <div className="orders-search-box">
              <Search size={19} />

              <input
                type="text"
                placeholder="Search all orders"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </form>
        </div>

        {/* TABS */}

        <div className="orders-tabs">
          <button
            className={activeTab === "orders" ? "active" : ""}
            onClick={() => setActiveTab("orders")}
          >
            Orders
          </button>

          <button
            className={activeTab === "buy-again" ? "active" : ""}
            onClick={() => setActiveTab("buy-again")}
          >
            Buy Again
          </button>

          <button
            className={activeTab === "not-shipped" ? "active" : ""}
            onClick={() => setActiveTab("not-shipped")}
          >
            Not Yet Shipped
          </button>
        </div>

        {/* =====================================
            ORDERS TAB
        ===================================== */}

        {activeTab === "orders" && (
          <>
            <div className="orders-filter">
              <span>
                {filteredOrders.length}{" "}
                {filteredOrders.length === 1 ? "order" : "orders"} placed in
              </span>

              <div className="period-select">
                <select
                  value={orderPeriod}
                  onChange={(e) => setOrderPeriod(e.target.value)}
                >
                  <option value="past 3 months">past 3 months</option>
                  <option value="past 6 months">past 6 months</option>
                  <option value="past year">past year</option>
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                </select>

                <ChevronDown size={16} />
              </div>
            </div>

            {filteredOrders.length === 0 && (
              <div className="orders-empty">
                <h2>
                  {searchQuery
                    ? "No orders found"
                    : "You haven't placed any orders yet"}
                </h2>

                <p>
                  {searchQuery
                    ? "Try searching with another order number or product name."
                    : "Your placed orders will appear here."}
                </p>
              </div>
            )}

            {/* ORDER LIST */}

            <div className="orders-list">
              {filteredOrders.map((order) => (
                <div className="order-card" key={order.orderId}>
                  {/* ORDER HEADER */}

                  <div className="order-card-header">
                    <div className="order-header-item">
                      <span>ORDER PLACED</span>
                      <strong>
                        {formatOrderDate(order.orderDate || order.createdAt)}
                      </strong>
                    </div>

                    <div className="order-header-item">
                      <span>TOTAL</span>
                      <strong>₹{getOrderTotal(order)}</strong>
                    </div>

                    <div className="order-header-item">
                      <span>SHIP TO</span>

                      <button className="ship-to-btn">
                        {getShipToName(order)}
                      </button>
                    </div>

                    <div className="order-header-right">
                      <span>ORDER # {order.orderId}</span>

                      <button
                        className="order-details-btn"
                        onClick={() => handleOrderDetails(order.orderId)}
                      >
                        View order details
                      </button>
                    </div>
                  </div>

                  {/* ORDER BODY */}

                  <div className="order-card-body">
                    <div className="order-products">
                      <h2>{order.status || "Ordered"}</h2>

                      {order.items?.map((item, index) => (
                        <div
                          className="ordered-product"
                          key={`${order.orderId}-${item.productId || item.id}-${index}`}
                        >
                          <div
                            className="ordered-product-image"
                            onClick={() => handleProductClick(item)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                handleProductClick(item);
                              }
                            }}
                          >
                            <img src={item.image} alt={item.name} />
                          </div>

                          <div className="ordered-product-info">
                            <button
                              className="ordered-product-name"
                              onClick={() => handleProductClick(item)}
                            >
                              {item.name}
                            </button>

                            {order.returnText && (
                              <p className="return-text">
                                {order.returnText}
                              </p>
                            )}

                            <button
                              className="buy-again-btn"
                              onClick={() => handleBuyAgain(item)}
                            >
                              <RefreshCcw size={16} />
                              Buy it Again
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* ACTIONS */}

                    <div className="order-actions">
                      <button onClick={() => handleTrackPackage(order)}>
                        {trackedOrderId === order.orderId
                          ? "Hide tracking"
                          : "Track Order"}
                      </button>

                      {order.status === "Delivered" && (
                        <>
                          <button>Leave seller feedback</button>
                          <button>Leave delivery feedback</button>

                          {order.items?.map((item, index) => (
                            <button
                              key={`review-${order.orderId}-${index}`}
                              onClick={() => handleProductReview(item)}
                            >
                              Write a product review
                            </button>
                          ))}
                        </>
                      )}
                    </div>
                  </div>

                  {/* TRACKING TIMELINE */}

                  {trackedOrderId === order.orderId && (
                    <OrderTracker
                      status={order.status}
                      courierName={order.courierName}
                      trackingId={order.trackingId}
                      trackingUrl={order.trackingUrl}
                      expectedDate={order.expectedDate}
                    />
                  )}
                </div>
              ))}
            </div>
          </>
        )}

        {/* =====================================
            BUY AGAIN TAB
        ===================================== */}

        {activeTab === "buy-again" && (
          <div className="buy-again-list">
            {buyAgainProducts.length === 0 ? (
              <div className="orders-empty">
                <h2>
                  {searchQuery
                    ? "No products found"
                    : "No products to buy again"}
                </h2>

                <p>
                  {searchQuery
                    ? "Try searching with another product name, color or size."
                    : "Products from your previous orders will appear here."}
                </p>
              </div>
            ) : (
              buyAgainProducts.map((product, index) => (
                <div
                  className="buy-again-card"
                  key={`${product.productId || product.id}-${index}`}
                >
                  <div
                    className="buy-again-image"
                    onClick={() => handleBuyAgain(product)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        handleBuyAgain(product);
                      }
                    }}
                  >
                    <img src={product.image} alt={product.name} />
                  </div>

                  <div className="buy-again-info">
                    <h3 className="buy-again-product-name">
                      {product.name}
                    </h3>

                    <div className="right-product-price">
                      <strong>
                        <span className="rupee-symbol">₹</span>
                        {product.price}
                        <span className="rupee-symbol">00</span>
                      </strong>

                      <span>{product.discount}</span>
                    </div>

                    <button
                      className="buy-again-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleBuyAgain(product);
                      }}
                    >
                      <RefreshCcw size={16} />
                      Buy it again
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* =====================================
            NOT YET SHIPPED TAB
        ===================================== */}

        {activeTab === "not-shipped" && (
          <div className="orders-list">
            {notShippedOrders.length === 0 ? (
              <div className="orders-empty">
                <h2>No orders to ship</h2>
                <p>
                  You don't have any orders waiting to be shipped.
                </p>
              </div>
            ) : (
              notShippedOrders.map((order) => (
                <div className="order-card" key={order.orderId}>
                  {/* HEADER */}

                  <div className="order-card-header">
                    <div className="order-header-item">
                      <span>ORDER PLACED</span>
                      <strong>
                        {formatOrderDate(order.orderDate || order.createdAt)}
                      </strong>
                    </div>

                    <div className="order-header-item">
                      <span>TOTAL</span>
                      <strong>₹{getOrderTotal(order)}</strong>
                    </div>

                    <div className="order-header-item">
                      <span>SHIP TO</span>
                      <strong>{getShipToName(order)}</strong>
                    </div>

                    <div className="order-header-right">
                      <span>ORDER # {order.orderId}</span>

                      <button
                        className="order-details-btn"
                        onClick={() => handleOrderDetails(order.orderId)}
                      >
                        View order details
                      </button>
                    </div>
                  </div>

                  {/* BODY */}

                  <div className="order-card-body">
                    <div className="order-products">
                      <h2>{order.status || "Ordered"}</h2>

                      {order.items?.map((item, index) => (
                        <div
                          className="ordered-product"
                          key={`${order.orderId}-${index}`}
                        >
                          <div
                            className="ordered-product-image"
                            onClick={() => handleProductClick(item)}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                handleProductClick(item);
                              }
                            }}
                          >
                            <img src={item.image} alt={item.name} />
                          </div>

                          <div className="ordered-product-info">
                            <button
                              className="ordered-product-name"
                              onClick={() => handleProductClick(item)}
                            >
                              {item.name}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="order-actions">
                      <button onClick={() => handleTrackPackage(order)}>
                        {trackedOrderId === order.orderId
                          ? "Hide tracking"
                          : "Track package"}
                      </button>
                    </div>
                  </div>

                  {/* TRACKING TIMELINE */}

                  {trackedOrderId === order.orderId && (
                    <OrderTracker
                      status={order.status}
                      courierName={order.courierName}
                      trackingId={order.trackingId}
                      trackingUrl={order.trackingUrl}
                      expectedDate={order.expectedDate}
                    />
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
