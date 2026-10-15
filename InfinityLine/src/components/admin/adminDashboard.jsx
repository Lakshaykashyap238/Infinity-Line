import { useEffect, useMemo, useState } from "react";
import{useNavigate} from "react-router-dom";
import {
  Search,
  SlidersHorizontal,
  UserRound,
  ChevronDown,
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  MoreHorizontal,
  TrendingUp,
  Clock3,
  Truck,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import "./adminDashboard.css";

function AdminDashboard() {
    const navigate=useNavigate();
  const [orders, setOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [showAdminMenu, setShowAdminMenu] = useState(false);
  const [showFilter, setShowFilter] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState("All Orders");

  /* =========================================
     GET REAL ORDERS FROM LOCAL STORAGE
  ========================================= */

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

    // If order is placed in another tab/window,
    // admin dashboard will also update.
    window.addEventListener("storage", loadOrders);

    return () => {
      window.removeEventListener("storage", loadOrders);
    };
  }, []);

  /* =========================================
     NORMALIZE STATUS
  ========================================= */

  const getOrderStatus = (order) => {
    const status = String(order?.status || "").trim();

    if (!status) {
      return "Processing";
    }

    return status;
  };

  /* =========================================
     SEARCH + FILTER
  ========================================= */

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    /* Status filter */
    if (selectedFilter !== "All Orders") {
      result = result.filter((order) => {
        const status = getOrderStatus(order).toLowerCase();

        return status === selectedFilter.toLowerCase();
      });
    }

    /* Search */
    const query = searchQuery.trim().toLowerCase();

    if (query) {
      result = result.filter((order) => {
        const orderId = String(
          order?.orderId ||
            order?.id ||
            order?.orderNumber ||
            ""
        ).toLowerCase();

        const customerName = String(
          order?.address?.name ||
            order?.customer?.name ||
            order?.customerName ||
            order?.name ||
            ""
        ).toLowerCase();

        const phone = String(
          order?.address?.phone ||
            order?.customer?.phone ||
            order?.phone ||
            ""
        ).toLowerCase();

        const paymentMethod = String(
          order?.paymentMethod ||
            order?.payment ||
            ""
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
          paymentMethod.includes(query) ||
          items.includes(query)
        );
      });
    }

    return result;
  }, [orders, searchQuery, selectedFilter]);

  /* =========================================
     DASHBOARD STATS
  ========================================= */

  const totalOrders = orders.length;

  const pendingOrders = orders.filter((order) => {
    const status = getOrderStatus(order).toLowerCase();

    return (
      status === "processing" ||
      status === "not yet shipped" ||
      status === "pending"
    );
  }).length;

  const shippedOrders = orders.filter((order) => {
    return getOrderStatus(order).toLowerCase() === "shipped";
  }).length;

  const deliveredOrders = orders.filter((order) => {
    return getOrderStatus(order).toLowerCase() === "delivered";
  }).length;

  const cancelledOrders = orders.filter((order) => {
    return getOrderStatus(order).toLowerCase() === "cancelled";
  }).length;

  /* =========================================
     TOTAL SALES
  ========================================= */

  const totalSales = orders.reduce((total, order) => {
    const amount =
      Number(
        order?.grandTotal ??
          order?.total ??
          order?.totalAmount ??
          order?.orderTotal ??
          0
      ) || 0;

    return total + amount;
  }, 0);

  /* =========================================
     FORMAT MONEY
  ========================================= */

  const formatMoney = (amount) => {
    return `₹${Number(amount || 0).toLocaleString("en-IN")}`;
  };

  /* =========================================
     FORMAT DATE
  ========================================= */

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

  /* =========================================
     CUSTOMER NAME
  ========================================= */

  const getCustomerName = (order) => {
    return (
      order?.address?.name ||
      order?.customer?.name ||
      order?.customerName ||
      order?.name ||
      "Customer"
    );
  };

  /* =========================================
     ORDER ID
  ========================================= */

  const getOrderId = (order) => {
    return (
      order?.orderId ||
      order?.id ||
      order?.orderNumber ||
      "—"
    );
  };

  /* =========================================
     PAYMENT METHOD
  ========================================= */

  const getPaymentMethod = (order) => {
    return (
      order?.paymentMethod ||
      order?.payment ||
      "—"
    );
  };

  /* =========================================
     ORDER AMOUNT
  ========================================= */

  const getOrderAmount = (order) => {
    return (
      order?.grandTotal ??
      order?.total ??
      order?.totalAmount ??
      order?.orderTotal ??
      0
    );
  };

  /* =========================================
     STATUS ICON
  ========================================= */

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

  /* =========================================
     STATUS CLASS
  ========================================= */

  const getStatusClass = (status) => {
    return String(status)
      .toLowerCase()
      .replace(/\s+/g, "-");
  };

  /* =========================================
     STAT CARDS
  ========================================= */

  const stats = [
    {
      title: "Total Orders",
      value: totalOrders,
      icon: ShoppingBag,
      className: "orders",
    },
    {
      title: "Total Sales",
      value: formatMoney(totalSales),
      icon: TrendingUp,
      className: "sales",
    },
    {
      title: "Pending Orders",
      value: pendingOrders,
      icon: Clock3,
      className: "pending",
    },
    {
      title: "Customers",
      value: new Set(
        orders
          .map((order) => {
            return (
              order?.address?.phone ||
              order?.customer?.phone ||
              order?.phone ||
              order?.address?.email ||
              order?.customer?.email ||
              getCustomerName(order)
            );
          })
          .filter(Boolean)
      ).size,
      icon: Users,
      className: "customers",
    },
  ];

  /* =========================================
     FILTER OPTIONS
  ========================================= */

  const filterOptions = [
    "All Orders",
    "Processing",
    "Not Yet Shipped",
    "Shipped",
    "Delivered",
    "Cancelled",
  ];

  return (
    <div className="admin-page">

      {/* =====================================
          TOP NAVBAR
      ===================================== */}

      <header className="admin-navbar">

        {/* Search + Filter */}

        <div className="admin-nav-left">

          <div className="admin-search">
            <Search size={18} />

            <input
              type="text"
              placeholder="Search orders, products, customers..."
              value={searchQuery}
              onChange={(e) =>
                setSearchQuery(e.target.value)
              }
            />
          </div>

          <div className="admin-filter-wrapper">

            <button
              className="admin-filter-btn"
              onClick={() =>
                setShowFilter((prev) => !prev)
              }
            >
              <SlidersHorizontal size={18} />

              <span>Filter</span>

              <ChevronDown size={15} />
            </button>

            {showFilter && (
              <div className="admin-filter-menu">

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


        {/* CENTER LOGO */}

        <div className="admin-logo">
          <span>INFINITY</span>
          <strong>LINE</strong>
        </div>


        {/* ADMIN */}

        <div className="admin-profile-wrapper">

          <button
            className="admin-profile-btn"
            onClick={() =>
              setShowAdminMenu((prev) => !prev)
            }
          >

            <div className="admin-avatar">
              <UserRound size={18} />
            </div>

            <div className="admin-profile-text">
              <span>Admin</span>
              <small>Administrator</small>
            </div>

            <ChevronDown size={16} />

          </button>


          {showAdminMenu && (
            <div className="admin-profile-menu">

              <button>Profile</button>

              <button>Settings</button>

              <button>Logout</button>

            </div>
          )}

        </div>

      </header>


      {/* =====================================
          MAIN CONTENT
      ===================================== */}

      <main className="admin-main">

        {/* Heading */}

        <div className="admin-heading">

          <div>
            <h1>Dashboard</h1>

            <p>
              Overview of your Infinity Line store.
            </p>
          </div>

        </div>


        {/* =====================================
            STAT CARDS
        ===================================== */}

        <section className="admin-stats">

          {stats.map((stat) => {

            const Icon = stat.icon;

            return (
              <div
                className={`admin-stat-card ${stat.className}`}
                key={stat.title}
              >

                <div className="admin-stat-info">

                  <span>{stat.title}</span>

                  <strong>{stat.value}</strong>

                </div>

                <div className="admin-stat-icon">
                  <Icon size={21} />
                </div>

              </div>
            );

          })}

        </section>


        {/* =====================================
            ORDER OVERVIEW
        ===================================== */}

        <section className="admin-order-status">

          <div className="admin-section-heading">

            <div>
              <h2>Order Overview</h2>

              <p>
                Current status of your orders
              </p>
            </div>

          </div>


          <div className="admin-status-grid">

            <div className="admin-status-card">

              <div>
                <span>Processing</span>
                <strong>{pendingOrders}</strong>
              </div>

              <Clock3 size={21} />

            </div>


            <div className="admin-status-card">

              <div>
                <span>Shipped</span>
                <strong>{shippedOrders}</strong>
              </div>

              <Truck size={21} />

            </div>


            <div className="admin-status-card">

              <div>
                <span>Delivered</span>
                <strong>{deliveredOrders}</strong>
              </div>

              <CheckCircle2 size={21} />

            </div>


            <div className="admin-status-card">

              <div>
                <span>Cancelled</span>
                <strong>{cancelledOrders}</strong>
              </div>

              <XCircle size={21} />

            </div>

          </div>

        </section>


        {/* =====================================
            RECENT ORDERS
        ===================================== */}

        <section className="admin-recent-orders">

          <div className="admin-section-heading">

            <div>
              <h2>Recent Orders</h2>

              <p>
                Latest orders placed by customers
              </p>
            </div>

          </div>


          <div className="admin-orders-table-wrapper">

            {filteredOrders.length === 0 ? (

              <div className="admin-no-orders">

                <ShoppingBag size={32} />

                <h3>No orders found</h3>

                <p>
                  {orders.length === 0
                    ? "No order has been placed yet."
                    : "No order matches your search or filter."}
                </p>

              </div>

            ) : (

              <table className="admin-orders-table">

                <thead>

                  <tr>
                    <th>Order</th>
                    <th>Date</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                  </tr>

                </thead>


                <tbody>

                  {filteredOrders
                    .slice(0, 8)
                    .map((order) => {

                      const status =
                        getOrderStatus(order);

                      return (
                        <tr key={getOrderId(order)}>

                          <td>
                            <strong>
                              #{getOrderId(order)}
                            </strong>
                          </td>

                          <td>
                            {formatDate(order)}
                          </td>

                          <td>
                            {getCustomerName(order)}
                          </td>

                          <td>
                            <strong>
                              {formatMoney(
                                getOrderAmount(order)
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

            )}

          </div>

        </section>


        {/* =====================================
            QUICK STORE SUMMARY
        ===================================== */}

        <section className="admin-store-summary">

          <div className="admin-section-heading">

            <div>
              <h2>Store Summary</h2>

              <p>
                Quick overview of your store
              </p>
            </div>

          </div>


          <div className="admin-summary-grid">

            <div className="admin-summary-item">

              <Package size={20} />

              <div>
                <span>Total Products</span>
                <strong>—</strong>
              </div>

            </div>


            <div className="admin-summary-item">

              <Users size={20} />

              <div>
                <span>Total Customers</span>
                <strong>
                  {stats[3].value}
                </strong>
              </div>

            </div>


            <div className="admin-summary-item">

              <ShoppingBag size={20} />

              <div>
                <span>Total Orders</span>
                <strong>
                  {totalOrders}
                </strong>
              </div>

            </div>


            <div className="admin-summary-item">

              <TrendingUp size={20} />

              <div>
                <span>Total Sales</span>
                <strong>
                  {formatMoney(totalSales)}
                </strong>
              </div>

            </div>

          </div>

        </section>

      </main>


      {/* =====================================
          BOTTOM NAVIGATION
      ===================================== */}
<nav className="admin-bottom-nav">
  <button
    className="active"
    onClick={() => navigate("/admin")}
  >
    <LayoutDashboard size={21} />
    <span>Dashboard</span>
  </button>

  <button
    onClick={() => navigate("/admin/orders")}
  >
    <ShoppingBag size={21} />
    <span>Orders</span>
  </button>

  <button
    onClick={() => navigate("/admin/products")}
  >
    <Package size={21} />
    <span>Products</span>
  </button>

  <button
    onClick={() => navigate("/admin/customers")}
  >
    <Users size={21} />
    <span>Customers</span>
  </button>

  <button
    onClick={() => navigate("/admin/more")}
  >
    <MoreHorizontal size={21} />
    <span>More</span>
  </button>
</nav>
    </div>
  );
}

export default AdminDashboard;