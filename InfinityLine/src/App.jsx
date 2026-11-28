
import "./global.css";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  useNavigate,
} from "react-router-dom";

import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Users,
  MoreHorizontal,
} from "lucide-react";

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
import AdminOrders from "./components/admin/AdminOrders";
import ForgotPassword from "./pages/forgotPassword";

import PrivacyPolicy from "./components/PrivacyPolicy";
import TermsConditions from "./components/TermsConditions";

import { useAuth } from "./context/AuthContext";

import "./App.css";

function AdminBottomNav() {
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path) => {
    if (path === "/admin") {
      return location.pathname === "/admin";
    }

    return location.pathname.startsWith(path);
  };

  return (
    <nav className="admin-bottom-nav">
      <button
        className={isActive("/admin") ? "active" : ""}
        onClick={() => navigate("/admin")}
      >
        <LayoutDashboard size={21} />
        <span>Dashboard</span>
      </button>

      <button
        className={isActive("/admin/orders") ? "active" : ""}
        onClick={() => navigate("/admin/orders")}
      >
        <ShoppingBag size={21} />
        <span>Orders</span>
      </button>

      <button
        className={isActive("/admin/products") ? "active" : ""}
        onClick={() => navigate("/admin/products")}
      >
        <Package size={21} />
        <span>Products</span>
      </button>

      <button
        className={isActive("/admin/customers") ? "active" : ""}
        onClick={() => navigate("/admin/customers")}
      >
        <Users size={21} />
        <span>Customers</span>
      </button>

      <button
        className={isActive("/admin/more") ? "active" : ""}
        onClick={() => navigate("/admin/more")}
      >
        <MoreHorizontal size={21} />
        <span>More</span>
      </button>
    </nav>
  );
}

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

          <Route path="/admin" element={<AdminDashboard />} />

          <Route path="/admin/orders" element={<AdminOrders />} />
        </Routes>
      </main>

      {isAdminPage && <AdminBottomNav />}

      {!isCheckoutPage && !isAdminPage && <Footer />}

      {isCheckoutPage && <CheckoutFooter />}
    </>
  );
}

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
