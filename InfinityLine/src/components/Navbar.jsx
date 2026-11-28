import "./Navbar.css";
import {
  UserRound,
  ShoppingCart,
  Search,
  Menu,
  X,
  User,
  Package,
  Headphones,
  Settings,
  LogOut,
} from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { products } from "../data/products";
import { categories } from "../data/categories";
import { getSearchSuggestions } from "../utils/searchProduct";
import UserAuth from "./userAuth";
import { userCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

// Links shown in "Shop by Categories" (desktop + tablet only).
// The routes are taken from the same `categories` list the mobile menu uses,
// so Men's / Women's open exactly the same pages as on mobile.
const findCategoryRoute = (prefix, fallback) => {
  const match = categories.find((item) =>
    String(item.name).toLowerCase().startsWith(prefix)
  );

  return match ? match.route : fallback;
};

const clothingCategories = [
  { name: "Men's Clothing", route: findCategoryRoute("men", "/men") },
  { name: "Women's Clothing", route: findCategoryRoute("women", "/women") },
];

const normalizeSearchText = (value) => {
  return String(value ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
};

const getSuggestionParts = (suggestion, query) => {
  const suggestionWords = suggestion.split(/(\s+|-)/);
  const queryWords = normalizeSearchText(query).split(" ").filter(Boolean);

  let queryIndex = 0;

  return suggestionWords.map((part, index) => {
    if (!part || /[\s-]/.test(part)) {
      return { text: part, matched: false, key: index };
    }

    const typedWord = queryWords[queryIndex] || "";
    const lowerPart = part.toLowerCase();
    const lowerTyped = typedWord.toLowerCase();

    let matchedLength = 0;

    if (typedWord && lowerPart.startsWith(lowerTyped)) {
      matchedLength = typedWord.length;
    }

    queryIndex++;

    return {
      text: part,
      matchedText: part.slice(0, matchedLength),
      remainingText: part.slice(matchedLength),
      matched: matchedLength > 0,
      key: index,
    };
  });
};

function Navbar() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchSuggestions, setSearchSuggestions] = useState([]);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);

  // Menu state
  const [showMenu, setShowMenu] = useState(false);

  const searchRef = useRef(null);

  const { cart } = userCart();

  // Logged-in user + sign-in popup control (from AuthContext)
  const { user, logout, setAuthModal } = useAuth();

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  // Close search suggestions when clicking outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchSuggestions(false);
        setSelectedSuggestionIndex(-1);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  // Prevent background scrolling when menu is open
  useEffect(() => {
    if (showMenu) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
    };
  }, [showMenu]);

  // Search suggestion click
  const handleSuggestionClick = (suggestion) => {
    setSearchQuery(suggestion);
    setShowSearchSuggestions(false);
    setSelectedSuggestionIndex(-1);

    navigate(`/search?q=${encodeURIComponent(suggestion)}`);
  };

  // Search
  const handleSearch = () => {
    if (!searchQuery.trim()) return;

    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);

    setShowSearchSuggestions(false);
    setSelectedSuggestionIndex(-1);
  };

  // Search keyboard navigation
  const handleSearchKeyDown = (e) => {
    if (e.key === "Escape") {
      setShowSearchSuggestions(false);
      setSelectedSuggestionIndex(-1);
      return;
    }

    if (!showSearchSuggestions || !searchSuggestions.length) {
      if (e.key === "Enter") {
        handleSearch();
      }

      return;
    }

    if (e.key === "ArrowDown") {
      e.preventDefault();

      setSelectedSuggestionIndex((prev) =>
        prev < searchSuggestions.length - 1 ? prev + 1 : 0
      );

      return;
    }

    if (e.key === "ArrowUp") {
      e.preventDefault();

      setSelectedSuggestionIndex((prev) =>
        prev > 0 ? prev - 1 : searchSuggestions.length - 1
      );

      return;
    }

    if (e.key === "Enter") {
      e.preventDefault();

      const selectedSuggestion = searchSuggestions[selectedSuggestionIndex];

      const searchValue = selectedSuggestion || searchQuery.trim();

      setSearchQuery(searchValue);
      setShowSearchSuggestions(false);
      setSelectedSuggestionIndex(-1);

      navigate(`/search?q=${encodeURIComponent(searchValue)}`);
    }
  };

  // Close the menu, then go to the page
  const handleMenuNavigation = (path) => {
    setShowMenu(false);
    navigate(path);
  };

  // Your Account / Your Orders: ask the user to sign in first
  const handleProtectedNavigation = (path) => {
    setShowMenu(false);

    if (!user) {
      setAuthModal("signin");
      return;
    }

    navigate(path);
  };

  const handleUserIconClick = () => {

      setAuthModal("signin");
   
  };

  // Sign out: remove the user, close the menu, open a fresh sign-in popup
  const handleSignOut = () => {
    logout();
    setShowMenu(false);
    setAuthModal("signin");
    navigate("/");
  };

  return (
    <>
      <nav className="navbar">
        {/* LOGO */}
        <Link to="/" className="logo" aria-label="Go to home page">
          <h2>Infinity Line</h2>
        </Link>

        {/* SEARCH */}
        <div className="nav-search" ref={searchRef}>
          <input
            type="text"
            placeholder="Search"
            value={searchQuery}
            onChange={(e) => {
              const value = e.target.value;

              setSearchQuery(value);
              setSelectedSuggestionIndex(-1);

              if (value.trim()) {
                const suggestions = getSearchSuggestions(products, value, 8);

                setSearchSuggestions(suggestions);
                setShowSearchSuggestions(true);
              } else {
                setSearchSuggestions([]);
                setShowSearchSuggestions(false);
              }
            }}
            onFocus={() => {
              if (searchQuery.trim()) {
                setShowSearchSuggestions(true);
              }
            }}
            onKeyDown={handleSearchKeyDown}
          />

          <button type="button" aria-label="Search" onClick={handleSearch}>
            <Search size={20} />
          </button>

          {/* SEARCH SUGGESTIONS */}
          {showSearchSuggestions && searchQuery.trim() && (
            <div className="search-suggestions">
              {searchSuggestions.length > 0 ? (
                searchSuggestions.map((suggestion, index) => {
                  const parts = getSuggestionParts(suggestion, searchQuery);

                  return (
                    <div
                      key={`${suggestion}-${index}`}
                      className={`search-suggestion-item ${
                        selectedSuggestionIndex === index ? "selected" : ""
                      }`}
                      onMouseDown={() => handleSuggestionClick(suggestion)}
                    >
                      <Search size={17} className="suggestion-search-icon" />

                      <span className="suggestion-text">
                        {parts.map((part) => (
                          <span key={part.key}>
                            {part.matchedText && (
                              <span className="suggestion-matched">
                                {part.matchedText}
                              </span>
                            )}

                            {part.remainingText && (
                              <span className="suggestion-remaining">
                                {part.remainingText}
                              </span>
                            )}

                            {part.text &&
                              !part.matchedText &&
                              !part.remainingText &&
                              part.text}
                          </span>
                        ))}
                      </span>
                    </div>
                  );
                })
              ) : (
                <div className="search-no-result">
                  <Search size={17} className="suggestion-search-icon" />

                  <span>No item found</span>
                </div>
              )}
            </div>
          )}
        </div>

        {/* NAV ACTIONS */}
        <div className="nav-actions">
          {/* ACCOUNT (hidden on mobile via CSS) */}
          <div
            className="signin"
            aria-label="sign in"
            onClick={handleUserIconClick}
          >
            <UserRound size={24} />
          </div>

          {/* CART */}
          <Link to="/cart" className="cart">
            <ShoppingCart size={24} />

            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </Link>

          {/* MENU */}
          <button
            type="button"
            className="menu-button"
            aria-label="Open menu"
            onClick={() => setShowMenu(true)}
          >
            <Menu size={25} />
          </button>
        </div>
      </nav>

      {/* =====================================================
          SIDE MENU
      ====================================================== */}

      {showMenu && (
        <div className="menu-overlay" onClick={() => setShowMenu(false)}>
          <aside className="side-menu" onClick={(e) => e.stopPropagation()}>
            {/* MENU HEADER */}
            <div className="side-menu-header">
              <div className="menu-user-heading">
                <UserRound size={24} />

                <span>
                  Hello, {user?.name ? user.name.split(" ")[0] : "Guest"}
                </span>
              </div>

              <button
                type="button"
                className="menu-close"
                aria-label="Close menu"
                onClick={() => setShowMenu(false)}
              >
                <X size={24} />
              </button>
            </div>

            {/* SHOP BY CATEGORIES (desktop + tablet only, via CSS) */}
            <div className="menu-section desktop-menu-categories">
              <h3>Shop by Categories</h3>

              {clothingCategories.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  className="menu-item"
                  onClick={() => handleMenuNavigation(item.route)}
                >
                  <span>{item.name}</span>
                </button>
              ))}
            </div>

            {/* SHOP BY CATEGORY (mobile only, via CSS) */}
            <div className="mobile-menu-categories">
              <h3>Shop by Category</h3>

              {categories.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  className="menu-item"
                  onClick={() => handleMenuNavigation(item.route)}
                >
                  <span>{item.name}</span>
                </button>
              ))}
            </div>

            {/* ACCOUNT */}
            <div className="menu-section">
              <h3>Account</h3>

              {/* SIGN IN (only when logged out; mobile only, shown via CSS) */}
              {!user && (
                <button
                  type="button"
                  className="menu-item menu-login-item"
                  onClick={() => {
                    setShowMenu(false);
                    setAuthModal("signin");
                  }}
                >
                  <UserRound size={20} />

                  <span>Sign In</span>
                </button>
              )}

              {/* YOUR ORDERS */}
              <button
                type="button"
                className="menu-item"
                onClick={() => handleProtectedNavigation("/orders")}
              >
                <Package size={20} />

                <span>Your Orders</span>
              </button>
            </div>

            {/* SIGN OUT (only when logged in) */}
            {user && (
              <div className="menu-section menu-signout-section">
                <button
                  type="button"
                  className="menu-item menu-signout"
                  onClick={handleSignOut}
                >
                  <LogOut size={20} />

                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </aside>
        </div>
      )}

      {/* SIGN IN / SIGN UP POPUP (controlled by AuthContext) */}
      <UserAuth />
    </>
  );
}

export default Navbar;