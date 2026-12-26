
import React, {
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { useLocation, useNavigate } from "react-router-dom";

import {
  Search,
  Menu,
  X,
  LayoutDashboard,
  Package,
  ShoppingBag,
  ChartNoAxesCombined,
  Users,
  Star,
  Tags,
  Settings,
  Bell,
  ChevronRight,
  ArrowUpRight,
  IndianRupee,
  ShoppingCart,
  Boxes,
  CircleAlert,
  CalendarDays,
  MoreHorizontal,
  Plus,
  RefreshCw,
  Clock3,
  ArrowLeft,
} from "lucide-react";

import "./adminDashboard.css";

// =====================================
// API CONFIGURATION
// =====================================

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const ADMIN_NOTIFICATION_STORAGE_KEY =
  "infinityLineAdminNotificationsV1";

const getAdminHeaders = () => {
  const token = localStorage.getItem("infinityLineAdminToken");

  if (!token) {
    throw new Error("Admin login required. Please login again.");
  }

  return {
    Authorization: `Bearer ${token}`,
  };
};

const fetchAdminAPI = async (endpoint) => {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: "GET",
    headers: getAdminHeaders(),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Unable to fetch data.");
  }

  return data;
};

// =====================================
// NOTIFICATION HELPERS
// =====================================

const getOrderNotificationId = (order) => {
  return String(order?._id || order?.orderId || "");
};

const readNotificationStore = () => {
  try {
    const saved = localStorage.getItem(
      ADMIN_NOTIFICATION_STORAGE_KEY
    );

    if (!saved) {
      return {
        initialized: false,
        knownOrderIds: [],
        notifications: [],
      };
    }

    const parsed = JSON.parse(saved);

    return {
      initialized: Boolean(parsed.initialized),
      knownOrderIds: Array.isArray(parsed.knownOrderIds)
        ? parsed.knownOrderIds
        : [],
      notifications: Array.isArray(parsed.notifications)
        ? parsed.notifications
        : [],
    };
  } catch (error) {
    console.error("Notification storage error:", error);

    return {
      initialized: false,
      knownOrderIds: [],
      notifications: [],
    };
  }
};

const formatNotificationTime = (dateValue) => {
  if (!dateValue) return "Just now";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) {
    return "Just now";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getNotificationProductId = (item) => {
  return String(
    item?.productId ??
    item?.id ??
    item?._id ??
    ""
  );
};

// =====================================
// FORMAT HELPERS
// =====================================

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount) || 0);

const formatCompactINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    notation: "compact",
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 1,
  }).format(Number(amount) || 0);

