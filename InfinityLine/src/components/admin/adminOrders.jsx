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
} from "lucide-react";

import "./adminOrders.css";

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("All Orders");
  const [showFilter, setShowFilter] = useState(false);

  useEffect(() => {
    const loadOrders = () => {
      try {
        const savedOrders = JSON.parse(
          localStorage.getItem("infinityLineOrders") || "[]"
        );

        setOrders(Array.isArray(savedOrders) ? savedOrders : []);
      } catch (error) {
        console.error("Unable to load orders:", error);
        setOrders([]);
      }
    };

    loadOrders();

    window.addEventListener("storage", loadOrders);

    return () => {
      window.removeEventListener("storage", loadOrders);
    };
  }, []);

  const getOrderStatus = (order) => {
    const status = String(order?.status || "").trim();

    return status || "Processing";
  };

  const getOrderId = (order) => {
    return (
      order?.orderId ||
      order?.id ||
      order?.orderNumber ||
      "—"
    );
  };

  const getCustomerName = (order) => {
    return (
      order?.address?.name ||
      order?.customer?.name ||
      order?.customerName ||
      order?.name ||
      "Customer"
    );
  };

  const getCustomerPhone = (order) => {
    return (
      order?.address?.phone ||
      order?.customer?.phone ||
      order?.phone ||
      "—"
    );
  };

  const getPaymentMethod = (order) => {
    return (
      order?.paymentMethod ||
      order?.payment ||
      "—"
    );
  };

  const getAmount = (order) => {
    return (
      order?.grandTotal ??
      order?.total ??
      order?.totalAmount ??
      order?.orderTotal ??
      0
    );
  };

  const formatMoney = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  const formatDate = (order) => {
    const dateValue =
      order?.createdAt ||
      order?.orderDate ||
      order?.date ||
      order?.createdOn;

    if (!dateValue) {
      return "—";
    }

    const date = new Date(dateValue);

    if (Number.isNaN(date.getTime())) {
      return String(dateValue);
    }

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusIcon = (status) => {
    const normalizedStatus = String(status)
      .toLowerCase()
      .trim();

    if (normalizedStatus === "delivered") {
      return <CheckCircle2 size={15} />;
    }

    if (normalizedStatus === "shipped") {
      return <Truck size={15} />;
    }

    if (normalizedStatus === "cancelled") {
      return <XCircle size={15} />;
    }

    return <Clock3 size={15} />;
  };

  const getStatusClass = (status) => {
    return String(status)
      .toLowerCase()
      .replace(/\s+/g, "-");
  };

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    if (selectedFilter !== "All Orders") {
      result = result.filter((order) => {
        return (
          getOrderStatus(order).toLowerCase() ===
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

        const items = Array.isArray(order?.items)
          ? order.items
              .map((item) =>
                String(
                  item?.name ||
                    item?.productName ||
                    ""
                ).toLowerCase()
              )
              .join(" ")
          : "";

        return (
          orderId.includes(query) ||
          customerName.includes(query) ||
          phone.includes(query) ||
          payment.includes(query) ||
          items.includes(query)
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
    "Delivered",
    "Cancelled",
  ];

  return (
    <div className="admin-orders-page">
      <div className="admin-orders-header">
        <div>
          <h1>Orders</h1>
          <p>
            Manage all customer orders from your store.
          </p>
        </div>

        <div className="admin-orders-actions">
          <div className="admin-orders-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search orders, customers, products..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
            />
          </div>

          <div className="admin-orders-filter">
            <button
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
                    key={filter}
                    className={
                      selectedFilter === filter
                        ? "active"
                        : ""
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

      <div className="admin-orders-count">
        <span>
          Showing <strong>{filteredOrders.length}</strong>{" "}
          {filteredOrders.length === 1
            ? "order"
            : "orders"}
        </span>
      </div>

      <div className="admin-orders-table-card">
        {filteredOrders.length === 0 ? (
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
                  <th>Order</th>
                  <th>Date</th>
                  <th>Customer</th>
                  <th>Phone</th>
                  <th>Amount</th>
                  <th>Payment</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order, index) => {
                  const status =
                    getOrderStatus(order);

                  return (
                    <tr
                      key={`${getOrderId(order)}-${index}`}
                    >
                      <td>
                        <strong>
                          #{getOrderId(order)}
                        </strong>
                      </td>

                      <td>
                        {formatDate(order)}
                      </td>

                      <td>
                        <span className="admin-customer-name">
                          {getCustomerName(order)}
                        </span>
                      </td>

                      <td>
                        {getCustomerPhone(order)}
                      </td>

                      <td>
                        <strong>
                          {formatMoney(
                            getAmount(order)
                          )}
                        </strong>
                      </td>

                      <td>
                        {getPaymentMethod(order)}
                      </td>

                      <td>
                        <span
                          className={`admin-order-status-badge ${getStatusClass(
                            status
                          )}`}
                        >
                          {getStatusIcon(status)}
                          {status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminOrders;