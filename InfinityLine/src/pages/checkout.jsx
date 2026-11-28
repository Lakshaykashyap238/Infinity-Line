
import { useEffect, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  MapPin,
  CreditCard,
  ShieldCheck,
  ChevronRight,
  Check,
  User,
  Phone,
  Home,
  Map,
} from "lucide-react";

import { userCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";

import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
} from "../services/addressesApi";

import { createOrder } from "../services/ordersApi";

import "./checkouts.css";

const emptyAddress = {
  fullName: "",
  mobile: "",
  house: "",
  area: "",
  city: "",
  state: "",
  pincode: "",
};

function Checkout() {
  const [paymentMethod, setPaymentMethod] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [showOrderPopup, setShowOrderPopup] = useState(false);
  const [isPlacingOrder, setIsPlacingOrder] = useState(false);

  // Keep ordered items visible after cart removal
  const [orderedItems, setOrderedItems] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  // Logged-in user
  const { user, setAuthModal } = useAuth();

  // Buy Now data
  const buyNowData = location.state;

  // =========================
  // ADDRESS STATE
  // =========================

  const [address, setAddress] = useState(emptyAddress);
  const [savedAddress, setSavedAddress] = useState(null);

  const [addresses, setAddresses] = useState([]);
  const [addressFormOpen, setAddressFormOpen] = useState(true);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [addressLabel, setAddressLabel] = useState("Home");
  const [isDefaultAddress, setIsDefaultAddress] = useState(false);
  const [addressLoading, setAddressLoading] = useState(false);

  const { cart, selectedItems, removeOrderedItems } = userCart();

  // =========================
  // LOAD SAVED ADDRESSES
  // =========================

  useEffect(() => {
    let isActive = true;

    const loadAddresses = async () => {
      if (!user) {
        setAddresses([]);
        setSavedAddress(null);

        setAddress({
          ...emptyAddress,
          fullName: "",
          mobile: "",
        });

        setAddressFormOpen(true);
        setCurrentStep(1);
        return;
      }

      try {
        setAddressLoading(true);

        const data = await getAddresses();

        if (!isActive) return;

        const userAddresses = data.addresses || [];

        setAddresses(userAddresses);

        if (userAddresses.length > 0) {
          const defaultAddress =
            userAddresses.find((item) => item.isDefault) ||
            userAddresses[0];

          setSavedAddress(defaultAddress);
          setAddress(defaultAddress);
          setAddressFormOpen(false);
          setCurrentStep(2);
        } else {
          setSavedAddress(null);

          setAddress({
            ...emptyAddress,
            fullName: user.name || "",
            mobile: user.mobile || "",
          });

          setAddressFormOpen(true);
          setCurrentStep(1);
        }
      } catch (error) {
        if (isActive) {
          console.error("Address loading error:", error);
          alert(error.message);
        }
      } finally {
        if (isActive) {
          setAddressLoading(false);
        }
      }
    };

    loadAddresses();

    return () => {
      isActive = false;
    };
  }, [user?.id]);

  // =========================
  // CHECKOUT ITEMS
  // =========================

  // Buy Now item
  const buyNowItem =
    buyNowData && buyNowData.product
      ? {
          ...buyNowData.product,
          selectedSize: buyNowData.size,
          selectedColor: buyNowData.color,
          quantity: buyNowData.quantity,
        }
      : null;

  // Buy Now takes priority
  const liveCheckoutItems = buyNowItem
    ? [buyNowItem]
    : cart.filter((item) => {
        const itemKey = `${item.id}-${item.selectedSize}-${item.selectedColor}`;

        return selectedItems.includes(itemKey);
      });

  // Preserve ordered items after order placement
  const checkoutItems = orderedItems ?? liveCheckoutItems;

  // =========================
  // CHECKOUT STEPS
  // =========================

  const checkoutSteps = [
    {
      id: 1,
      label: "Delivery Address",
      icon: MapPin,
    },
    {
      id: 2,
      label: "Payment Method",
      icon: CreditCard,
    },
    {
      id: 3,
      label: "Order Review",
      icon: ShieldCheck,
    },
    {
      id: 4,
      label: "Order Placed",
      icon: Check,
    },
  ];

  // =========================
  // ORDER TOTALS
  // =========================

  const itemsTotal = checkoutItems.reduce(
    (total, item) =>
      total + Number(item.price) * Number(item.quantity),
    0
  );

  const deliveryCharge = itemsTotal >= 999 ? 0 : 49;

  const orderTotal = itemsTotal + deliveryCharge;

  // =========================
  // ADDRESS INPUT
  // =========================

  const handleAddressChange = (e) => {
    const { name, value } = e.target;

    setAddress((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // =========================
  // ADDRESS VALIDATION
  // =========================

  const isAddressComplete =
    address.fullName.trim() &&
    address.mobile.trim() &&
    address.house.trim() &&
    address.area.trim() &&
    address.city.trim() &&
    address.state.trim() &&
    address.pincode.trim();

  // =========================
  // SAVE OR UPDATE ADDRESS
  // =========================

  const handleAddressContinue = async () => {
    if (!isAddressComplete) {
      alert("Please fill all address details.");
      return;
    }

    const addressData = {
      ...address,
      label: addressLabel,
      isDefault: isDefaultAddress,
    };

    try {
      setAddressLoading(true);

      let data;

      if (editingAddressId) {
        data = await updateAddress(editingAddressId, addressData);

        setAddresses((previous) =>
          previous.map((item) =>
            item._id === editingAddressId ? data.address : item
          )
        );
      } else {
        data = await addAddress(addressData);

        setAddresses((previous) => [...previous, data.address]);
      }

      setSavedAddress(data.address);
      setAddress(data.address);

      setEditingAddressId(null);
      setAddressFormOpen(false);
      setCurrentStep(2);

      if (data.address.isDefault) {
        setAddresses((previous) =>
          previous.map((item) => ({
            ...item,
            isDefault: item._id === data.address._id,
          }))
        );
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setAddressLoading(false);
    }
  };

  // =========================
  // SELECT EXISTING ADDRESS
  // =========================

  const handleSelectAddress = (selectedAddress) => {
    setSavedAddress(selectedAddress);
    setAddress(selectedAddress);
    setAddressFormOpen(false);
    setEditingAddressId(null);
    setCurrentStep(2);
  };

  // =========================
  // EDIT ADDRESS
  // =========================

  const handleEditAddress = (selectedAddress) => {
    setAddress(selectedAddress);
    setAddressLabel(selectedAddress.label || "Home");
    setIsDefaultAddress(selectedAddress.isDefault || false);

    setEditingAddressId(selectedAddress._id);
    setSavedAddress(null);
    setAddressFormOpen(true);
    setCurrentStep(1);
  };

  // =========================
  // DELETE ADDRESS
  // =========================

  const handleDeleteAddress = async (addressId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this address?"
    );

    if (!confirmed) return;

    try {
      setAddressLoading(true);

      await deleteAddress(addressId);

      const remainingAddresses = addresses.filter(
        (item) => item._id !== addressId
      );

      setAddresses(remainingAddresses);

      if (savedAddress?._id === addressId) {
        const nextAddress =
          remainingAddresses.find((item) => item.isDefault) ||
          remainingAddresses[0] ||
          null;

        setSavedAddress(nextAddress);

        setAddress(
          nextAddress || {
            ...emptyAddress,
            fullName: user?.name || "",
            mobile: user?.mobile || "",
          }
        );

        setAddressFormOpen(!nextAddress);
        setCurrentStep(nextAddress ? 2 : 1);
      }
    } catch (error) {
      alert(error.message);
    } finally {
      setAddressLoading(false);
    }
  };

  // =========================
  // CHANGE ADDRESS
  // =========================

  const handleChangeAddress = () => {
    setSavedAddress(null);
    setAddressFormOpen(false);
    setCurrentStep(1);
  };

  // =========================
  // ADD NEW ADDRESS
  // =========================

  const handleAddNewAddress = () => {
    setAddress({
      ...emptyAddress,
      fullName: user?.name || "",
      mobile: user?.mobile || "",
    });

    setAddressLabel("Home");
    setIsDefaultAddress(false);
    setEditingAddressId(null);
    setSavedAddress(null);
    setAddressFormOpen(true);
    setCurrentStep(1);
  };

  // =========================
  // PAYMENT SELECT
  // =========================

  const handlePaymentChange = (method) => {
    setPaymentMethod(method);
    setCurrentStep(3);
  };

  // =========================
  // COMPLETE ORDER AFTER DB SAVE
  // =========================

  const completeOrder = async () => {
    // Keep ordered items visible
    setOrderedItems(checkoutItems);

    let cartUpdated = true;

    // Remove ordered cart items
    // Buy Now items are not part of the cart
    if (!buyNowItem) {
      try {
        cartUpdated = await removeOrderedItems(checkoutItems);
      } catch (error) {
        console.error("Cart synchronization error:", error);
        cartUpdated = false;
      }
    }

    // Show success only after the database confirms order creation
    setOrderPlaced(true);
    setCurrentStep(4);
    setShowOrderPopup(true);

    if (!cartUpdated) {
      alert(
        "Your order has been placed, but cart synchronization failed. Please refresh your cart."
      );
    }
  };

  // =========================
  // PLACE / PAY ORDER
  // =========================

  const handlePlaceOrder = async () => {
    // Prevent duplicate submissions
    if (isPlacingOrder || orderPlaced) return;

    // Authentication
    if (!user) {
      setAuthModal("signin");
      return;
    }

    if (!savedAddress) {
      alert("Please complete your delivery address first.");
      return;
    }

    if (!paymentMethod) {
      alert("Please select a payment method.");
      return;
    }

    if (checkoutItems.length === 0) {
      alert("No items selected for checkout.");
      return;
    }

    try {
      setIsPlacingOrder(true);

      // =========================
      // PREPARE ORDER DATA
      // =========================

      const orderData = {
        items: checkoutItems.map((item) => ({
          productId: item.id,
          image: item.image,
          quantity: Number(item.quantity),
          selectedSize: item.selectedSize,
          selectedColor: item.selectedColor,
        })),

        address: {
          fullName: savedAddress.fullName,
          mobile: savedAddress.mobile,
          house: savedAddress.house,
          area: savedAddress.area,
          city: savedAddress.city,
          state: savedAddress.state,
          pincode: savedAddress.pincode,
          label: savedAddress.label || "Home",
        },

        paymentMethod,
      };

      // =========================
      // SAVE ORDER IN MONGODB
      // =========================

      const response = await createOrder(orderData);

      if (!response || !response.success) {
        throw new Error(
          response?.message || "Unable to place your order."
        );
      }

      // =========================
      // ORDER SUCCESS
      // =========================

      if (paymentMethod === "cod") {
        await completeOrder();
        return;
      }

      if (paymentMethod === "online") {
        // Temporary payment simulation.
        // Real payment gateway will be integrated later.
        const paymentSuccessful = true;

        if (paymentSuccessful) {
          await completeOrder();
        }
      }
    } catch (error) {
      console.error("Order placement error:", error);

      alert(
        error.message ||
          "Unable to place your order. Please try again."
      );
    } finally {
      setIsPlacingOrder(false);
    }
  };

  // =========================
  // JSX
  // =========================

  return (
    <div className="checkout-page">
      {/* CHECKOUT PROGRESS */}

      <div className="checkout-progress">
        {checkoutSteps.map((step, index) => {
          const StepIcon = step.icon;

          const isCompleted = currentStep > step.id;
          const isActive = currentStep === step.id;

          return (
            <div
              className={`progress-step ${
                isActive ? "progress-active" : ""
              } ${isCompleted ? "progress-completed" : ""}`}
              key={step.id}
            >
              <div className="progress-step-content">
                <div className="progress-icon">
                  {isCompleted ? (
                    <Check size={18} strokeWidth={2.5} />
                  ) : (
                    <StepIcon size={18} />
                  )}
                </div>

                <span>{step.label}</span>
              </div>

              {index < checkoutSteps.length - 1 && (
                <div
                  className={`progress-line ${
                    currentStep > step.id
                      ? "progress-line-active"
                      : ""
                  }`}
                ></div>
              )}
            </div>
          );
        })}
      </div>

      {/* MAIN CHECKOUT */}

      <div className="checkout-container">
        {/* LEFT SECTION */}

        <div className="checkout-left">
          {/* DELIVERY ADDRESS */}

          <section className="checkout-section">
            <div className="section-heading">
              <div className="heading-number">
                {currentStep > 1 ? <Check size={18} /> : "1"}
              </div>

              <div>
                <h2>Delivery Address</h2>
                <p>Where should we deliver your order?</p>
              </div>
            </div>

            {addressLoading && (
              <p className="empty-checkout">
                Loading addresses...
              </p>
            )}

            {/* SAVED ADDRESSES */}

            {addresses.length > 0 && (
              <div className="saved-address-list">
                {addresses.map((item) => (
                  <div
                    className={`address-card ${
                      savedAddress?._id === item._id
                        ? "selected-address"
                        : ""
                    }`}
                    key={item._id}
                  >
                    <div className="address-top">
                      <div className="address-icon">
                        <MapPin size={20} />
                      </div>

                      <div className="address-details">
                        <strong>
                          {item.fullName} <span>{item.label}</span>
                        </strong>

                        {item.isDefault && (
                          <small>Default Address</small>
                        )}

                        <p>
                          {item.house}, {item.area}
                        </p>

                        <p>
                          {item.city}, {item.state} - {item.pincode}
                        </p>

                        <p>Mobile: +91 {item.mobile}</p>
                      </div>
                    </div>

                    <div className="address-actions">
                      <button
                        type="button"
                        className="change-btn"
                        onClick={() => handleSelectAddress(item)}
                        disabled={addressLoading}
                      >
                        {savedAddress?._id === item._id
                          ? "Selected"
                          : "Deliver to this address"}
                      </button>

                      <button
                        type="button"
                        className="change-btn"
                        onClick={() => handleEditAddress(item)}
                        disabled={addressLoading}
                      >
                        Edit
                      </button>

                      <button
                        type="button"
                        className="change-btn"
                        onClick={() => handleDeleteAddress(item._id)}
                        disabled={addressLoading}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* ADD NEW ADDRESS */}

            {!addressFormOpen && (
              <button
                className="add-address-btn"
                type="button"
                onClick={handleAddNewAddress}
              >
                + Add a new address
              </button>
            )}

            {/* ADDRESS FORM */}

            {addressFormOpen && (
              <div className="address-form">
                <h3>
                  {editingAddressId
                    ? "Edit Address"
                    : "Add New Address"}
                </h3>

                <div className="address-input-group">
                  <label>
                    <User size={15} /> Full Name
                  </label>

                  <input
                    type="text"
                    name="fullName"
                    value={address.fullName}
                    onChange={handleAddressChange}
                    placeholder="Enter your full name"
                  />
                </div>

                <div className="address-input-group">
                  <label>
                    <Phone size={15} /> Mobile Number
                  </label>

                  <input
                    type="tel"
                    name="mobile"
                    value={address.mobile}
                    onChange={handleAddressChange}
                    placeholder="Enter mobile number"
                    maxLength={10}
                  />
                </div>

                <div className="address-input-group address-full">
                  <label>
                    <Home size={15} /> House / Flat / Building
                  </label>

                  <input
                    type="text"
                    name="house"
                    value={address.house}
                    onChange={handleAddressChange}
                    placeholder="House / Flat / Building"
                  />
                </div>

                <div className="address-input-group address-full">
                  <label>
                    <MapPin size={15} /> Area / Street
                  </label>

                  <input
                    type="text"
                    name="area"
                    value={address.area}
                    onChange={handleAddressChange}
                    placeholder="Area / Street / Locality"
                  />
                </div>

                <div className="address-input-group">
                  <label>
                    <Map size={15} /> City
                  </label>

                  <input
                    type="text"
                    name="city"
                    value={address.city}
                    onChange={handleAddressChange}
                    placeholder="City"
                  />
                </div>

                <div className="address-input-group">
                  <label>
                    <Map size={15} /> State
                  </label>

                  <input
                    type="text"
                    name="state"
                    value={address.state}
                    onChange={handleAddressChange}
                    placeholder="State"
                  />
                </div>

                <div className="address-input-group">
                  <label>
                    <MapPin size={15} /> Pincode
                  </label>

                  <input
                    type="text"
                    name="pincode"
                    value={address.pincode}
                    onChange={handleAddressChange}
                    placeholder="6-digit pincode"
                    maxLength={6}
                  />
                </div>

                <div className="address-input-group">
                  <label>Address Type</label>

                  <select
                    value={addressLabel}
                    onChange={(e) =>
                      setAddressLabel(e.target.value)
                    }
                  >
                    <option value="Home">Home</option>
                    <option value="Office">Office</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <div className="address-save-option">
                  <input
                    type="checkbox"
                    id="default-address"
                    checked={isDefaultAddress}
                    onChange={(e) =>
                      setIsDefaultAddress(e.target.checked)
                    }
                  />

                  <label htmlFor="default-address">
                    Set as default address
                  </label>
                </div>

                <button
                  className="continue-step-btn"
                  type="button"
                  onClick={handleAddressContinue}
                  disabled={addressLoading}
                >
                  {addressLoading
                    ? "Saving..."
                    : editingAddressId
                    ? "Update Address"
                    : "Save & Continue to Payment"}

                  <ChevronRight size={18} />
                </button>

                {addresses.length > 0 && (
                  <button
                    className="change-btn"
                    type="button"
                    onClick={() => {
                      setAddressFormOpen(false);
                      setEditingAddressId(null);
                      setAddress(savedAddress || emptyAddress);
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            )}
          </section>

          {/* PAYMENT METHOD */}

          <section
            className={`checkout-section ${
              currentStep < 2
                ? "checkout-section-locked"
                : ""
            }`}
          >
            <div className="section-heading">
              <div className="heading-number">
                {currentStep > 2 ? <Check size={18} /> : "2"}
              </div>

              <div>
                <h2>Payment Method</h2>
                <p>Choose how you'd like to pay</p>
              </div>
            </div>

            <div className="payment-options">
              {/* COD */}

              <label
                className={`payment-option ${
                  paymentMethod === "cod"
                    ? "payment-selected"
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => handlePaymentChange("cod")}
                  disabled={currentStep < 2}
                />

                <div className="payment-content">
                  <strong>Cash on Delivery</strong>
                  <span>Pay when your order arrives</span>
                </div>
              </label>

              {/* ONLINE */}

              <label
                className={`payment-option ${
                  paymentMethod === "online"
                    ? "payment-selected"
                    : ""
                }`}
              >
                <input
                  type="radio"
                  name="payment"
                  value="online"
                  checked={paymentMethod === "online"}
                  onChange={() => handlePaymentChange("online")}
                  disabled={currentStep < 2}
                />

                <div className="payment-content">
                  <strong>Online Payment</strong>

                  <span>
                    UPI, Credit Card, Debit Card & Net Banking
                  </span>
                </div>

                <CreditCard size={22} />
              </label>
            </div>
          </section>

          {/* YOUR ITEMS */}

          <section
            className={`checkout-section ${
              currentStep < 3
                ? "checkout-section-locked"
                : ""
            }`}
          >
            <div className="section-heading">
              <div className="heading-number">
                {currentStep > 3 ? <Check size={18} /> : "3"}
              </div>

              <div>
                <h2>Your Items</h2>
                <p>Review the products in your order</p>
              </div>
            </div>

            <div className="checkout-products">
              {checkoutItems.length > 0 ? (
                checkoutItems.map((item) => (
                  <div
                    className="checkout-product"
                    key={`${item.id}-${item.selectedSize}-${item.selectedColor}`}
                  >
                    <div className="checkout-product-image">
                      <img src={item.image} alt={item.name} />
                    </div>

                    <div className="checkout-product-info">
                      <h3>{item.name}</h3>

                      <p className="product-meta">
                        Size: {item.selectedSize}
                        <span>|</span>
                        Color: {item.selectedColor}
                      </p>

                      <p className="product-quantity">
                        Quantity: {item.quantity}
                      </p>

                      <div className="checkout-product-price">
                        ₹
                        {Number(item.price).toLocaleString("en-IN")}
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="empty-checkout">
                  No items selected for checkout.
                </p>
              )}
            </div>
          </section>
        </div>

        {/* RIGHT SECTION */}

        <aside className="checkout-right">
          {/* ORDER SUMMARY */}

          <div className="order-summary">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Items</span>

              <span>
                ₹{itemsTotal.toLocaleString("en-IN")}
              </span>
            </div>

            <div className="summary-row">
              <span>Delivery</span>

              <span className={deliveryCharge === 0 ? "free" : ""}>
                {deliveryCharge === 0
                  ? "FREE"
                  : `₹${deliveryCharge}`}
              </span>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-total">
              <span>Order Total</span>

              <strong>
                ₹{orderTotal.toLocaleString("en-IN")}
              </strong>
            </div>

            {/* PLACE ORDER BUTTON */}

            <button
              className={`place-order-btn ${
                currentStep < 3 ||
                orderPlaced ||
                isPlacingOrder
                  ? "place-order-disabled"
                  : ""
              }`}
              type="button"
              disabled={
                currentStep < 3 ||
                orderPlaced ||
                isPlacingOrder
              }
              onClick={handlePlaceOrder}
            >
              {isPlacingOrder
                ? "Placing Order..."
                : orderPlaced
                ? "Order Placed"
                : paymentMethod === "online"
                ? `Proceed to Pay ₹${orderTotal.toLocaleString("en-IN")}`
                : "Place your order"}

              {orderPlaced ? (
                <Check size={18} />
              ) : (
                <ChevronRight size={18} />
              )}
            </button>

            {/* SUCCESS MESSAGE */}

            {orderPlaced && (
              <div className="order-success-toast">
                <Check size={18} />
                <span>Order placed successfully!</span>
              </div>
            )}

            <div className="secure-message">
              <ShieldCheck size={18} />
              <span>Safe & Secure Payments</span>
            </div>
          </div>

          {/* DELIVERY INFO */}

          <div className="delivery-info">
            <h3>Order Protection</h3>

            <p>
              Your order information is protected with secure checkout.
            </p>
          </div>
        </aside>
      </div>

      {/* ORDER SUCCESS POPUP */}

      {showOrderPopup && (
        <div className="order-popup-overlay">
          <div className="order-popup">
            <div className="order-popup-icon">
              {/* Animated tick */}

              <svg
                className="animated-check"
                width="38"
                height="38"
                viewBox="0 0 38 38"
                fill="none"
              >
                <path
                  d="M8 20 L16 28 L30 11"
                  stroke="white"
                  strokeWidth="3.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              {/* Celebration confetti */}

              <div className="order-confetti">
                {Array.from({ length: 28 }).map((_, index) => (
                  <span
                    key={index}
                    className={`confetti confetti-${index + 1}`}
                  >
                    {index % 5 === 0 ? "✦" : ""}
                  </span>
                ))}
              </div>
            </div>

            <h2>Order Placed!</h2>

            <p>Your order has been placed successfully.</p>

            <button
              type="button"
              onClick={() => navigate("/")}
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Checkout;