const formatDate = (dateValue) => {
  if (!dateValue) return "--";

  const date = new Date(dateValue);

  if (Number.isNaN(date.getTime())) return "--";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getProductImage = (product) => {
  let image = product?.image;

  if (!image && Array.isArray(product?.images)) {
    image = product.images[0];
  }

  if (Array.isArray(image)) {
    image = image[0];
  }

  if (image && typeof image === "object") {
    image = image.url || image.src || image.image;
  }

  return typeof image === "string" ? image : "";
};

const getProductCategory = (category) => {
  if (Array.isArray(category)) {
    return category.join(", ") || "--";
  }

  if (category && typeof category === "object") {
    return Object.values(category).join(", ") || "--";
  }

  return category || "--";
};

const getProductPrice = (price) => {
  if (typeof price === "number") {
    return formatINR(price);
  }

  if (typeof price === "string" && price.trim()) {
    const numericPrice = Number(price.replace(/[₹,\s]/g, ""));

    return Number.isFinite(numericPrice)
      ? formatINR(numericPrice)
      : price;
  }

  return "--";
};

const getProductSizes = (sizes) => {
  if (Array.isArray(sizes)) {
    return sizes
      .map((size) =>
        typeof size === "object"
          ? size.name || size.size || ""
          : size
      )
      .filter(Boolean)
      .join(", ");
  }

  if (typeof sizes === "string") {
    return sizes;
  }

  return "--";
};

// =====================================
// NAVIGATION
// =====================================

const navigation = [
  {
    label: "Overview",
    icon: LayoutDashboard,
    description: "Store performance at a glance",
  },
  {
    label: "Inventory",
    icon: Package,
    description: "Products and catalogue",
  },
  {
    label: "Orders",
    icon: ShoppingBag,
    description: "Manage customer orders",
  },
  {
    label: "Sales & Analytics",
    icon: ChartNoAxesCombined,
    description: "Revenue and sales performance",
  },
  {
    label: "Customers",
    icon: Users,
    description: "Customer details and activity",
  },
  {
    label: "Reviews & Ratings",
    icon: Star,
    description: "Product feedback and ratings",
  },
  {
    label: "Categories",
    icon: Tags,
    description: "Organise your product catalogue",
  },
  {
    label: "Settings",
    icon: Settings,
    description: "Store and account preferences",
  },
];

// =====================================
// ORDER STATUS BADGE
// =====================================

function StatusBadge({ status }) {
  const statusClass = String(status || "unknown")
    .toLowerCase()
    .replaceAll(" ", "-");

  return (
    <span className={`ad-status ad-status-${statusClass}`}>
      {status || "Unknown"}
    </span>
  );
}

// =====================================
// UNAVAILABLE SECTION
// =====================================

function UnavailableSection({ section }) {
  return (
    <section className="ad-panel" style={{ padding: "36px 24px" }}>
      <div style={{ textAlign: "center" }}>
        <CircleAlert size={34} />

        <h2 style={{ marginTop: 14 }}>
          {section} module is not connected yet
        </h2>

        <p style={{ marginTop: 8 }}>
          The required backend API is not available in the current
          project configuration. No sample or dummy data is being shown.
        </p>
      </div>
    </section>
  );
}

// =====================================
// ADMIN DASHBOARD
// =====================================

export default function AdminDashboardUI() {
  const navigate = useNavigate();
  const location = useLocation();

  const [drawerOpen, setDrawerOpen] = useState(false);

  // DRAWER ACCESSIBILITY REFS
  const menuButtonRef = useRef(null);
  const drawerRef = useRef(null);

  const [activeSection, setActiveSection] = useState(
    location.state?.adminSection || "Overview"
  );

  const [search, setSearch] = useState("");

  // =====================================
  // NOTIFICATION STATES
  // =====================================

  const [notificationStore, setNotificationStore] = useState(
    readNotificationStore
  );

  const notificationStoreRef = useRef(notificationStore);

  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const ordersRequestInFlightRef = useRef(false);

  // =====================================
  // OVERVIEW STATES
  // =====================================

  const [overview, setOverview] = useState(null);
  const [overviewLoading, setOverviewLoading] = useState(true);
  const [overviewError, setOverviewError] = useState("");

  // =====================================
  // SALES STATES
  // =====================================

  const [salesData, setSalesData] = useState([]);
  const [salesTotal, setSalesTotal] = useState(0);
  const [salesLoading, setSalesLoading] = useState(true);
  const [salesError, setSalesError] = useState("");

  // =====================================
  // ORDER STATUS STATES
  // =====================================

  const [orderDistribution, setOrderDistribution] = useState([]);
  const [statusTotalOrders, setStatusTotalOrders] = useState(0);
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState("");

  // =====================================
  // RECENT ORDERS STATES
  // =====================================

  const [recentOrders, setRecentOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(true);
  const [ordersError, setOrdersError] = useState("");

  // =====================================
  // TOP PRODUCTS STATES
  // =====================================

  const [topProducts, setTopProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  // =====================================
  // INVENTORY STATES
  // =====================================

  const [inventory, setInventory] = useState([]);
  const [inventoryLoading, setInventoryLoading] = useState(false);
  const [inventoryError, setInventoryError] = useState("");

  // =====================================
  // DRAWER CLOSE HANDLER
  // =====================================

  const closeDrawer = () => {
    // Move focus outside the drawer before hiding it.
    menuButtonRef.current?.focus();

    setDrawerOpen(false);
  };

  // =====================================
  // SAVE NOTIFICATION STORE
  // =====================================

  const saveNotificationStore = (nextStore) => {
    notificationStoreRef.current = nextStore;

    setNotificationStore(nextStore);

    try {
      localStorage.setItem(
        ADMIN_NOTIFICATION_STORAGE_KEY,
        JSON.stringify(nextStore)
      );
    } catch (error) {
      console.error("Unable to save notifications:", error);
    }
  };

  // =====================================
  // MARK ONE NOTIFICATION AS READ
  // =====================================

  const markNotificationRead = (notificationId) => {
    const previous = notificationStoreRef.current;

    const updatedNotifications = previous.notifications.map(
      (notification) =>
        notification.id === notificationId
          ? { ...notification, read: true }
          : notification
    );

    saveNotificationStore({
      ...previous,
      notifications: updatedNotifications,
    });
  };

  // =====================================
  // MARK ALL NOTIFICATIONS AS READ
  // =====================================

  const markAllNotificationsRead = () => {
    const previous = notificationStoreRef.current;

    saveNotificationStore({
      ...previous,
      notifications: previous.notifications.map(
        (notification) => ({
          ...notification,
          read: true,
        })
      ),
    });
  };

  // =====================================
  // UNREAD NOTIFICATION COUNT
  // =====================================

  const unreadNotificationCount = useMemo(() => {
    return notificationStore.notifications.filter(
      (notification) => !notification.read
    ).length;
  }, [notificationStore]);

  // =====================================
  // LOAD OVERVIEW
  // =====================================

  const loadOverview = async () => {
    try {
      setOverviewLoading(true);
      setOverviewError("");

      const data = await fetchAdminAPI("/admin/overview");

      setOverview(data.overview || null);
    } catch (error) {
      console.error("Overview API error:", error);
      setOverviewError(error.message);
    } finally {
      setOverviewLoading(false);
    }
  };

  // =====================================
  // LOAD SALES
  // =====================================

  const loadSales = async () => {
    try {
      setSalesLoading(true);
      setSalesError("");

      const data = await fetchAdminAPI("/admin/sales/last-7-days");

      setSalesData(data.sales || []);
      setSalesTotal(data.totalSales || 0);
    } catch (error) {
      console.error("Sales API error:", error);
      setSalesError(error.message);
    } finally {
      setSalesLoading(false);
    }
  };

  // =====================================
  // LOAD ORDER STATUS
  // =====================================

  const loadOrderStatus = async () => {
    try {
      setStatusLoading(true);
      setStatusError("");

      const data = await fetchAdminAPI(
        "/admin/orders/status-distribution"
      );

      setOrderDistribution(data.distribution || []);
      setStatusTotalOrders(data.totalOrders || 0);
    } catch (error) {
      console.error("Order status API error:", error);
      setStatusError(error.message);
    } finally {
      setStatusLoading(false);
    }
  };

  // =====================================
  // LOAD RECENT ORDERS + DETECT NEW ORDERS
  // =====================================

  const loadRecentOrders = async (showLoading = true) => {
    if (ordersRequestInFlightRef.current) return;

    ordersRequestInFlightRef.current = true;

    try {
      if (showLoading) {
        setOrdersLoading(true);
      }

      setOrdersError("");

      const data = await fetchAdminAPI("/admin/orders");

      const orders = Array.isArray(data.orders)
        ? data.orders
        : [];

      setRecentOrders(orders);

      const currentOrderIds = orders
        .map(getOrderNotificationId)
        .filter(Boolean);

      const previous = notificationStoreRef.current;

      // First dashboard visit:
      // Existing orders are treated as old orders.
      // They will not generate notifications.

      if (!previous.initialized) {
        saveNotificationStore({
          ...previous,
          initialized: true,
          knownOrderIds: [
            ...new Set(currentOrderIds),
          ].slice(-1000),
        });

        return;
      }

      // Detect orders not seen before.

      const knownIds = new Set(
        previous.knownOrderIds || []
      );

      const newOrders = orders.filter((order) => {
        const orderId = getOrderNotificationId(order);

        return orderId && !knownIds.has(orderId);
      });

      // Convert new orders into notifications.

      const newNotifications = newOrders.map((order) => ({
        id: getOrderNotificationId(order),
        order,
        createdAt:
          order.createdAt ||
          order.orderDate ||
          new Date().toISOString(),
        read: false,
      }));

      const updatedKnownIds = [
        ...new Set([
          ...(previous.knownOrderIds || []),
          ...currentOrderIds,
        ]),
      ].slice(-1000);

      // Save notifications and known orders.

      saveNotificationStore({
        initialized: true,
        knownOrderIds: updatedKnownIds,
        notifications: [
          ...newNotifications,
          ...(previous.notifications || []),
        ].slice(0, 50),
      });
    } catch (error) {
      console.error("Recent orders API error:", error);
      setOrdersError(error.message);
    } finally {
      ordersRequestInFlightRef.current = false;

      if (showLoading) {
        setOrdersLoading(false);
      }
    }
  };

  // =====================================
  // LOAD TOP PRODUCTS
  // =====================================

  const loadTopProducts = async () => {
    try {
      setProductsLoading(true);
      setProductsError("");

      const data = await fetchAdminAPI("/admin/products/top-selling");

      setTopProducts(data.products || []);
    } catch (error) {
      console.error("Top products API error:", error);
      setProductsError(error.message);
    } finally {
      setProductsLoading(false);
    }
  };

  // =====================================
  // LOAD INVENTORY
  // =====================================

  const loadInventory = async () => {
    try {
      setInventoryLoading(true);
      setInventoryError("");

      const data = await fetchAdminAPI("/products");

      setInventory(
        Array.isArray(data.products) ? data.products : []
      );
    } catch (error) {
      console.error("Inventory API error:", error);
      setInventoryError(error.message);
    } finally {
      setInventoryLoading(false);
    }
  };

  // =====================================
  // INITIAL DATA LOAD
  // =====================================

  useEffect(() => {
    loadOverview();
    loadSales();
    loadOrderStatus();
    loadTopProducts();
  }, []);

  // =====================================
  // ORDER POLLING
  // Check for new orders every 10 seconds
  // =====================================

  useEffect(() => {
    loadRecentOrders(true);

    const interval = setInterval(() => {
      loadRecentOrders(false);
    }, 10000);

    return () => {
      clearInterval(interval);
    };
  }, []);

  // =====================================
  // INVENTORY LOAD ON OPEN
  // =====================================

  useEffect(() => {
    if (activeSection === "Inventory" && inventory.length === 0) {
      loadInventory();
    }
  }, [activeSection]);

  // =====================================
  // REFRESH DASHBOARD
  // =====================================

  const refreshDashboard = () => {
    loadOverview();
    loadSales();
    loadOrderStatus();
    loadRecentOrders(false);
    loadTopProducts();

    if (activeSection === "Inventory") {
      loadInventory();
    }
  };

  // =====================================
  // OPEN NOTIFICATION PRODUCT
  // =====================================

  const handleNotificationProductClick = (
    notification,
    item
  ) => {
    markNotificationRead(notification.id);

    setNotificationsOpen(false);

    const order = notification.order || {};

    navigate("/admin/orders", {
      state: {
        focusOrderId: order._id || "",
        focusOrderNumber: order.orderId || "",
        focusProductId: getNotificationProductId(item),
      },
    });
  };

  // =====================================
  // OPEN NOTIFICATION ORDER
  // =====================================

  const handleNotificationOrderClick = (notification) => {
    markNotificationRead(notification.id);

    setNotificationsOpen(false);

    const order = notification.order || {};

    navigate("/admin/orders", {
      state: {
        focusOrderId: order._id || "",
        focusOrderNumber: order.orderId || "",
      },
    });
  };

  // =====================================
  // OVERVIEW METRICS
  // =====================================

  const metrics = [
    {
      label: "Total Sales",
      value: overviewLoading
        ? "Loading..."
        : overviewError
          ? "--"
          : formatINR(overview?.totalRecognizedSales),
      note: "Recognized delivered sales",
      icon: IndianRupee,
      tone: "violet",
    },
    {
      label: "Total Orders",
      value: overviewLoading
        ? "Loading..."
        : overviewError
          ? "--"
          : (overview?.totalOrders ?? 0).toLocaleString("en-IN"),
      note: "All customer orders",
      icon: ShoppingCart,
      tone: "blue",
    },
    {
      label: "Products",
      value: overviewLoading
        ? "Loading..."
        : overviewError
          ? "--"
          : (overview?.totalProducts ?? 0).toLocaleString("en-IN"),
      note: "Total listed products",
      icon: Boxes,
      tone: "amber",
    },
    {
      label: "Customers",
      value: overviewLoading
        ? "Loading..."
        : overviewError
          ? "--"
          : (overview?.totalCustomers ?? 0).toLocaleString("en-IN"),
      note: "Registered customers",
      icon: Users,
      tone: "green",
    },
  ];

  // =====================================
  // SALES CHART
  // =====================================

  const maxSales = Math.max(
    0,
    ...salesData.map((item) => Number(item.totalSales) || 0)
  );

  const chartMax = maxSales > 0 ? maxSales : 1;

  const chartLabels = [
    formatCompactINR(chartMax),
    formatCompactINR(chartMax * 0.66),
    formatCompactINR(chartMax * 0.33),
    "₹0",
  ];

  // =====================================
  // ORDER STATUS CALCULATIONS
  // =====================================

  const statusCounts = useMemo(() => {
    const counts = {
      delivered: 0,
      processing: 0,
      shipped: 0,
      cancelled: 0,
    };

    orderDistribution.forEach((item) => {
      const status = String(item.status || "").toLowerCase();
      const count = Number(item.count) || 0;

      if (status === "delivered") {
        counts.delivered += count;
      } else if (status === "ordered" || status === "confirmed") {
        counts.processing += count;
      } else if (
        status === "shipped" ||
        status === "out for delivery"
      ) {
        counts.shipped += count;
      } else if (status === "cancelled") {
        counts.cancelled += count;
      }
    });

    return counts;
  }, [orderDistribution]);

  const getStatusPercentage = (count) => {
    if (!statusTotalOrders) return 0;

    return Math.round((count / statusTotalOrders) * 100);
  };

  // =====================================
  // RECENT ORDERS SEARCH
  // =====================================

  const filteredOrders = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return recentOrders.slice(0, 5);

    return recentOrders
      .filter((order) => {
        const customerName =
          order.user?.name ||
          order.address?.fullName ||
          "";

        return [
          order.orderId,
          customerName,
          order.user?.email,
          order.status,
        ].some((value) =>
          String(value || "").toLowerCase().includes(query)
        );
      })
      .slice(0, 5);
  }, [search, recentOrders]);

  // =====================================
  // INVENTORY SEARCH
  // =====================================

  const filteredInventory = useMemo(() => {
    const query = search.trim().toLowerCase();

    if (!query) return inventory;

    return inventory.filter((product) => {
      const searchableValues = [
        product.id,
        product.name,
        getProductCategory(product.category),
        product.gender,
      ];

      return searchableValues.some((value) =>
        String(value || "").toLowerCase().includes(query)
      );
    });
  }, [inventory, search]);

  // =====================================
  // NAVIGATION
  // =====================================

  const selectSection = (label) => {
    // Shift focus before closing the drawer.
    closeDrawer();

    if (label === "Orders") {
      navigate("/admin/orders");
      return;
    }

    setActiveSection(label);
    setSearch("");
  };

  const goToOrders = () => {
    navigate("/admin/orders");
  };

  // =====================================
  // CURRENT DATE
  // =====================================

  const currentDate = new Date().toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  // =====================================
  // NOTIFICATION DROPDOWN
  // =====================================

  const renderNotifications = () => (
    <div className="ad-notification-wrap">
      <button
        className="ad-icon-button ad-notification"
        onClick={() => {
          closeDrawer();
          setNotificationsOpen((open) => !open);
        }}
        aria-label={`Notifications${
          unreadNotificationCount
            ? `, ${unreadNotificationCount} unread`
            : ""
        }`}
        aria-expanded={notificationsOpen}
        title="Notifications"
      >
        <Bell size={19} />

        {unreadNotificationCount > 0 && (
          <span className="ad-notification-count">
            {unreadNotificationCount > 99
              ? "99+"
              : unreadNotificationCount}
          </span>
        )}
      </button>

      {notificationsOpen && (
        <div className="ad-notification-dropdown">
          <div className="ad-notification-header">
            <div className="ad-notification-title">
              <button
                type="button"
                className="ad-notification-back"
                onClick={() => {
                  setNotificationsOpen(false);
                }}
                aria-label="Go to previous page"
                title="Go back"
              >
                <ArrowLeft size={19} />
              </button>

              <div>
                <h3>Notifications</h3>

                <p>
                  {unreadNotificationCount > 0
                    ? `${unreadNotificationCount} unread notification${
                        unreadNotificationCount > 1 ? "s" : ""
                      }`
                    : "You're all caught up"}
                </p>
              </div>
            </div>

            {unreadNotificationCount > 0 && (
              <button
                type="button"
                className="ad-notification-mark-read"
                onClick={markAllNotificationsRead}
              >
                Mark all read
              </button>
            )}
          </div>

          <div className="ad-notification-list">
            {notificationStore.notifications.length === 0 ? (
              <div className="ad-notification-empty">
                <Bell size={26} />

                <strong>No notifications yet</strong>

                <p>
                  New customer orders will appear here.
                </p>
              </div>
            ) : (
              notificationStore.notifications.map(
                (notification) => {
                  const order = notification.order || {};

                  const items = Array.isArray(order.items)
                    ? order.items
                    : [];

                  return (
                    <div
                      className={`ad-notification-item ${
                        notification.read
                          ? "is-read"
                          : "is-unread"
                      }`}
                      key={notification.id}
                    >
                      <button
                        type="button"
                        className="ad-notification-order"
                        onClick={() =>
                          handleNotificationOrderClick(notification)
                        }
                      >
                        <div className="ad-notification-order-icon">
                          <ShoppingBag size={17} />
                        </div>

                        <div className="ad-notification-order-copy">
                          <strong>New order received</strong>

                          <span>
                            Order #{order.orderId || notification.id}
                          </span>

                          <small>
                            {formatNotificationTime(
                              notification.createdAt
                            )}
                          </small>
                        </div>

                        {!notification.read && (
                          <span className="ad-notification-unread-dot" />
                        )}
                      </button>

                      <div className="ad-notification-products">
                        {items.length === 0 ? (
                          <button
                            type="button"
                            className="ad-notification-product"
                            onClick={() =>
                              handleNotificationOrderClick(notification)
                            }
                          >
                            <span className="ad-notification-product-info">
                              View order details
                            </span>

                            <ChevronRight size={16} />
                          </button>
                        ) : (
                          items.map((item, index) => {
                            const image = getProductImage(item);

                            return (
                              <button
                                type="button"
                                className="ad-notification-product"
                                key={
                                  item._id ||
                                  `${getNotificationProductId(item)}-${index}`
                                }
                                onClick={() =>
                                  handleNotificationProductClick(
                                    notification,
                                    item
                                  )
                                }
                              >
                                <div className="ad-notification-product-image">
                                  {image ? (
                                    <img
                                      src={image}
                                      alt={item.name || "Product"}
                                      onError={(event) => {
                                        event.currentTarget.style.display =
                                          "none";
                                      }}
                                    />
                                  ) : (
                                    <Package size={20} />
                                  )}
                                </div>

                                <div className="ad-notification-product-info">
                                  <strong>
                                    {item.name || "Product"}
                                  </strong>

                                  <span>
                                    Quantity: {item.quantity ?? 1}
                                  </span>
                                </div>

                                <ChevronRight size={16} />
                              </button>
                            );
                          })
                        )}
                      </div>
                    </div>
                  );
                }
              )
            )}
          </div>

          <div className="ad-notification-footer">
            <button
              type="button"
              onClick={() => {
                setNotificationsOpen(false);
                goToOrders();
              }}
            >
              View all orders <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}
    </div>
  );

  // =====================================
  // OVERVIEW CONTENT
  // =====================================

  const renderOverview = () => (
    <>
      <section className="ad-metric-grid" aria-label="Store summary">
        {metrics.map(({ label, value, note, icon: Icon, tone }) => (
          <article className="ad-metric-card" key={label}>
            <div className="ad-metric-top">
              <span>{label}</span>

              <div className={`ad-metric-icon ${tone}`}>
                <Icon size={19} />
              </div>
            </div>

            <div className="ad-metric-value">{value}</div>

            <div className="ad-metric-foot">
              {overviewLoading ? (
                <span className="ad-change">Loading</span>
              ) : overviewError ? (
                <span className="ad-change attention">
                  <CircleAlert size={13} />
                  Unavailable
                </span>
              ) : (
                <span className="ad-change">Live data</span>
              )}

              <span>{note}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="ad-content-grid">
        {/* SALES OVERVIEW */}

        <article className="ad-panel ad-sales-panel">
          <div className="ad-panel-heading">
            <div>
              <h2>Sales overview</h2>
              <p>Recognized sales performance - Last 7 days</p>
            </div>

            <span className="ad-period-label">Last 7 days</span>
          </div>

          <div className="ad-sales-summary">
            <strong>
              {salesLoading
                ? "Loading..."
                : salesError
                  ? "--"
                  : formatINR(salesTotal)}
            </strong>

            {salesLoading ? (
              <span>Loading sales</span>
            ) : salesError ? (
              <span className="attention">
                <CircleAlert size={14} />
                Unavailable
              </span>
            ) : (
              <span>
                <ArrowUpRight size={14} />
                Live data
              </span>
            )}

            <small>Total recognized sales in last 7 days</small>
          </div>

          <div className="ad-chart">
            <div className="ad-chart-y">
              {chartLabels.map((label, index) => (
                <span key={index}>{label}</span>
              ))}
            </div>

            <div className="ad-chart-area">
              <div className="ad-chart-guides">
                <i />
                <i />
                <i />
                <i />
              </div>

              <div className="ad-bars">
                {salesLoading ? (
                  <div className="ad-sales-loading">
                    Loading sales data...
                  </div>
                ) : salesError ? (
                  <div className="ad-sales-loading">
                    Unable to load sales data.
                  </div>
                ) : salesData.length === 0 ? (
                  <div className="ad-sales-loading">
                    No sales data available.
                  </div>
                ) : (
                  salesData.map((item, index) => {
                    const amount = Number(item.totalSales) || 0;

                    const barHeight =
                      amount > 0
                        ? Math.max((amount / chartMax) * 100, 2)
                        : 0;

                    return (
                      <div
                        className="ad-bar-column"
                        key={item.date || item.day || index}
                      >
                        <div
                          className="ad-bar"
                          style={{ height: `${barHeight}%` }}
                          title={`${item.day}: ${formatINR(amount)} | ${item.totalOrders} orders`}
                        />

                        <span>{item.day}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </article>

        {/* ORDER STATUS */}

        <article className="ad-panel ad-status-panel">
          <div className="ad-panel-heading">
            <div>
              <h2>Order status</h2>
              <p>Current order distribution</p>
            </div>

            <button
              className="ad-more-button"
              onClick={goToOrders}
              aria-label="Open orders"
            >
              <MoreHorizontal size={20} />
            </button>
          </div>

          <div className="ad-status-total">
            <strong>
              {statusLoading
                ? "..."
                : statusError
                  ? "--"
                  : statusTotalOrders.toLocaleString("en-IN")}
            </strong>

            <span>Total orders</span>
          </div>

          {statusLoading ? (
            <div className="ad-sales-loading">
              Loading order status...
            </div>
          ) : statusError ? (
            <div className="ad-sales-loading">
              Unable to load order status.
            </div>
          ) : (
            <>
              <div className="ad-status-track">
                <span
                  className="delivered"
                  style={{
                    width: `${getStatusPercentage(statusCounts.delivered)}%`,
                  }}
                />

                <span
                  className="processing"
                  style={{
                    width: `${getStatusPercentage(statusCounts.processing)}%`,
                  }}
                />

                <span
                  className="shipped"
                  style={{
                    width: `${getStatusPercentage(statusCounts.shipped)}%`,
                  }}
                />

                <span
                  className="cancelled"
                  style={{
                    width: `${getStatusPercentage(statusCounts.cancelled)}%`,
                  }}
                />
              </div>

              <div className="ad-status-legend">
                <div>
                  <i className="delivered" />
                  <span>Delivered</span>
                  <b>{getStatusPercentage(statusCounts.delivered)}%</b>
                </div>

                <div>
                  <i className="processing" />
                  <span>Processing</span>
                  <b>{getStatusPercentage(statusCounts.processing)}%</b>
                </div>

                <div>
                  <i className="shipped" />
                  <span>Shipped</span>
                  <b>{getStatusPercentage(statusCounts.shipped)}%</b>
                </div>

                <div>
                  <i className="cancelled" />
                  <span>Cancelled</span>
                  <b>{getStatusPercentage(statusCounts.cancelled)}%</b>
                </div>
              </div>
            </>
          )}
        </article>
      </section>

      <section className="ad-bottom-grid">
        {/* RECENT ORDERS */}

        <article className="ad-panel ad-orders-panel">
          <div className="ad-panel-heading">
            <div>
              <h2>Recent orders</h2>
              <p>Latest orders from your store</p>
            </div>

            <button className="ad-text-button" onClick={goToOrders}>
              View all <ChevronRight size={15} />
            </button>
          </div>

          <div className="ad-table-scroll">
            <table className="ad-table">
              <thead>
                <tr>
                  <th>ORDER</th>
                  <th>CUSTOMER</th>
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th>STATUS</th>
                </tr>
              </thead>

              <tbody>
                {ordersLoading ? (
                  <tr>
                    <td colSpan="5" className="ad-no-results">
                      Loading recent orders...
                    </td>
                  </tr>
                ) : ordersError ? (
                  <tr>
                    <td colSpan="5" className="ad-no-results">
                      Unable to load orders.
                    </td>
                  </tr>
                ) : filteredOrders.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="ad-no-results">
                      No orders found.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const customerName =
                      order.user?.name ||
                      order.address?.fullName ||
                      "Unknown customer";

                    return (
                      <tr key={order._id || order.orderId}>
                        <td className="ad-order-id">{order.orderId}</td>
                        <td>{customerName}</td>
                        <td>
                          {formatDate(order.orderDate || order.createdAt)}
                        </td>
                        <td className="ad-amount">
                          {formatINR(order.orderTotal)}
                        </td>
                        <td>
                          <StatusBadge status={order.status} />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </article>

        {/* TOP PRODUCTS */}

        <article className="ad-panel ad-products-panel">
          <div className="ad-panel-heading">
            <div>
              <h2>Top products</h2>
              <p>Best performing products</p>
            </div>

            <button
              className="ad-more-button"
              onClick={() => selectSection("Inventory")}
              aria-label="Open inventory"
            >
              <MoreHorizontal size={20} />
            </button>
          </div>

          <div className="ad-product-list">
            {productsLoading ? (
              <div className="ad-sales-loading">
                Loading top products...
              </div>
            ) : productsError ? (
              <div className="ad-sales-loading">
                Unable to load top products.
              </div>
            ) : topProducts.length === 0 ? (
              <div className="ad-sales-loading">
                No recognized product sales yet.
              </div>
            ) : (
              topProducts.map((product, index) => (
                <div
                  className="ad-product-row"
                  key={product.productId || index}
                >
                  <div className={`ad-product-thumb thumb-${index}`}>
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.productName || "Product"}
                        onError={(event) => {
                          event.currentTarget.style.display = "none";
                        }}
                      />
                    ) : (
                      <Package size={22} />
                    )}
                  </div>

                  <div className="ad-product-info">
                    <strong>{product.productName}</strong>

                    <small>
                      {Number(product.totalQuantitySold) || 0} sold
                    </small>

                    <small>
                      Revenue: {formatINR(product.totalRevenue)}
                    </small>
                  </div>
                </div>
              ))
            )}
          </div>

          <button
            className="ad-view-inventory"
            onClick={() => selectSection("Inventory")}
          >
            View inventory <ChevronRight size={15} />
          </button>
        </article>
      </section>
    </>
  );

  // =====================================
  // INVENTORY CONTENT
  // =====================================

  const renderInventory = () => (
    <section className="ad-panel" style={{ padding: 20 }}>
      <div className="ad-panel-heading">
        <div>
          <h2>Product inventory</h2>
          <p>
            Products fetched directly from your MongoDB database
          </p>
        </div>

        <button
          className="ad-secondary-button"
          onClick={loadInventory}
          disabled={inventoryLoading}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      <div style={{ margin: "18px 0" }}>
        <strong>
          {inventoryLoading
            ? "Loading products..."
            : `${filteredInventory.length} products`}
        </strong>
      </div>

      {inventoryLoading ? (
        <div className="ad-sales-loading">
          Loading inventory...
        </div>
      ) : inventoryError ? (
        <div className="ad-sales-loading">
          <p>{inventoryError}</p>

          <button
            className="ad-secondary-button"
            onClick={loadInventory}
          >
            Try Again
          </button>
        </div>
      ) : filteredInventory.length === 0 ? (
        <div className="ad-sales-loading">
          {inventory.length === 0
            ? "No products found in database."
            : "No products match your search."}
        </div>
      ) : (
        <div className="ad-table-scroll">
          <table className="ad-table">
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>ID</th>
                <th>CATEGORY</th>
                <th>PRICE</th>
                <th>RATING</th>
                <th>REVIEWS</th>
                <th>SIZES</th>
              </tr>
            </thead>

            <tbody>
              {filteredInventory.map((product, index) => {
                const image = getProductImage(product);

                return (
                  <tr key={product._id || product.id || index}>
                    <td>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 10,
                          minWidth: 170,
                        }}
                      >
                        {image ? (
                          <img
                            src={image}
                            alt={product.name}
                            style={{
                              width: 44,
                              height: 52,
                              objectFit: "cover",
                              borderRadius: 5,
                            }}
                            onError={(event) => {
                              event.currentTarget.style.display = "none";
                            }}
                          />
                        ) : (
                          <Package size={25} />
                        )}

                        <strong>{product.name || "Unnamed product"}</strong>
                      </div>
                    </td>

                    <td>{product.id ?? "--"}</td>

                    <td>{getProductCategory(product.category)}</td>

                    <td className="ad-amount">
                      {getProductPrice(product.price)}
                    </td>

                    <td>{product.rating ?? "--"}</td>

                    <td>{product.reviewCount ?? 0}</td>

                    <td>{getProductSizes(product.sizes)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <p style={{ marginTop: 18, fontSize: 13 }}>
        Product creation, editing and deletion are not enabled because
        the current backend does not provide those write APIs.
      </p>
    </section>
  );

  // =====================================
  // SALES CONTENT
  // =====================================

  const renderSales = () => (
    <>
      <section className="ad-metric-grid">
        <article className="ad-metric-card">
          <div className="ad-metric-top">
            <span>Recognized Sales</span>
            <div className="ad-metric-icon violet">
              <IndianRupee size={19} />
            </div>
          </div>

          <div className="ad-metric-value">
            {overviewLoading
              ? "Loading..."
              : overviewError
                ? "--"
                : formatINR(overview?.totalRecognizedSales)}
          </div>

          <div className="ad-metric-foot">
            <span>Eligible delivered sales</span>
          </div>
        </article>

        <article className="ad-metric-card">
          <div className="ad-metric-top">
            <span>Delivered Orders</span>
            <div className="ad-metric-icon green">
              <ShoppingBag size={19} />
            </div>
          </div>

          <div className="ad-metric-value">
            {overviewLoading
              ? "Loading..."
              : overviewError
                ? "--"
                : overview?.deliveredOrders ?? 0}
          </div>

          <div className="ad-metric-foot">
            <span>Delivered order count</span>
          </div>
        </article>

        <article className="ad-metric-card">
          <div className="ad-metric-top">
            <span>Collected Payments</span>
            <div className="ad-metric-icon blue">
              <IndianRupee size={19} />
            </div>
          </div>

          <div className="ad-metric-value">
            {overviewLoading
              ? "Loading..."
              : overviewError
                ? "--"
                : formatINR(overview?.totalCollectedPayments)}
          </div>

          <div className="ad-metric-foot">
            <span>Payment status: paid</span>
          </div>
        </article>

        <article className="ad-metric-card">
          <div className="ad-metric-top">
            <span>Pending Payments</span>
            <div className="ad-metric-icon amber">
              <Clock3 size={19} />
            </div>
          </div>

          <div className="ad-metric-value">
            {overviewLoading
              ? "Loading..."
              : overviewError
                ? "--"
                : formatINR(overview?.totalPendingPayments)}
          </div>

          <div className="ad-metric-foot">
            <span>Payment status: pending</span>
          </div>
        </article>
      </section>

      <section className="ad-content-grid">
        <article className="ad-panel ad-sales-panel">
          <div className="ad-panel-heading">
            <div>
              <h2>Sales overview</h2>
              <p>Recognized sales performance - Last 7 days</p>
            </div>

            <span className="ad-period-label">Last 7 days</span>
          </div>

          <div className="ad-sales-summary">
            <strong>
              {salesLoading
                ? "Loading..."
                : salesError
                  ? "--"
                  : formatINR(salesTotal)}
            </strong>

            <small>Last 7 days recognized sales</small>
          </div>

          <div className="ad-chart">
            <div className="ad-chart-y">
              {chartLabels.map((label, index) => (
                <span key={index}>{label}</span>
              ))}
            </div>

            <div className="ad-chart-area">
              <div className="ad-chart-guides">
                <i />
                <i />
                <i />
                <i />
              </div>

              <div className="ad-bars">
                {salesLoading ? (
                  <div className="ad-sales-loading">
                    Loading sales data...
                  </div>
                ) : salesError ? (
                  <div className="ad-sales-loading">
                    Unable to load sales data.
                  </div>
                ) : (
                  salesData.map((item, index) => {
                    const amount = Number(item.totalSales) || 0;

                    return (
                      <div
                        className="ad-bar-column"
                        key={item.date || index}
                      >
                        <div
                          className="ad-bar"
                          style={{
                            height: `${
                              amount > 0
                                ? Math.max((amount / chartMax) * 100, 2)
                                : 0
                            }%`,
                          }}
                          title={`${item.day}: ${formatINR(amount)}`}
                        />

                        <span>{item.day}</span>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </article>

        <article className="ad-panel ad-status-panel">
          <div className="ad-panel-heading">
            <div>
              <h2>Order status</h2>
              <p>Current order distribution</p>
            </div>
          </div>

          <div className="ad-status-total">
            <strong>{statusTotalOrders}</strong>
            <span>Total orders</span>
          </div>

          {statusLoading ? (
            <div className="ad-sales-loading">
              Loading order status...
            </div>
          ) : statusError ? (
            <div className="ad-sales-loading">
              Unable to load order status.
            </div>
          ) : (
            <div className="ad-status-legend">
              {orderDistribution.map((item) => (
                <div key={item.status}>
                  <span>{item.status}</span>
                  <b>
                    {item.count} ({getStatusPercentage(item.count)}%)
                  </b>
                </div>
              ))}
            </div>
          )}
        </article>
      </section>
    </>
  );

  // =====================================
  // SECTION CONTENT
  // =====================================

  const renderContent = () => {
    switch (activeSection) {
      case "Overview":
        return renderOverview();

      case "Inventory":
        return renderInventory();

      case "Sales & Analytics":
        return renderSales();

      case "Orders":
        return null;

      case "Customers":
      case "Reviews & Ratings":
      case "Categories":
      case "Settings":
        return <UnavailableSection section={activeSection} />;

      default:
        return renderOverview();
    }
  };

  // =====================================
  // MAIN UI
  // =====================================

  return (
    <div className="ad-shell">

      {/* TOP BAR */}

      <header className="ad-topbar">
        <button
          className="ad-brand"
          onClick={() => selectSection("Overview")}
          aria-label="Go to overview"
        >
          <span className="ad-brand-name">Infinityline</span>
        </button>

        <div className="ad-search-wrap">
          <Search size={18} />

          <input
            type="search"
            placeholder={
              activeSection === "Inventory"
                ? "Search products..."
                : "Search orders, customers..."
            }
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Search dashboard"
          />
        </div>

        <div className="ad-top-actions">
          <button
            className="ad-icon-button"
            onClick={refreshDashboard}
            aria-label="Refresh dashboard data"
            title="Refresh dashboard data"
          >
            <RefreshCw size={18} />
          </button>

          {renderNotifications()}

          <div className="ad-profile">
            <div className="ad-avatar">A</div>

            <div className="ad-profile-copy">
              <strong>Administrator</strong>
              <span>Store Admin</span>
            </div>
          </div>

          {/* MENU BUTTON */}

          <button
            ref={menuButtonRef}
            type="button"
            className={`ad-menu-button ${drawerOpen ? "is-open" : ""}`}
            onClick={() => {
              setNotificationsOpen(false);

              if (drawerOpen) {
                closeDrawer();
              } else {
                setDrawerOpen(true);
              }
            }}
            aria-label={drawerOpen ? "Close menu" : "Open menu"}
            aria-expanded={drawerOpen}
            aria-controls="admin-navigation-drawer"
          >
            {drawerOpen ? <X size={21} /> : <Menu size={21} />}
          </button>
        </div>
      </header>

      {/* DRAWER OVERLAY */}

      {drawerOpen && (
        <button
          type="button"
          className="ad-drawer-overlay"
          onClick={closeDrawer}
          aria-label="Close navigation menu"
        />
      )}

      {/* SIDE DRAWER */}

      <aside
        id="admin-navigation-drawer"
        ref={drawerRef}
        className={`ad-drawer ${drawerOpen ? "ad-drawer-open" : ""}`}
        aria-hidden={!drawerOpen}
        inert={!drawerOpen}
      >
        <div className="ad-drawer-head">
          <div>
            <span className="ad-eyebrow">WORKSPACE</span>
            <h2>Menu</h2>
          </div>
        </div>

        <div className="ad-drawer-store">
          <div className="ad-store-symbol">IL</div>

          <div>
            <strong>Infinity Line</strong>
            <span>Online Store</span>
          </div>

          <span className="ad-live-dot" />
        </div>

        <nav
          className="ad-navigation"
          aria-label="Dashboard navigation"
        >
          <span className="ad-nav-caption">MANAGE STORE</span>

          {navigation.map(({ label, icon: Icon, description }) => (
            <button
              type="button"
              key={label}
              className={`ad-nav-item ${
                activeSection === label ? "active" : ""
              }`}
              onClick={() => selectSection(label)}
              title={description}
            >
              <Icon size={19} strokeWidth={1.8} />

              <span>{label}</span>

              {activeSection === label && (
                <span className="ad-nav-active-dot" />
              )}
            </button>
          ))}
        </nav>

        <div className="ad-drawer-footer">
          <div className="ad-help-icon">?</div>

          <div>
            <strong>Need help?</strong>
            <span>Admin support</span>
          </div>

          <ChevronRight size={17} />
        </div>
      </aside>

      {/* MAIN CONTENT */}

      <main className="ad-main">
        <div className="ad-page-heading">
          <div>
            <div className="ad-breadcrumb">
              Workspace <ChevronRight size={13} /> {activeSection}
            </div>

            <h1>{activeSection}</h1>

            <p>
              {activeSection === "Overview"
                ? "Welcome back! Here's what's happening with your store today."
                : activeSection === "Inventory"
                  ? "View and search products available in your store."
                  : activeSection === "Sales & Analytics"
                    ? "Monitor your store's sales and payment performance."
                    : "Manage your store from this workspace."}
            </p>
          </div>

          <div className="ad-heading-actions">
            <button className="ad-secondary-button">
              <CalendarDays size={16} />
              {currentDate}
            </button>

            {activeSection === "Inventory" && (
              <button
                className="ad-primary-button"
                disabled
                title="Product creation API is not available yet"
              >
                <Plus size={17} />
                Add product
              </button>
            )}

            {activeSection === "Orders" && (
              <button
                className="ad-primary-button"
                onClick={goToOrders}
              >
                <ShoppingBag size={17} />
                Open orders
              </button>
            )}
          </div>
        </div>

        {renderContent()}

        <footer className="ad-footer">
          <span>
            © {new Date().getFullYear()} Infinity Line. All rights reserved.
          </span>

          <span>
            Admin Dashboard <b>·</b> Live database
          </span>
        </footer>
      </main>
    </div>
  );
}

