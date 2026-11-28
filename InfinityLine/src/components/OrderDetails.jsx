
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { products } from "../data/products";
import { RefreshCcw } from "lucide-react";
import { getOrderById } from "../services/ordersApi";
import Loader from "./Loader";
import "./orders.css";

function OrderDetails() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // -----------------------------------------
  // FETCH ORDER FROM MONGODB
  // -----------------------------------------

  useEffect(() => {
    let isMounted = true;

    const fetchOrderDetails = async () => {
      try {
        setLoading(true);
        setError("");
        setOrder(null);

        const response = await getOrderById(orderId);

        // Supports { success: true, order: {...} }
        // and a direct order object response.
        const fetchedOrder =
          response.order || response.data || response;

        if (!fetchedOrder || !fetchedOrder.orderId) {
          throw new Error("Order details could not be found.");
        }

        if (isMounted) {
          setOrder(fetchedOrder);
        }
      } catch (err) {
        console.error("Failed to fetch order details:", err);

        if (isMounted) {
          setError(
            err.message || "Unable to load order details. Please try again."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    if (orderId) {
      fetchOrderDetails();
    } else {
      setError("Invalid order number.");
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [orderId]);

  // -----------------------------------------
  // PRODUCT NAVIGATION
  // -----------------------------------------

  const handleBuyAgain = (item) => {
    const productId = item.productId || item.id;

    if (!productId) return;

    const color = item.selectedColor || "";

    navigate(
      `/product/${productId}?color=${encodeURIComponent(color)}`
    );
  };

  // -----------------------------------------
  // DATE FORMAT
  // -----------------------------------------

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // -----------------------------------------
  // ADDRESS
  // -----------------------------------------

  const getAddress = () => {
    return order?.address || {};
  };

  // -----------------------------------------
  // ORDER ITEMS
  // -----------------------------------------

  const getOrderItems = () => {
    return Array.isArray(order?.items) ? order.items : [];
  };

  // -----------------------------------------
  // PRODUCT DATA FALLBACK
  // -----------------------------------------

  const getProduct = (item) => {
    const productId = item.productId || item.id;

    return products.find(
      (product) => String(product.id) === String(productId)
    );
  };

  // -----------------------------------------
  // PRODUCT IMAGE
  // -----------------------------------------

  const getItemImage = (item) => {
    if (item.image) {
      return item.image;
    }

    const product = getProduct(item);

    if (!product) {
      return "";
    }

    if (item.selectedColor && Array.isArray(product.colors)) {
      const selectedColor = product.colors.find(
        (color) =>
          String(color.name).toLowerCase() ===
          String(item.selectedColor).toLowerCase()
      );

      if (selectedColor?.image) {
        return selectedColor.image;
      }
    }

    return product.image || "";
  };

  // -----------------------------------------
  // PRODUCT NAME
  // -----------------------------------------

  const getItemName = (item) => {
    if (item.name) {
      return item.name;
    }

    const product = getProduct(item);

    return product?.name || "Product";
  };

  // -----------------------------------------
  // PRODUCT PRICE
  // -----------------------------------------

  const getItemPrice = (item) => {
    return Number(item.price || 0);
  };

  // -----------------------------------------
  // QUANTITY
  // -----------------------------------------

  const getItemQuantity = (item) => {
    return Number(item.quantity || 1);
  };

  // -----------------------------------------
  // LOADING
  // -----------------------------------------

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
  // ERROR / ORDER NOT FOUND
  // -----------------------------------------

  if (error || !order) {
    return (
      <div className="orders-page order-details-page">
        <div className="orders-container order-details-container">
          <div className="orders-empty">
            <h2>
              {error === "Order not found" ||
              error === "Order details could not be found."
                ? "Order not found"
                : "Unable to load order"}
            </h2>

            <p>
              {error || "The order you're looking for could not be found."}
            </p>

            <button
              type="button"
              className="order-details-btn"
              onClick={() => navigate("/orders")}
            >
              Back to My Orders
            </button>
          </div>
        </div>
      </div>
    );
  }

  // -----------------------------------------
  // ORDER DATA
  // -----------------------------------------

  const address = getAddress();
  const orderItems = getOrderItems();

  // -----------------------------------------
  // SUBTOTAL
  // -----------------------------------------

  const calculatedSubtotal = orderItems.reduce(
    (total, item) => {
      const price = getItemPrice(item);
      const quantity = getItemQuantity(item);

      return total + price * quantity;
    },
    0
  );

  const subtotal = Number(
    order.itemsTotal ?? calculatedSubtotal
  );

  // -----------------------------------------
  // DELIVERY CHARGE
  // -----------------------------------------

  const deliveryFee = Number(order.deliveryCharge ?? 0);

  // -----------------------------------------
  // GRAND TOTAL
  // -----------------------------------------

  const grandTotal = Number(
    order.orderTotal ?? subtotal + deliveryFee
  );

  // -----------------------------------------
  // PAYMENT METHOD
  // -----------------------------------------

  const paymentMethod =
    order.paymentMethod === "cod"
      ? "Cash on Delivery"
      : order.paymentMethod === "online"
        ? "Online Payment"
        : order.paymentMethod || "—";

  // -----------------------------------------
  // PAYMENT STATUS
  // -----------------------------------------

  const paymentStatus = order.paymentStatus || "pending";

  // -----------------------------------------
  // MAIN UI
  // -----------------------------------------

  return (
    <div className="orders-page order-details-page">
      <div className="orders-container order-details-container">

        <div className="order-details-parent-card">

          {/* =====================================
              HEADING
          ===================================== */}

          <div className="order-details-heading">

            <h1>Order Details</h1>

            <div className="order-details-meta">

              <span>
                Order placed{" "}
                <strong>
                  {formatDate(order.orderDate || order.createdAt)}
                </strong>
              </span>

              <span>
                Order Number{" "}
                <strong>{order.orderId || "—"}</strong>
              </span>

            </div>

          </div>

          {/* =====================================
              SHIP TO / PAYMENT / ORDER SUMMARY
          ===================================== */}

          <div className="order-details-info-card">

            {/* SHIP TO */}

            <div className="order-details-info-section">

              <h3>Ship to</h3>

              <div className="order-details-address">

                <strong>
                  {address.fullName || "—"}
                </strong>

                {address.house && (
                  <p>{address.house}</p>
                )}

                {address.area && (
                  <p>{address.area}</p>
                )}

                <p>
                  {address.city ? `${address.city}, ` : ""}
                  {address.state ? `${address.state} ` : ""}
                  {address.pincode || ""}
                </p>

                {address.mobile && (
                  <p>Phone: {address.mobile}</p>
                )}

                {address.label && (
                  <p>Address Type: {address.label}</p>
                )}

              </div>

            </div>

            {/* PAYMENT METHOD */}

            <div className="order-details-info-section">

              <h3>Payment Method</h3>

              <p className="order-payment-method">
                {paymentMethod}
              </p>

              <p>
                Payment Status:{" "}
                <strong>
                  {paymentStatus.charAt(0).toUpperCase() +
                    paymentStatus.slice(1)}
                </strong>
              </p>

            </div>

            {/* ORDER SUMMARY */}

            <div className="order-details-info-section order-summary-section">

              <h3>Order Summary</h3>

              <div className="order-summary-row">

                <span>Item(s) Subtotal:</span>

                <span>
                  ₹{subtotal.toFixed(2)}
                </span>

              </div>

              <div className="order-summary-row">

                <span>Shipping charges:</span>

                <span>₹0.00</span>

              </div>

              <div className="order-summary-row">

                <span>Delivery fee:</span>

                <span>
                  ₹{deliveryFee.toFixed(2)}
                </span>

              </div>

              <div className="order-summary-divider" />

              <div className="order-summary-total">

                <strong>Grand Total:</strong>

                <strong>
                  ₹{grandTotal.toFixed(2)}
                </strong>

              </div>

            </div>

          </div>

          {/* =====================================
              PRODUCTS
          ===================================== */}

          <div className="order-details-products-card">

            <h1>{order.status || "Ordered"}</h1>

            {orderItems.length === 0 ? (

              <p className="order-details-no-products">
                No products found for this order.
              </p>

            ) : (

              orderItems.map((item, index) => {

                const itemPrice = getItemPrice(item);
                const quantity = getItemQuantity(item);
                const image = getItemImage(item);
                const name = getItemName(item);

                const itemKey =
                  item.productId ||
                  item.id ||
                  `${name}-${index}`;

                return (

                  <div
                    className="order-details-product"
                    key={`${itemKey}-${index}`}
                  >

                    {/* PRODUCT IMAGE */}

                    <div className="order-details-product-image">

                      {image ? (

                        <img
                          src={image}
                          alt={name}
                        />

                      ) : (

                        <div className="order-details-no-image">
                          No Image
                        </div>

                      )}

                    </div>

                    {/* PRODUCT INFORMATION */}

                    <div className="order-details-product-info">

                      <div className="order-details-product-name">
                        {name}
                      </div>

                      <div className="product-details">

                        {/* COLOR */}

                        {item.selectedColor && (
                          <p>
                            <span>Color:</span>{" "}
                            {item.selectedColor}
                          </p>
                        )}

                        {/* SIZE */}

                        {item.selectedSize && (
                          <p>
                            <span>Size:</span>{" "}
                            {item.selectedSize}
                          </p>
                        )}

                        {/* QUANTITY */}

                        <p>
                          <span>Quantity:</span>{" "}
                          {quantity}
                        </p>

                      </div>

                      {/* PRICE */}

                      <div className="order-details-product-price">
                        ₹{itemPrice.toFixed(2)}
                      </div>

                      {/* BUY AGAIN */}

                      <button
                        className="buy-again-btn"
                        onClick={() => handleBuyAgain(item)}
                      >
                        <RefreshCcw size={16} />
                        Buy it Again
                      </button>

                    </div>

                  </div>

                );
              })

            )}

          </div>

        </div>

      </div>
    </div>
  );
}

export default OrderDetails;
