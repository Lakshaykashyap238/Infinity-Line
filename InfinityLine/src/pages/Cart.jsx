
import { userCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

import {
  Trash2,
  Minus,
  Plus,
  ShoppingBag,
  ArrowRight,
} from "lucide-react";

import Loader from "../components/Loader";

import "./Cart.css";

function Cart() {
  const navigate = useNavigate();
  const { requireAuth } = useAuth();

  const {
    cart,
    cartLoading,
    cartLoadError,
    refreshCart,
    increaseQuantity,
    decreaseQuantity,
    removeFromCart,
    selectedItems,
    toggleItemSelection,
    selectAllItems,
    clearAllSelections,
  } = userCart();

  // =========================
  // ITEM UNIQUE KEY
  // =========================

  const getItemKey = (id, selectedSize, selectedColor) => {
    return `${id}-${selectedSize}-${selectedColor}`;
  };

  // =========================
  // TOTAL CART ITEMS
  // =========================

  const totalItems = cart.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // =========================
  // SELECTED CART ITEMS
  // =========================

  const selectedCartItems = cart.filter((item) => {
    const itemKey = getItemKey(
      item.id,
      item.selectedSize,
      item.selectedColor
    );

    return selectedItems.includes(itemKey);
  });

  // =========================
  // SELECTED TOTAL ITEMS
  // =========================

  const selectedTotalItems = selectedCartItems.reduce(
    (total, item) => total + item.quantity,
    0
  );

  // =========================
  // SELECTED SUBTOTAL
  // =========================

  const subtotal = selectedCartItems.reduce(
    (total, item) => total + item.price * item.quantity,
    0
  );

  // =========================
  // DELIVERY CHARGE
  // =========================

  const deliveryCharge =
    selectedCartItems.length === 0
      ? 0
      : subtotal >= 999
        ? 0
        : 49;

  // =========================
  // FINAL TOTAL
  // =========================

  const total = subtotal + deliveryCharge;

  // =========================
  // ALL ITEMS SELECTED?
  // =========================

  const allItemsSelected =
    cart.length > 0 &&
    cart.every((item) => {
      const itemKey = getItemKey(
        item.id,
        item.selectedSize,
        item.selectedColor
      );

      return selectedItems.includes(itemKey);
    });

  // =========================
  // PRODUCT DETAILS
  // =========================

  const openProductDetails = (id) => {
    navigate(`/product/${id}`);
  };

  // =========================
  // CHECKOUT
  // =========================

  const handleCheckout = () => {
    if (selectedCartItems.length === 0) {
      return;
    }

    requireAuth(() => navigate("/checkout"));
  };

  return (
    <section className="cart-page">

      {/* =========================
                PAGE HEADING
      ========================= */}

      <div className="cart-heading">
        <h1>Shopping Cart</h1>
      </div>

      {/* =========================
                CART LOADING
      ========================= */}

      {cartLoading ? (
        <div className="cart-loading-area">
          <Loader />
        </div>
      ) : cartLoadError ? (

        /* =========================
                  CART LOAD ERROR
        ========================= */

        <div className="empty-cart">
          <h2>Unable to Load Your Cart</h2>

          <p>
            Something went wrong while fetching your cart.
            Please try again.
          </p>

          <button
            className="continue-shopping"
            onClick={refreshCart}
          >
            Try Again
            <ArrowRight size={18} />
          </button>
        </div>

      ) : cart.length === 0 ? (

        /* =========================
                  EMPTY CART
        ========================= */

        <div className="empty-cart">
          <div className="empty-cart-icon">
            <ShoppingBag size={55} />
          </div>

          <h2>Your Cart is Empty</h2>

          <p>
            Looks like you haven't added anything to your cart yet.
          </p>

          <button
            className="continue-shopping"
            onClick={() => navigate("/")}
          >
            Continue Shopping
            <ArrowRight size={18} />
          </button>
        </div>

      ) : (

        /* =========================
                  CART LAYOUT
        ========================= */

        <div className="cart-layout">

          {/* =========================
                LEFT - CART ITEMS
          ========================= */}

          <div className="cart-items-section">

            {/* CART ITEMS HEADER */}

            <div className="cart-items-header">

              <div className="cart-header-title">
                <h2>Your Items</h2>
                <span>{totalItems} items</span>
              </div>

              <div className="cart-header-bottom">

                <button
                  className="select-all-btn"
                  onClick={
                    allItemsSelected
                      ? clearAllSelections
                      : selectAllItems
                  }
                >
                  {allItemsSelected
                    ? "Deselect all items"
                    : "Select all Items"}
                </button>

                <span className="cart-header-price">
                  Price
                </span>

              </div>
            </div>

            {/* CART ITEMS */}

            {cart.map((item) => {
              const itemKey = getItemKey(
                item.id,
                item.selectedSize,
                item.selectedColor
              );

              const isSelected = selectedItems.includes(itemKey);

              return (
                <div
                  className={`cart-item ${
                    isSelected ? "cart-item-selected" : ""
                  }`}
                  key={itemKey}
                >

                  {/* CHECKBOX */}

                  <div className="cart-checkbox">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() =>
                        toggleItemSelection(
                          item.id,
                          item.selectedSize,
                          item.selectedColor
                        )
                      }
                      aria-label={`Select ${item.name}`}
                    />
                  </div>

                  {/* PRODUCT IMAGE */}

                  <div
                    className="cart-image"
                    onClick={() =>
                      navigate(
                        `/product/${item.id}?color=${encodeURIComponent(
                          item.selectedColor
                        )}&size=${encodeURIComponent(
                          item.selectedSize
                        )}`
                      )
                    }
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                    />
                  </div>

                  {/* PRODUCT DETAILS */}

                  <div className="cart-info">

                    <h3 onClick={() => openProductDetails(item.id)}>
                      {item.name}
                    </h3>

                    {/* PRICE */}

                    <div className="cart-price-section">

                      <span className="cart-price">
                        <span className="rupee-symbol">₹</span>
                        {item.price.toFixed(2)}
                      </span>

                      {item.oldPrice &&
                        item.oldPrice > item.price && (
                          <span className="cart-old-price">
                            ₹{item.oldPrice.toFixed(2)}
                          </span>
                        )}

                      {item.discount && (
                        <span className="cart-discount">
                          {item.discount}
                        </span>
                      )}

                    </div>

                    {/* SIZE */}

                    {item.selectedSize && (
                      <p className="cart-variant">
                        <strong>Size:</strong> {item.selectedSize}
                      </p>
                    )}

                    {/* COLOR */}

                    {item.selectedColor && (
                      <p className="cart-variant">
                        <strong>Color:</strong> {item.selectedColor}
                      </p>
                    )}

                    {/* STOCK */}

                    <p className="stock-text">
                      In Stock
                    </p>

                    {/* QUANTITY + REMOVE */}

                    <div className="cart-actions">

                      {/* QUANTITY */}

                      <div className="quantity-box">

                        <button
                          onClick={() =>
                            decreaseQuantity(
                              item.id,
                              item.selectedSize,
                              item.selectedColor
                            )
                          }
                          aria-label="Decrease quantity"
                        >
                          <Minus size={15} />
                        </button>

                        <span>{item.quantity}</span>

                        <button
                          onClick={() =>
                            increaseQuantity(
                              item.id,
                              item.selectedSize,
                              item.selectedColor
                            )
                          }
                          aria-label="Increase quantity"
                        >
                          <Plus size={15} />
                        </button>

                      </div>

                      {/* REMOVE */}

                      <button
                        className="remove-btn"
                        onClick={() =>
                          removeFromCart(
                            item.id,
                            item.selectedSize,
                            item.selectedColor
                          )
                        }
                      >
                        <Trash2 size={16} />
                        Remove
                      </button>

                    </div>

                  </div>

                  {/* ITEM TOTAL */}

                  <div className="item-total">
                    <span className="rupee-symbol">₹</span>
                    {item.price * item.quantity}
                    <span className="rupee-symbol">00</span>
                  </div>

                </div>
              );
            })}

          </div>

          {/* =========================
                RIGHT - ORDER SUMMARY
          ========================= */}

          <aside className="order-summary">

            <h2>Order Summary</h2>

            {/* SELECTED ITEMS */}

            <div className="summary-row">
              <span>
                Selected Items ({selectedTotalItems})
              </span>

              <span>₹{subtotal.toFixed(2)}</span>
            </div>

            {/* DELIVERY */}

            <div className="summary-row">

              <span>Delivery Charges</span>

              <span
                className={
                  deliveryCharge === 0 &&
                  selectedCartItems.length > 0
                    ? "free"
                    : ""
                }
              >
                {selectedCartItems.length === 0
                  ? "—"
                  : deliveryCharge === 0
                    ? "FREE"
                    : `₹${deliveryCharge}`}
              </span>

            </div>

            {/* FREE DELIVERY MESSAGE */}

            {selectedCartItems.length > 0 &&
              deliveryCharge > 0 && (
                <p className="free-delivery-text">
                  Add ₹{999 - subtotal} more for FREE delivery
                </p>
              )}

            <div className="summary-divider"></div>

            {/* TOTAL */}

            <div className="total-row">
              <span>Order Total</span>
              <strong>₹{total.toFixed(2)}</strong>
            </div>

            {/* CHECKOUT */}

            <button
              className="checkout-btn"
              disabled={selectedCartItems.length === 0}
              onClick={handleCheckout}
            >
              {selectedCartItems.length === 0
                ? "Select Items to Checkout"
                : "Proceed to Checkout"}

              <ArrowRight size={18} />
            </button>

            {/* SECURE CHECKOUT */}

            <div className="secure-checkout">
              🔒 Secure checkout
            </div>

          </aside>

        </div>
      )}

    </section>
  );
}

export default Cart;
