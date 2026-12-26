
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
} from "react";

import { useAuth } from "./AuthContext";
import { getAuthToken } from "../utils/auth";

const CartContext = createContext();
const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const LEGACY_GUEST_CART_KEY = "infinityLineGuestCart";

const cartApi = async (endpoint, options = {}) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login to sync your cart.");
  }

  const response = await fetch(`${API_BASE_URL}/cart${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response from server.");
  }

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Cart synchronization failed.");
  }

  return data;
};

const getItemKey = (id, selectedSize, selectedColor) =>
  `${id}-${selectedSize}-${selectedColor}`;

export const CartProvider = ({ children }) => {
  const { user, requireAuth } = useAuth();

  const userId = user?.id ?? user?._id ?? null;

  const [cart, setCart] = useState([]);
  const [addedItem, setAddedItem] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);

  // CART INITIAL LOADING
  const [cartLoading, setCartLoading] = useState(true);
  const [cartLoadError, setCartLoadError] = useState(null);

  const cartVersionRef = useRef(0);

  // =========================
  // LEGACY CART CLEANUP
  // =========================

  useEffect(() => {
    try {
      localStorage.removeItem(LEGACY_GUEST_CART_KEY);
    } catch {
      /* ignore */
    }
  }, []);

  // =========================
  // LOGIN / LOGOUT CART SYNC
  // =========================

  useEffect(() => {
    let cancelled = false;

    setCart([]);
    setSelectedItems([]);
    setCartLoadError(null);

    if (!userId) {
      setCartLoading(false);
      return;
    }

    setCartLoading(true);

    const startVersion = cartVersionRef.current;

    (async () => {
      try {
        const data = await cartApi("/");

        if (
          cancelled ||
          cartVersionRef.current !== startVersion
        ) {
          return;
        }

        const items = data.items || [];

        setCart(items);

        setSelectedItems(
          items.map((item) =>
            getItemKey(
              item.id,
              item.selectedSize,
              item.selectedColor
            )
          )
        );

        setCartLoadError(null);
      } catch (error) {
        if (!cancelled) {
          console.error("Cart fetch error:", error);
          setCartLoadError(error.message || "Unable to load your cart.");
        }
      } finally {
        if (!cancelled) {
          setCartLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // =========================
  // CENTRALIZED CART MUTATION
  // =========================

  const runCartMutation = async (endpoint, options) => {
    const tokenAtStart = getAuthToken();

    const data = await cartApi(endpoint, options);

    // Ignore response if logged-in account changed
    if (getAuthToken() !== tokenAtStart) {
      return null;
    }

    cartVersionRef.current += 1;

    setCart(data.items || []);
    setCartLoading(false);
    setCartLoadError(null);

    return data;
  };

  // =========================
  // REFRESH CART
  // =========================

  const refreshCart = async () => {
    if (!getAuthToken()) return [];

    setCartLoading(true);
    setCartLoadError(null);

    try {
      const data = await runCartMutation("/");

      return data?.items || [];
    } catch (error) {
      console.error("Refresh cart error:", error);

      setCartLoadError(error.message || "Unable to refresh your cart.");

      return [];
    } finally {
      setCartLoading(false);
    }
  };

  // =========================
  // ADD TO CART
  // =========================

  const addToCart = async (
    product,
    selectedSize,
    selectedColor,
    selectedQuantity
  ) => {
    if (!getAuthToken()) {
      requireAuth(() =>
        addToCart(
          product,
          selectedSize,
          selectedColor,
          selectedQuantity
        )
      );

      return false;
    }

    const quantityToAdd = Math.min(
      5,
      Math.max(1, Number(selectedQuantity) || 1)
    );

    try {
      const data = await runCartMutation("/items", {
        method: "POST",
        body: JSON.stringify({
          productId: product.id,
          selectedSize,
          selectedColor,
          selectedImage: product.image,
          quantity: quantityToAdd,
        }),
      });

      if (!data) return false;

      const itemKey = getItemKey(
        product.id,
        selectedSize,
        selectedColor
      );

      setSelectedItems((prev) =>
        prev.includes(itemKey) ? prev : [...prev, itemKey]
      );

      setAddedItem({
        ...product,
        selectedSize,
        selectedColor,
        quantity: quantityToAdd,
      });

      setTimeout(() => setAddedItem(null), 3000);

      return true;
    } catch (error) {
      console.error("Add cart item error:", error);
      return false;
    }
  };

  // =========================
  // INCREASE QUANTITY
  // =========================

  const increaseQuantity = async (id, selectedSize, selectedColor) => {
    const existingItem = cart.find(
      (item) =>
        item.id === id &&
        item.selectedSize === selectedSize &&
        item.selectedColor === selectedColor
    );

    if (!existingItem || existingItem.quantity >= 5) return;

    try {
      await runCartMutation("/items/quantity", {
        method: "PATCH",
        body: JSON.stringify({
          productId: id,
          selectedSize,
          selectedColor,
          quantity: existingItem.quantity + 1,
        }),
      });
    } catch (error) {
      console.error("Update quantity error:", error);
    }
  };

  // =========================
  // DECREASE QUANTITY
  // =========================

  const decreaseQuantity = async (id, selectedSize, selectedColor) => {
    const existingItem = cart.find(
      (item) =>
        item.id === id &&
        item.selectedSize === selectedSize &&
        item.selectedColor === selectedColor
    );

    if (!existingItem) return;

    const newQuantity = Math.max(0, existingItem.quantity - 1);

    try {
      await runCartMutation("/items/quantity", {
        method: "PATCH",
        body: JSON.stringify({
          productId: id,
          selectedSize,
          selectedColor,
          quantity: newQuantity,
        }),
      });

      if (newQuantity === 0) {
        const itemKey = getItemKey(id, selectedSize, selectedColor);

        setSelectedItems((prev) =>
          prev.filter((key) => key !== itemKey)
        );
      }
    } catch (error) {
      console.error("Decrease quantity error:", error);
    }
  };

  // =========================
  // REMOVE ITEM
  // =========================

  const removeFromCart = async (id, selectedSize, selectedColor) => {
    try {
      await runCartMutation("/items", {
        method: "DELETE",
        body: JSON.stringify({
          productId: id,
          selectedSize,
          selectedColor,
        }),
      });

      const itemKey = getItemKey(id, selectedSize, selectedColor);

      setSelectedItems((prev) =>
        prev.filter((key) => key !== itemKey)
      );
    } catch (error) {
      console.error("Remove cart item error:", error);
    }
  };

  // =========================
  // SELECTION
  // =========================

  const toggleItemSelection = (id, selectedSize, selectedColor) => {
    const itemKey = getItemKey(id, selectedSize, selectedColor);

    setSelectedItems((prev) =>
      prev.includes(itemKey)
        ? prev.filter((key) => key !== itemKey)
        : [...prev, itemKey]
    );
  };

  const selectAllItems = () => {
    setSelectedItems(
      cart.map((item) =>
        getItemKey(item.id, item.selectedSize, item.selectedColor)
      )
    );
  };

  const clearAllSelections = () => setSelectedItems([]);

  // =========================
  // REMOVE ORDERED ITEMS
  // =========================

  const removeOrderedItems = async (orderedItems) => {
    const orderedKeys = orderedItems.map((item) =>
      getItemKey(item.id, item.selectedSize, item.selectedColor)
    );

    try {
      const data = await runCartMutation("/items/remove-many", {
        method: "POST",
        body: JSON.stringify({
          items: orderedItems.map((item) => ({
            productId: item.id,
            selectedSize: item.selectedSize,
            selectedColor: item.selectedColor,
          })),
        }),
      });

      if (!data || !Array.isArray(data.items)) {
        return false;
      }

      setSelectedItems((prev) =>
        prev.filter((key) => !orderedKeys.includes(key))
      );

      return true;
    } catch (error) {
      console.error("Remove ordered items error:", error);
      return false;
    }
  };

  // =========================
  // CLEAR CART
  // =========================

  const clearCart = async () => {
    try {
      await runCartMutation("/", {
        method: "DELETE",
      });

      setSelectedItems([]);

      return true;
    } catch (error) {
      console.error("Clear cart error:", error);
      return false;
    }
  };

  // =========================
  // CONTEXT VALUE
  // =========================

  return (
    <CartContext.Provider
      value={{
        cart,
        cartLoading,
        cartLoadError,
        addToCart,
        increaseQuantity,
        decreaseQuantity,
        removeFromCart,
        addedItem,
        setAddedItem,
        selectedItems,
        toggleItemSelection,
        selectAllItems,
        clearAllSelections,
        removeOrderedItems,
        clearCart,
        refreshCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const userCart = () => useContext(CartContext);
