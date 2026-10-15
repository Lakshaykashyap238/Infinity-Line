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
import "./checkouts.css";

function Checkout() {
  const [paymentMethod, setPaymentMethod] = useState("");
  const [currentStep, setCurrentStep] = useState(1);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [showOrderPopup, setShowOrderPopup] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  // Data sent from the "Buy Now" button on the product page
  const buyNowData = location.state;

  // =========================
  // ADDRESS STATE
  // =========================

  const [address, setAddress] = useState({
    fullName: "",
    mobile: "",
    house: "",
    area: "",
    city: "",
    state: "",
    pincode: "",
  });

  const [savedAddress, setSavedAddress] = useState(null);

  const { cart, selectedItems } = userCart();

  // =========================
  // LOAD SAVED ADDRESS
  // =========================

  useEffect(() => {
    const storedAddress = localStorage.getItem("infinityLineAddress");

    if (storedAddress) {
      try {
        const parsedAddress = JSON.parse(storedAddress);

        setSavedAddress(parsedAddress);
        setAddress(parsedAddress);
        setCurrentStep(2);
      } catch {
        localStorage.removeItem("infinityLineAddress");
      }
    }
  }, []);

  // =========================
  // CHECKOUT ITEMS
  // =========================

  // Buy Now: a single item passed via navigation state
  const buyNowItem =
    buyNowData && buyNowData.product
      ? {
          ...buyNowData.product,
          selectedSize: buyNowData.size,
          selectedColor: buyNowData.color,
          quantity: buyNowData.quantity,
        }
      : null;

  // Buy Now takes priority; otherwise use the selected cart items
  const checkoutItems = buyNowItem
    ? [buyNowItem]
    : cart.filter((item) => {
        const itemKey = `${item.id}-${item.selectedSize}-${item.selectedColor}`;

        return selectedItems.includes(itemKey);
      });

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
    (total, item) => total + Number(item.price) * Number(item.quantity),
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
  // SAVE ADDRESS
  // =========================

  const handleAddressContinue = () => {
    if (!isAddressComplete) {
      alert("Please fill all address details.");

      return;
    }

    localStorage.setItem("infinityLineAddress", JSON.stringify(address));

    setSavedAddress(address);

    setCurrentStep(2);
  };

  // =========================
  // CHANGE ADDRESS
  // =========================

  const handleChangeAddress = () => {
    setSavedAddress(null);
    setCurrentStep(1);
  };

  // =========================
  // ADD NEW ADDRESS
  // =========================

  const handleAddNewAddress = () => {
    setAddress({
      fullName: "",
      mobile: "",
      house: "",
      area: "",
      city: "",
      state: "",
      pincode: "",
    });

    setSavedAddress(null);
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
  // PLACE / PAY ORDER
  // =========================

  const handlePlaceOrder = () => {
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

    // =========================
    // CREATE ORDER
    // =========================

    const newOrder = {
      orderId: `IL${Date.now()}`,
      orderDate: new Date().toISOString(),

      items: checkoutItems.map((item) => ({
        id: item.id,
        name: item.name,
        image: item.image,
        price: Number(item.price),
        quantity: Number(item.quantity),
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
      })),

      address: {
        ...savedAddress,
      },

      paymentMethod,

      itemsTotal,
      deliveryCharge,
      orderTotal,

      status: "Ordered",
    };

    // =========================
    // SAVE ORDER
    // =========================

    const existingOrders =
      JSON.parse(localStorage.getItem("infinityLineOrders")) || [];

    existingOrders.unshift(newOrder);

    localStorage.setItem("infinityLineOrders", JSON.stringify(existingOrders));

    // =========================
    // COD
    // =========================

    if (paymentMethod === "cod") {
      setOrderPlaced(true);
      setCurrentStep(4);
      setShowOrderPopup(true);

      return;
    }

    // =========================
    // ONLINE PAYMENT
    // =========================

    if (paymentMethod === "online") {
      // Temporary payment simulation.
      // Real payment gateway will be connected later.

      const paymentSuccessful = true;

      if (paymentSuccessful) {
        setOrderPlaced(true);
        setCurrentStep(4);
        setShowOrderPopup(true);
      }
    }
  };

  return (
    <div className="checkout-page">
      {/* =========================
          CHECKOUT PROGRESS
      ========================= */}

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
                    currentStep > step.id ? "progress-line-active" : ""
                  }`}
                ></div>
              )}
            </div>
          );
        })}
      </div>

      {/* =========================
          MAIN CHECKOUT
      ========================= */}

      <div className="checkout-container">
        {/* =========================
            LEFT
        ========================= */}

        <div className="checkout-left">
          {/* =========================
              DELIVERY ADDRESS
          ========================= */}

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

            {/* SAVED ADDRESS */}

            {savedAddress ? (
              <>
                <div className="address-card">
                  <div className="address-top">
                    <div className="address-icon">
                      <MapPin size={20} />
                    </div>

                    <div className="address-details">
                      <strong>{savedAddress.fullName}</strong>

                      <p>
                        {savedAddress.house}, {savedAddress.area}
                      </p>

                      <p>
                        {savedAddress.city}, {savedAddress.state} -{" "}
                        {savedAddress.pincode}
                      </p>

                      <p>Mobile: +91 {savedAddress.mobile}</p>
                    </div>
                  </div>

                  <button
                    className="change-btn"
                    type="button"
                    onClick={handleChangeAddress}
                  >
                    Change
                  </button>
                </div>

                <button
                  className="add-address-btn"
                  type="button"
                  onClick={handleAddNewAddress}
                >
                  + Add a new address
                </button>
              </>
            ) : (
              /* ADDRESS FORM */

              <div className="address-form">
                <div className="address-input-group">
                  <label>
                    <User size={15} />
                    Full Name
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
                    <Phone size={15} />
                    Mobile Number
                  </label>

                  <input
                    type="tel"
                    name="mobile"
                    value={address.mobile}
                    onChange={handleAddressChange}
                    placeholder="Enter mobile number"
                  />
                </div>

                <div className="address-input-group address-full">
                  <label>
                    <Home size={15} />
                    House / Flat / Building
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
                    <MapPin size={15} />
                    Area / Street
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
                    <Map size={15} />
                    City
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
                    <Map size={15} />
                    State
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
                    <MapPin size={15} />
                    Pincode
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

                <div className="address-save-option">
                  <input type="checkbox" id="save-address" defaultChecked />

                  <label htmlFor="save-address">
                    Save this address for future orders
                  </label>
                </div>

                <button
                  className="continue-step-btn"
                  type="button"
                  onClick={handleAddressContinue}
                >
                  Save & Continue to Payment
                  <ChevronRight size={18} />
                </button>
              </div>
            )}
          </section>

          {/* =========================
              PAYMENT METHOD
          ========================= */}

          <section
            className={`checkout-section ${
              currentStep < 2 ? "checkout-section-locked" : ""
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
                  paymentMethod === "cod" ? "payment-selected" : ""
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
                  paymentMethod === "online" ? "payment-selected" : ""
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

                  <span>UPI, Credit Card, Debit Card & Net Banking</span>
                </div>

                <CreditCard size={22} />
              </label>
            </div>
          </section>

          {/* =========================
              YOUR ITEMS
          ========================= */}

          <section
            className={`checkout-section ${
              currentStep < 3 ? "checkout-section-locked" : ""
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
                        ₹{Number(item.price).toLocaleString("en-IN")}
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

        {/* =========================
            RIGHT SECTION
        ========================= */}

        <aside className="checkout-right">
          {/* =========================
              ORDER SUMMARY
          ========================= */}

          <div className="order-summary">
            <h2>Order Summary</h2>

            <div className="summary-row">
              <span>Items</span>

              <span>₹{itemsTotal.toLocaleString("en-IN")}</span>
            </div>

            <div className="summary-row">
              <span>Delivery</span>

              <span className={deliveryCharge === 0 ? "free" : ""}>
                {deliveryCharge === 0 ? "FREE" : `₹${deliveryCharge}`}
              </span>
            </div>

            <div className="summary-divider"></div>

            <div className="summary-total">
              <span>Order Total</span>

              <strong>₹{orderTotal.toLocaleString("en-IN")}</strong>
            </div>

            {/* =========================
                PLACE / PAY BUTTON
            ========================= */}

            <button
              className={`place-order-btn ${
                currentStep < 3 || orderPlaced ? "place-order-disabled" : ""
              }`}
              type="button"
              disabled={currentStep < 3 || orderPlaced}
              onClick={handlePlaceOrder}
            >
              {orderPlaced
                ? "Order Placed"
                : paymentMethod === "online"
                ? `Proceed to Pay ₹${orderTotal.toLocaleString("en-IN")}`
                : "Place your order"}

              {orderPlaced ? <Check size={18} /> : <ChevronRight size={18} />}
            </button>

            {/* =========================
                SUCCESS MESSAGE
            ========================= */}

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

          {/* =========================
              DELIVERY INFO
          ========================= */}

          <div className="delivery-info">
            <h3>Order Protection</h3>

            <p>Your order information is protected with secure checkout.</p>
          </div>
        </aside>
      </div>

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

            <button type="button" onClick={() => navigate("/")}>
              Continue Shopping
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Checkout;