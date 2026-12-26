
import { useEffect, useMemo, useState } from "react";
import {
  Search,
  SlidersHorizontal,
  ChevronDown,
  ShoppingBag,
  Clock3,
  Truck,
  CheckCircle2,
  XCircle,
  Package,
  AlertTriangle,
  RotateCcw,
  X,
ArrowLeft,
} from "lucide-react";
import{ useNavigate } from "react-router-dom";

import "./adminOrders.css";
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const ALLOWED_STATUS_TRANSITIONS = {
  Ordered: ["Confirmed", "Cancelled"],
  Confirmed: ["Shipped", "Cancelled"],
  Shipped: ["Out for Delivery"],
  "Out for Delivery": ["Delivered"],
  Delivered: [],
  Cancelled: [],
};

const CANCELLATION_REASONS = [
  "Customer requested cancellation",
  "Product out of stock",
  "Payment issue",
  "Incorrect order details",
  "Delivery unavailable",
  "Other",
];

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All Orders");
  const [showFilter, setShowFilter] = useState(false);

  const [loading, setLoading] = useState(true);
  const [pageError, setPageError] = useState("");
  const [updatingOrderId, setUpdatingOrderId] = useState("");
  const [updateError, setUpdateError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
 
   const navigate= useNavigate();

  
   // Cancellation modal state
  const [cancellationOrder, setCancellationOrder] = useState(null);
  const [cancellationReason, setCancellationReason] = useState("");
  const [cancellationDetails, setCancellationDetails] = useState("");

  // Restore confirmation state
  const [restoreOrder, setRestoreOrder] = useState(null);

  // =====================================
  // FETCH ORDERS FROM MONGODB
  // =====================================

  const loadOrders = async () => {
    try {
      setLoading(true);
      setPageError("");

      const token = localStorage.getItem(
        "infinityLineAdminToken"
      );

      if (!token) {
        throw new Error(
          "Admin authentication required. Please login again."
        );
      }

      const response = await fetch(
        `${API_BASE_URL}/admin/orders`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to fetch orders."
        );
      }

      setOrders(
        Array.isArray(data.orders) ? data.orders : []
      );
    } catch (error) {
      console.error("Admin orders loading error:", error);
      setPageError(error.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // =====================================
  // COMMON API HELPER
  // =====================================

  const getAdminToken = () => {
    const token = localStorage.getItem(
      "infinityLineAdminToken"
    );

    if (!token) {
      throw new Error(
        "Admin authentication required. Please login again."
      );
    }

    return token;
  };

  const sendOrderRequest = async (url, body) => {
    const token = getAdminToken();

    const response = await fetch(url, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });

    const data = await response.json();

    if (!response.ok || !data.success) {
      throw new Error(
        data.message || "Unable to update order."
      );
    }

    return data;
  };

  // =====================================
  // ORDER DATA HELPERS
  // =====================================

  const getOrderStatus = (order) => order?.status || "Ordered";

  const getOrderId = (order) => order?.orderId || "—";

  const getCustomerName = (order) =>
    order?.address?.fullName ||
    order?.user?.name ||
    "Customer";

  const getCustomerPhone = (order) =>
    order?.address?.mobile ||
    order?.user?.mobile ||
    "—";

  const getPaymentMethod = (order) => {
    const method = order?.paymentMethod;

    if (method === "cod") return "Cash on Delivery";
    if (method === "online") return "Online";

    return method || "—";
  };

  const getAmount = (order) => order?.orderTotal ?? 0;

  const formatMoney = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const formatDate = (order) => {
    const dateValue = order?.createdAt || order?.orderDate;

    if (!dateValue) return "—";

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) return "—";

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "Delivered":
        return <CheckCircle2 size={15} />;

      case "Shipped":
      case "Out for Delivery":
        return <Truck size={15} />;

      case "Cancelled":
        return <XCircle size={15} />;

      default:
        return <Clock3 size={15} />;
    }
  };

  const getStatusClass = (status) =>
    String(status).toLowerCase().replace(/\s+/g, "-");

  // =====================================
  // ORDER PRODUCT HELPERS
  // =====================================

  const getOrderItems = (order) =>
    Array.isArray(order?.items) ? order.items : [];

  const getTotalItemQuantity = (order) =>
    getOrderItems(order).reduce(
      (total, item) =>
        total + (Number(item?.quantity) || 0),
      0
    );

  // =====================================
  // UPDATE LOCAL ORDER AFTER API SUCCESS
  // =====================================

  const updateOrderInState = (updatedOrder) => {
    setOrders((previousOrders) =>
      previousOrders.map((item) =>
        item.orderId === updatedOrder.orderId
          ? {
              ...item,
              ...updatedOrder,
              user: item.user,
              address: item.address,
              items: item.items,
            }
          : item
      )
    );
  };

  // =====================================
  // UPDATE ORDER STATUS
  // =====================================

  const handleStatusUpdate = async (orderId, newStatus) => {
    if (!orderId || !newStatus) return;

    const order = orders.find(
      (item) => item.orderId === orderId
    );

    if (!order) return;

    const allowedStatuses =
      ALLOWED_STATUS_TRANSITIONS[order.status] || [];

    if (!allowedStatuses.includes(newStatus)) {
      setUpdateError(
        "This status transition is not allowed."
      );
      return;
    }

    // Open cancellation modal instead of cancelling directly
    if (newStatus === "Cancelled") {
      setCancellationOrder(order);
      setCancellationReason("");
      setCancellationDetails("");
      setUpdateError("");
      setSuccessMessage("");
      return;
    }

    try {
      setUpdatingOrderId(orderId);
      setUpdateError("");
      setSuccessMessage("");

      const data = await sendOrderRequest(
        `${API_BASE_URL}/admin/orders/${encodeURIComponent(
          orderId
        )}/status`,
        { status: newStatus }
      );

      updateOrderInState(data.order);

      setSuccessMessage(data.message);
    } catch (error) {
      console.error("Order status update error:", error);
      setUpdateError(
        error.message || "Unable to update order status."
      );
    } finally {
      setUpdatingOrderId("");
    }
  };

  // =====================================
  // CONFIRM CANCELLATION
  // =====================================

  const handleConfirmCancellation = async () => {
    if (!cancellationOrder || !cancellationReason) {
      setUpdateError("Please select a cancellation reason.");
      return;
    }

    if (
      cancellationReason === "Other" &&
      !cancellationDetails.trim()
    ) {
      setUpdateError(
        "Please enter the cancellation explanation."
      );
      return;
    }

    const orderId = cancellationOrder.orderId;

    try {
      setUpdatingOrderId(orderId);
      setUpdateError("");
      setSuccessMessage("");

      const data = await sendOrderRequest(
        `${API_BASE_URL}/admin/orders/${encodeURIComponent(
          orderId
        )}/status`,
        {
          status: "Cancelled",
          cancellationReason,
          cancellationDetails:
            cancellationReason === "Other"
              ? cancellationDetails.trim()
              : "",
        }
      );

      updateOrderInState(data.order);

      setCancellationOrder(null);
      setCancellationReason("");
      setCancellationDetails("");
      setSuccessMessage(
        `Order #${orderId} cancelled successfully.`
      );
    } catch (error) {
      console.error("Order cancellation error:", error);
      setUpdateError(
        error.message || "Unable to cancel order."
      );
    } finally {
      setUpdatingOrderId("");
    }
  };

  // =====================================
  // RESTORE CANCELLED ORDER
  // =====================================

  const handleRestoreOrder = async () => {
    if (!restoreOrder) return;

    const orderId = restoreOrder.orderId;

    try {
      setUpdatingOrderId(orderId);
      setUpdateError("");
      setSuccessMessage("");

      const data = await sendOrderRequest(
        `${API_BASE_URL}/admin/orders/${encodeURIComponent(
          orderId
        )}/restore-cancellation`,
        {}
      );

      updateOrderInState(data.order);

      setRestoreOrder(null);
      setSuccessMessage(data.message);
    } catch (error) {
      console.error("Order restore error:", error);
      setUpdateError(
        error.message || "Unable to restore order."
      );
    } finally {
      setUpdatingOrderId("");
    }
  };

  // =====================================
  // FILTER + SEARCH
  // =====================================

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    if (selectedFilter !== "All Orders") {
      result = result.filter((order) => {
        const status = getOrderStatus(order);

        if (selectedFilter === "Processing") {
          return (
            status === "Ordered" ||
            status === "Confirmed"
          );
        }

        if (selectedFilter === "Not Yet Shipped") {
          return (
            status === "Ordered" ||
            status === "Confirmed"
          );
        }

        return (
          status.toLowerCase() ===
          selectedFilter.toLowerCase()
        );
      });
    }

    const query = searchQuery.trim().toLowerCase();

    if (query) {
      result = result.filter((order) => {
        const orderId = String(
          getOrderId(order)
        ).toLowerCase();

        const customerName = String(
          getCustomerName(order)
        ).toLowerCase();

        const phone = String(
          getCustomerPhone(order)
        ).toLowerCase();

        const payment = String(
          getPaymentMethod(order)
        ).toLowerCase();

        const productDetails = getOrderItems(order)
          .map((item) =>
            [
              item?.name,
              item?.productId,
              item?.selectedSize,
              item?.selectedColor,
            ]
              .map((value) =>
                String(value || "").toLowerCase()
              )
              .join(" ")
          )
          .join(" ");

        const cancellation = [
          order?.cancellationReason,
          order?.cancellationDetails,
        ]
          .join(" ")
          .toLowerCase();

        return (
          orderId.includes(query) ||
          customerName.includes(query) ||
          phone.includes(query) ||
          payment.includes(query) ||
          productDetails.includes(query) ||
          cancellation.includes(query)
        );
      });
    }

    return result;
  }, [orders, searchQuery, selectedFilter]);

  const filterOptions = [
    "All Orders",
    "Processing",
    "Not Yet Shipped",
    "Shipped",
    "Out for Delivery",
    "Delivered",
    "Cancelled",
  ];

  // =====================================
  // UI
  // =====================================

  return (
    <div className="admin-orders-page">
      {/* HEADER */}

     {/* HEADER */}

<div className="admin-orders-header">
  <div className="admin-orders-heading-left">
   <button
  type="button"
  className="admin-orders-back-button"
  onClick={() => navigate(-1)}
  aria-label="Go back"
  title="Go back"
>
  <ArrowLeft size={20} strokeWidth={2} />
</button>

    <div>
      <h1>Orders</h1>
      <p>Manage all customer orders from your store.</p>
    </div>
  </div>

  <div className="admin-orders-actions">
   

          <div className="admin-orders-filter">
            <button
              type="button"
              onClick={() =>
                setShowFilter((prev) => !prev)
              }
            >
              <SlidersHorizontal size={17} />
              Filter
              <ChevronDown size={15} />
            </button>

            {showFilter && (
              <div className="admin-orders-filter-menu">
                {filterOptions.map((filter) => (
                  <button
                    type="button"
                    key={filter}
                    className={
                      selectedFilter === filter ? "active" : ""
                    }
                    onClick={() => {
                      setSelectedFilter(filter);
                      setShowFilter(false);
                    }}
                  >
                    {filter}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ERROR */}

      {updateError && (
        <div className="admin-orders-error">
          {updateError}
          <button
            type="button"
            onClick={() => setUpdateError("")}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* SUCCESS */}

      {successMessage && (
        <div
          style={{
            marginBottom: 16,
            padding: "12px 16px",
            borderRadius: 6,
            background: "#ecfdf3",
            color: "#167344",
            border: "1px solid #b7ebc9",
            fontSize: 13,
          }}
        >
          {successMessage}
          <button
            type="button"
            onClick={() => setSuccessMessage("")}
            style={{
              float: "right",
              border: 0,
              background: "transparent",
              cursor: "pointer",
              color: "inherit",
            }}
          >
            Dismiss
          </button>
        </div>
      )}

      {/* ORDER COUNT */}

      <div className="admin-orders-count">
        <span>
          Showing <strong>{filteredOrders.length}</strong>{" "}
          {filteredOrders.length === 1 ? "order" : "orders"}
        </span>
      </div>

      {/* ORDERS TABLE */}

      <div className="admin-orders-table-card">
        {loading ? (
          <div className="admin-orders-message">
            Loading orders...
          </div>
        ) : pageError ? (
          <div className="admin-orders-message admin-orders-load-error">
            <p>{pageError}</p>
            <button type="button" onClick={loadOrders}>
              Try Again
            </button>
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="admin-orders-empty">
            <ShoppingBag size={40} />
            <h3>No orders found</h3>
            <p>
              {orders.length === 0
                ? "No customer order has been placed yet."
                : "No order matches your search or filter."}
            </p>
          </div>
        ) : (
          <div className="admin-orders-table-wrapper">
            <table className="admin-orders-table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Products</th>
                  <th> order Date</th>
                  <th>Customer Name</th>
                  <th>Contact</th>
                  <th>Amount</th>
                  <th>Payment mode</th>
                  <th> Order Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order, index) => {
                  const status = getOrderStatus(order);
                  const orderId = getOrderId(order);

                  const allowedStatuses =
                    ALLOWED_STATUS_TRANSITIONS[status] || [];

                  const isUpdating =
                    updatingOrderId === orderId;

                  const orderItems = getOrderItems(order);

                  return (
                    <tr key={`${orderId}-${index}`}>
                      {/* ORDER ID */}

                      <td>
                        <strong>#{orderId}</strong>
                        <div
                          style={{
                            fontSize: 12,
                            color: "#777",
                            marginTop: 5,
                          }}
                        >
                          {orderItems.length}{" "}
                          {orderItems.length === 1
                            ? "product"
                            : "products"}
                          {" · "}
                          {getTotalItemQuantity(order)} items
                        </div>
                      </td>

                      {/* PRODUCT DETAILS */}

                      <td>
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            gap: 12,
                            minWidth: 260,
                          }}
                        >
                          {orderItems.length > 0 ? (
                            orderItems.map((item, itemIndex) => (
                              <div
                                key={`${item.productId || itemIndex}-${itemIndex}`}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 11,
                                  paddingBottom:
                                    itemIndex !== orderItems.length - 1
                                      ? 10
                                      : 0,
                                  borderBottom:
                                    itemIndex !== orderItems.length - 1
                                      ? "1px solid #eeeeee"
                                      : "none",
                                }}
                              >
                                <div
                                  style={{
                                    width: 58,
                                    height: 68,
                                    flexShrink: 0,
                                    borderRadius: 6,
                                    overflow: "hidden",
                                    background: "#f3f4f6",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                  }}
                                >
                                  {item.image ? (
                                    <img
                                      src={item.image}
                                      alt={item.name || "Product"}
                                      style={{
                                        width: "100%",
                                        height: "100%",
                                        objectFit: "cover",
                                      }}
                                      onError={(event) => {
                                        event.currentTarget.style.display =
                                          "none";
                                      }}
                                    />
                                  ) : (
                                    <Package
                                      size={23}
                                      color="#999"
                                    />
                                  )}
                                </div>

                                <div
                                  style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: 4,
                                    minWidth: 0,
                                  }}
                                >
                                  <strong
                                    style={{
                                      fontSize: 13,
                                      color: "#222",
                                     
                                      lineHeight: 1.4,
                                      whiteSpace: "normal",
                                    }}
                                  >
                                    {item.name || "Unnamed product"}
                                  </strong>

                                  <span style={{ fontSize: 12, color: "#555" }}>
                                    Qty:{" "}
                                    <strong>
                                      {Number(item.quantity) || 0}
                                    </strong>
                                  </span>

                                  <span style={{ fontSize: 12, color: "#666" }}>
                                    Size:{" "}
                                    <strong>
                                      {item.selectedSize || "N/A"}
                                    </strong>
                                  </span>

                                  <span style={{ fontSize: 12, color: "#666" }}>
                                    Color:{" "}
                                    <strong>
                                      {item.selectedColor || "N/A"}
                                    </strong>
                                  </span>

                       
                                </div>
                              </div>
                            ))
                          ) : (
                            <span style={{ color: "#999", fontSize: 13 }}>
                              No product details available
                            </span>
                          )}
                        </div>
                      </td>

                      {/* DATE */}

                      <td>{formatDate(order)}</td>

                      {/* CUSTOMER */}

                      <td>
                        <span className="admin-customer-name">
                          {getCustomerName(order)}
                        </span>
                      </td>

                      {/* PHONE */}

                      <td>{getCustomerPhone(order)}</td>

                      {/* AMOUNT */}

                      <td>
                        <strong>
                          {formatMoney(getAmount(order))}
                        </strong>
                      </td>

                      {/* PAYMENT */}

                      <td>{getPaymentMethod(order)}</td>

                      {/* STATUS */}

                      <td>
                        <span
                          className={`admin-order-status-badge ${getStatusClass(
                            status
                          )}`}
                        >
                          {getStatusIcon(status)}
                          {status}
                        </span>

                        {status === "Cancelled" && (
                          <div
                            style={{
                              marginTop: 7,
                              fontSize: 11,
                              color: "#b42318",
                              maxWidth: 180,
                              whiteSpace: "normal",
                            }}
                          >
                            Reason: {order.cancellationReason || "Not recorded"}
                            {order.cancellationReason === "Other" &&
                              order.cancellationDetails && (
                                <div style={{ marginTop: 3 }}>
                                  {order.cancellationDetails}
                                </div>
                              )}
                          </div>
                        )}
                      </td>

                      {/* UPDATE STATUS */}

                      <td>
                        {status === "Cancelled" ? (
                          <button
                            type="button"
                            disabled={isUpdating}
                            onClick={() => setRestoreOrder(order)}
                            style={{
                              display: "inline-flex",
                              alignItems: "center",
                              gap: 6,
                              padding: "8px 10px",
                              border: "1px solid #167344",
                              borderRadius: 5,
                              background: "#fff",
                              color: "#167344",
                              cursor: isUpdating
                                ? "not-allowed"
                                : "pointer",
                              fontSize: 12,
                              fontWeight: 600,
                              opacity: isUpdating ? 0.6 : 1,
                            }}
                          >
                            <RotateCcw size={14} />
                            {isUpdating ? "Restoring..." : "Restore Order"}
                          </button>
                        ) : allowedStatuses.length > 0 ? (
                          <select
                            className="admin-order-status-select"
                            value=""
                            disabled={isUpdating}
                            onChange={(e) =>
                              handleStatusUpdate(
                                orderId,
                                e.target.value
                              )
                            }
                          >
                            <option value="" disabled>
                              {isUpdating
                                ? "Updating..."
                                : "Change status"}
                            </option>

                            {allowedStatuses.map((nextStatus) => (
                              <option
                                key={nextStatus}
                                value={nextStatus}
                              >
                                {nextStatus}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="admin-order-final-status">
                            Final status
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* =====================================
          CANCELLATION CONFIRMATION MODAL
      ===================================== */}

      {cancellationOrder && (
        <div
          onClick={(event) => {
            if (event.target === event.currentTarget) {
              setCancellationOrder(null);
            }
          }}
          style={modalOverlayStyle}
        >
          <div style={modalCardStyle}>
            <div style={modalHeaderStyle}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                }}
              >
                <div style={warningIconStyle}>
                  <AlertTriangle size={21} />
                </div>

                <div>
                  <h2 style={modalTitleStyle}>Cancel Order</h2>
                  <p style={modalSubtitleStyle}>
                    Order #{cancellationOrder.orderId}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setCancellationOrder(null)}
                style={closeButtonStyle}
                aria-label="Close cancellation dialog"
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: "20px 22px" }}>
              <p style={{ margin: "0 0 18px", color: "#444", fontSize: 14 }}>
                Are you sure you want to cancel this order? This action
                will update the order status.
              </p>

              <label style={modalLabelStyle}>
                Cancellation reason *
              </label>

              <select
                value={cancellationReason}
                onChange={(e) => {
                  setCancellationReason(e.target.value);
                  setCancellationDetails("");
                  setUpdateError("");
                }}
                style={modalInputStyle}
              >
                <option value="">Select a reason</option>

                {CANCELLATION_REASONS.map((reason) => (
                  <option key={reason} value={reason}>
                    {reason}
                  </option>
                ))}
              </select>

              {cancellationReason === "Other" && (
                <>
                  <label style={{ ...modalLabelStyle, marginTop: 16 }}>
                    Explain the reason *
                  </label>

                  <textarea
                    value={cancellationDetails}
                    onChange={(e) =>
                      setCancellationDetails(e.target.value)
                    }
                    placeholder="Enter cancellation explanation..."
                    maxLength={500}
                    rows={4}
                    style={{
                      ...modalInputStyle,
                      resize: "vertical",
                      minHeight: 90,
                    }}
                  />

                  <div
                    style={{
                      textAlign: "right",
                      fontSize: 11,
                      color: "#888",
                      marginTop: 4,
                    }}
                  >
                    {cancellationDetails.length}/500
                  </div>
                </>
              )}

              {updateError && (
                <p
                  style={{
                    color: "#b42318",
                    fontSize: 12,
                    margin: "12px 0 0",
                  }}
                >
                  {updateError}
                </p>
              )}
            </div>

            <div style={modalFooterStyle}>
              <button
                type="button"
                disabled={updatingOrderId === cancellationOrder.orderId}
                onClick={() => {
                  setCancellationOrder(null);
                  setUpdateError("");
                }}
                style={secondaryModalButtonStyle}
              >
                Go Back
              </button>

              <button
                type="button"
                disabled={
                  updatingOrderId === cancellationOrder.orderId ||
                  !cancellationReason ||
                  (cancellationReason === "Other" &&
                    !cancellationDetails.trim())
                }
                onClick={handleConfirmCancellation}
                style={{
                  ...dangerModalButtonStyle,
                  opacity:
                    updatingOrderId === cancellationOrder.orderId ||
                    !cancellationReason ||
                    (cancellationReason === "Other" &&
                      !cancellationDetails.trim())
                      ? 0.55
                      : 1,
                  cursor:
                    updatingOrderId === cancellationOrder.orderId
                      ? "not-allowed"
                      : "pointer",
                }}
              >
                {updatingOrderId === cancellationOrder.orderId
                  ? "Cancelling..."
                  : "Confirm Cancellation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =====================================
          RESTORE ORDER CONFIRMATION MODAL
      ===================================== */}

      {restoreOrder && (
        <div style={modalOverlayStyle}>
          <div style={modalCardStyle}>
            <div style={modalHeaderStyle}>
              <div>
                <h2 style={modalTitleStyle}>Restore Order</h2>
                <p style={modalSubtitleStyle}>
                  Order #{restoreOrder.orderId}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setRestoreOrder(null)}
                style={closeButtonStyle}
                aria-label="Close restore dialog"
              >
                <X size={20} />
              </button>
            </div>

            <div style={{ padding: "20px 22px" }}>
              <p style={{ fontSize: 14, color: "#444", margin: 0 }}>
                Do you want to reverse this cancellation? The order
                will return to its previous status:
              </p>

              <strong
                style={{
                  display: "block",
                  marginTop: 12,
                  color: "#167344",
                }}
              >
                {restoreOrder.cancelledFromStatus || "Previous status unavailable"}
              </strong>
            </div>

            <div style={modalFooterStyle}>
              <button
                type="button"
                disabled={updatingOrderId === restoreOrder.orderId}
                onClick={() => setRestoreOrder(null)}
                style={secondaryModalButtonStyle}
              >
                Go Back
              </button>

              <button
                type="button"
                disabled={
                  updatingOrderId === restoreOrder.orderId ||
                  !restoreOrder.cancelledFromStatus
                }
                onClick={handleRestoreOrder}
                style={restoreModalButtonStyle}
              >
                {updatingOrderId === restoreOrder.orderId
                  ? "Restoring..."
                  : "Confirm Restore"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// =====================================
// MODAL STYLES
// =====================================

const modalOverlayStyle = {
  position: "fixed",
  inset: 0,
  zIndex: 9999,
  background: "rgba(0, 0, 0, 0.48)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: 16,
};

const modalCardStyle = {
  width: "100%",
  maxWidth: 460,
  background: "#fff",
  borderRadius: 10,
  boxShadow: "0 18px 55px rgba(0,0,0,0.2)",
  overflow: "hidden",
};

const modalHeaderStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  padding: "18px 22px",
  borderBottom: "1px solid #eee",
};

const modalTitleStyle = {
  margin: 0,
  fontSize: 18,
  fontWeight: 700,
  color: "#222",
};

const modalSubtitleStyle = {
  margin: "4px 0 0",
  fontSize: 12,
  color: "#777",
};

const warningIconStyle = {
  width: 40,
  height: 40,
  borderRadius: "50%",
  background: "#fff1f0",
  color: "#c43225",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
};

const closeButtonStyle = {
  border: 0,
  background: "transparent",
  color: "#777",
  cursor: "pointer",
  padding: 5,
};

const modalLabelStyle = {
  display: "block",
  fontSize: 13,
  fontWeight: 600,
  color: "#333",
  marginBottom: 8,
};

const modalInputStyle = {
  width: "100%",
  boxSizing: "border-box",
  border: "1px solid #d5d5d5",
  borderRadius: 6,
  padding: "11px 12px",
  fontSize: 13,
  color: "#333",
  outline: "none",
  background: "#fff",
};

const modalFooterStyle = {
  display: "flex",
  justifyContent: "flex-end",
  gap: 10,
  padding: "15px 22px",
  borderTop: "1px solid #eee",
  background: "#fafafa",
};

const secondaryModalButtonStyle = {
  padding: "10px 15px",
  border: "1px solid #d5d5d5",
  borderRadius: 6,
  background: "#fff",
  color: "#444",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
};

const dangerModalButtonStyle = {
  padding: "10px 15px",
  border: "1px solid #c43225",
  borderRadius: 6,
  background: "#c43225",
  color: "#fff",
  fontSize: 13,
  fontWeight: 600,
};

const restoreModalButtonStyle = {
  padding: "10px 15px",
  border: "1px solid #167344",
  borderRadius: 6,
  background: "#167344",
  color: "#fff",
  fontSize: 13,
  fontWeight: 600,
  cursor: "pointer",
};

export default AdminOrders;
