
import "./global.css";

import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useNavigate,
  Navigate,
} from "react-router-dom";

import { useEffect, useRef, useState } from "react";

import { CartProvider } from "./context/CartContext";
import { AuthProvider } from "./context/AuthContext";

import CartToast from "./components/CartToast";
import ScrollToTop from "./components/ScrollToTop";
import Navbar from "./components/Navbar";
import Orders from "./components/orders";
import OrderDetails from "./components/OrderDetails";
import Categories from "./components/Categories";
import Footer from "./components/Footer";
import ContactUs from "./components/contactus";
import AboutUs from "./components/aboutUs";
import ShippingDelivery from "./components/ShippingDelivery";
import Slider from "./components/Slider";
import Marquee from "./components/Marquee";
import Products from "./components/Products";

import Cart from "./pages/Cart";
import ProductDetails from "./components/ProductDetails";
import CategoryPage from "./components/CategoryPage";
import SearchResults from "./pages/searchResults";
import Checkout from "./pages/checkout";

import CheckoutHeader from "./components/checkoutheader";
import CheckoutFooter from "./components/checkoutfooter";
import OrderTracker from "./components/OrderTracker";

import AdminDashboard from "./components/admin/adminDashboard";
import AdminOrders from "./components/admin/adminOrders";
import AdminLogin from "./components/admin/adminLogin";

import ForgotPassword from "./pages/ForgotPassword";

import PrivacyPolicy from "./components/PrivacyPolicy";
import TermsConditions from "./components/TermsConditions";

import { useAuth } from "./context/AuthContext";

import "./App.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

/* =========================================
   ADMIN PROTECTED ROUTE
========================================= */

function AdminProtectedRoute({ children }) {
  const token = localStorage.getItem("infinityLineAdminToken");

  const [status, setStatus] = useState(
    token ? "checking" : "unauthorized"
  );

  useEffect(() => {
    if (!token) {
      setStatus("unauthorized");
      return;
    }

    let active = true;

    const verifyAdmin = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/admin/overview`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!active) return;

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("infinityLineAdminToken");
          localStorage.removeItem("infinityLineAdminUser");

          setStatus("unauthorized");
          return;
        }

        if (!response.ok) {
          setStatus("error");
          return;
        }

        setStatus("authorized");

      } catch (error) {
        console.error("Admin verification error:", error);

        if (active) {
          setStatus("error");
        }
      }
    };

    verifyAdmin();

    return () => {
      active = false;
    };
  }, [token]);

  if (status === "unauthorized") {
    return <Navigate to="/admin" replace />;
  }

  if (status === "checking") {
    return (
      <div className="admin-route-loading">
        Verifying admin access...
      </div>
    );
  }

  if (status === "error") {
    return (
      <div className="admin-route-loading">
        <p>Unable to verify admin access.</p>

        <button onClick={() => window.location.reload()}>
          Try Again
        </button>
      </div>
    );
  }

  return children;
}

/* =========================================
   MAIN APP CONTENT
========================================= */

function AppContent() {
  const location = useLocation();
  const navigate = useNavigate();

  const { setAuthModal } = useAuth();

  const returnTo = location.state?.from || "/";

  const handleBackToLogin = () => {
    navigate(returnTo, { replace: true });
    setAuthModal("signin");
  };

  const [headerFixed, setHeaderFixed] = useState(false);

  const lastScrollY = useRef(0);

  const isCheckoutPage = location.pathname === "/checkout";

  const isAdminLogin = location.pathname === "/admin";

  const isAdminPage = location.pathname.startsWith("/admin");

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY <= 0) {
        setHeaderFixed(false);
        lastScrollY.current = currentScrollY;
        return;
      }

      if (currentScrollY > lastScrollY.current) {
        setHeaderFixed(false);
      } else if (currentScrollY < lastScrollY.current) {
        setHeaderFixed(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  return (
    <>
      <ScrollToTop />

      <CartToast />

      {!isCheckoutPage && !isAdminPage && (
        <div className="header-space">
          <header
            className={`header-wrapper ${
              headerFixed ? "header-fixed" : ""
            }`}
          >
            <Navbar />
            <Categories />
          </header>
        </div>
      )}

      {isCheckoutPage && <CheckoutHeader />}

      <main>
        <Routes>

          {/* CUSTOMER ROUTES */}

          <Route
            path="/"
            element={
              <>
                <Slider />
                <Marquee />
                <Products />
              </>
            }
          />

          <Route
            path="/forgot-password"
            element={
              <ForgotPassword onBackToLogin={handleBackToLogin} />
            }
          />

          <Route path="/orders" element={<Orders />} />

          <Route path="/OrderTracker" element={<OrderTracker />} />

          <Route
            path="/category/:category"
            element={<CategoryPage />}
          />

          <Route
            path="/order/:orderId"
            element={<OrderDetails />}
          />

          <Route
            path="/product/:id"
            element={<ProductDetails />}
          />

          <Route path="/cart" element={<Cart />} />

          <Route path="/checkout" element={<Checkout />} />

          <Route path="/search" element={<SearchResults />} />

          <Route path="/contact" element={<ContactUs />} />

          <Route path="/about" element={<AboutUs />} />

          <Route path="/shipping" element={<ShippingDelivery />} />

          <Route path="/privacy" element={<PrivacyPolicy />} />

          <Route path="/terms" element={<TermsConditions />} />


          {/* ADMIN ROUTES */}

          <Route
            path="/admin"
            element={<AdminLogin />}
          />

          <Route
            path="/admin/dashboard"
            element={
              <AdminProtectedRoute>
                <AdminDashboard />
              </AdminProtectedRoute>
            }
          />

          <Route
            path="/admin/orders"
            element={
              <AdminProtectedRoute>
                <AdminOrders />
              </AdminProtectedRoute>
            }
          />


          {/* UNKNOWN ADMIN ROUTES */}

          <Route
            path="/admin/*"
            element={<Navigate to="/admin" replace />}
          />

        </Routes>
      </main>

      {/* ADMIN BOTTOM NAVIGATION REMOVED */}

      {!isCheckoutPage && !isAdminPage && <Footer />}

      {isCheckoutPage && <CheckoutFooter />}

    </>
  );
}

/* =========================================
   ROOT APP
========================================= */

function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <AppContent />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
