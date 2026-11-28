import React from "react";
import { Link } from "react-router-dom";
import "./ShippingDelivery.css";

/* ---------- EDIT YOUR DETAILS HERE ---------- */

const SHIPPING_FEE = 49;
const FREE_SHIPPING_ABOVE = 999;
const DELIVERY_TIME = "3-7 working days"; // TODO: confirm your real delivery time
const DISPATCH_TIME = "1-2 working days"; // TODO: confirm how fast you dispatch

const highlights = [
  {
    icon: "🚚",
    title: `₹${SHIPPING_FEE} delivery charge`,
    text: `Applied on orders below ₹${FREE_SHIPPING_ABOVE}.`,
  },
  {
    icon: "🎁",
    title: "Free delivery",
    text: `On all orders of ₹${FREE_SHIPPING_ABOVE} and above.`,
  },
  {
    icon: "⏱️",
    title: DELIVERY_TIME,
    text: "Estimated delivery after your order is dispatched.",
  },
];

const steps = [
  { no: "01", title: "Order placed", text: "You place your order and receive a confirmation." },
  { no: "02", title: "Packed & dispatched", text: `We pack your order and dispatch it within ${DISPATCH_TIME}.` },
  { no: "03", title: "On its way", text: "Track your package any time from the tracking page." },
  { no: "04", title: "Delivered", text: "Your order arrives at your doorstep." },
];

const faqs = [
  {
    q: "How much is the delivery charge?",
    a: `Orders below ₹${FREE_SHIPPING_ABOVE} have a flat delivery charge of ₹${SHIPPING_FEE}. Orders of ₹${FREE_SHIPPING_ABOVE} or more get free delivery.`,
  },
  {
    q: "How long will my order take to arrive?",
    a: `Most orders arrive within ${DELIVERY_TIME} after dispatch. Delivery may take longer during sales, festivals or bad weather.`,
  },
  {
    q: "How can I track my order?",
    a: "Open the Track Your Order page or go to My Orders to see the latest status of your package.",
  },
  {
    q: "What if I entered a wrong address?",
    a: "Contact us as soon as possible. If the order hasn't been dispatched yet, we can update the address for you.",
  },
  {
    q: "What if I'm not available at delivery?",
    a: "The courier will usually try again. If delivery keeps failing, contact us so we can help arrange it.",
  },
];

export default function ShippingDelivery() {
  return (
    <div className="ship-page">
      {/* HERO */}
      <section className="ship-hero">
        <div className="ship-container">
          <span className="ship-eyebrow">Shipping &amp; Delivery</span>
          <h1>
            Delivered to your door, <em>simply.</em>
          </h1>
          <p>
            Clear delivery charges, honest timelines and easy tracking, so you
            always know what to expect.
          </p>
        </div>
      </section>

      {/* HIGHLIGHTS (own strip below the hero, no overlap) */}
      <section className="ship-strip">
        <div className="ship-container ship-highlights">
          {highlights.map((h) => (
            <div className="ship-card" key={h.title}>
              <span className="ship-icon">{h.icon}</span>
              <div>
                <h3>{h.title}</h3>
                <p>{h.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CHARGES */}
      <section className="ship-section">
        <div className="ship-container">
          <h2>Delivery charges</h2>
          <div className="ship-table">
            <div className="ship-row ship-row-head">
              <span>Order value</span>
              <span>Delivery charge</span>
            </div>
            <div className="ship-row">
              <span>Below ₹{FREE_SHIPPING_ABOVE}</span>
              <strong>₹{SHIPPING_FEE}</strong>
            </div>
            <div className="ship-row">
              <span>₹{FREE_SHIPPING_ABOVE} and above</span>
              <strong className="ship-free">FREE</strong>
            </div>
          </div>
          <p className="ship-note">
            Tip: add a little more to your cart to cross ₹{FREE_SHIPPING_ABOVE}
            and save ₹{SHIPPING_FEE} on delivery.
          </p>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="ship-section ship-soft">
        <div className="ship-container">
          <h2>How your order reaches you</h2>
          <div className="ship-steps">
            {steps.map((s) => (
              <div className="ship-step" key={s.no}>
                <span className="ship-step-no">{s.no}</span>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="ship-section">
        <div className="ship-container ship-narrow">
          <h2>Delivery questions</h2>
          {faqs.map((f) => (
            <details className="ship-faq" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="ship-cta">
        <div className="ship-container">
          <h2>Need help with an order?</h2>
          <p>Track it or get in touch and we'll sort it out.</p>
          <div className="ship-actions">
            <Link to="/OrderTracker" className="ship-btn ship-btn-light">
              Track your order
            </Link>
            <Link to="/contact" className="ship-btn ship-btn-ghost">
              Contact us
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}