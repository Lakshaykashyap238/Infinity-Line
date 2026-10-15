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
import UserAuth from "./components/userAuth";

import Navbar from "./components/Navbar";
import Orders from "./components/orders";
import OrderDetails from "./components/OrderDetails";
import Categories from "./components/Categories";
import Footer from "./components/Footer";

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
import AdminDashboard from "./components/admin/adminDashboard";

import "./App.css";
import AdminOrders from "./components/admin/AdminOrders";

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

  const [headerFixed, setHeaderFixed] = useState(false);

  const lastScrollY = useRef(0);

  const isCheckoutPage = location.pathname === "/checkout";

  const isAdminPage = location.pathname.startsWith("/admin");

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      // Page ke top par normal header
      if (currentScrollY <= 0) {
        setHeaderFixed(false);
        lastScrollY.current = currentScrollY;
        return;
      }

      // DOWN → header normal document ke saath scroll kare
      if (currentScrollY > lastScrollY.current) {
        setHeaderFixed(false);
      }

      // UP → header immediately top par fixed ho
      else if (currentScrollY < lastScrollY.current) {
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
            className={`header-wrapper ${headerFixed ? "header-fixed" : ""}`}
          >
            <Navbar />
            <Categories />
          </header>
        </div>
      )}

      {/* Checkout Header */}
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

          <Route path="/orders" element={<Orders />} />

          <Route path="/category/:category" element={<CategoryPage />} />

          <Route path="/order/:orderId" element={<OrderDetails />} />

          <Route path="/product/:id" element={<ProductDetails />} />

          <Route path="/cart" element={<Cart />} />

          <Route path="/checkout" element={<Checkout />} />

          <Route path="/search" element={<SearchResults />} />

          <Route path="/admin" element={<AdminDashboard />} />

          <Route path="/admin/orders" element={<AdminOrders />} />
        </Routes>
      </main>

      {isAdminPage && <AdminBottomNav />}

      {/* Normal Website Footer */}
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
          <UserAuth />
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;