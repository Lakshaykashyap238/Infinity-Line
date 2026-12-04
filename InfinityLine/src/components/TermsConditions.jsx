import React from "react";
import LegalLayout from "./LegalLayout";

/* ---------- EDIT YOUR DETAILS HERE ---------- */
const CONTACT = {
  brand: "Infinity Line",
  email: "support@yourdomain.com", // TODO: your real email
  phone: "+91  98053 02928", // TODO: confirm your support number
  address: "Your business address, City, State, PIN, India", // TODO
};
const UPDATED = "October 23, 2026";
const SHIPPING_FEE = 49;
const FREE_SHIPPING_ABOVE = 999;
const RETURN_WINDOW = "7 days"; // TODO: set your real return window
const JURISDICTION = "[Your City], India"; // TODO: city whose courts apply

const sections = [
  {
    title: "Acceptance of terms",
    body: [
      "Welcome to Infinity Line. By accessing our website, creating an account or placing an order, you agree to these Terms & Conditions and our Privacy Policy. If you do not agree, please do not use the website.",
    ],
  },
  {
    title: "Eligibility and your account",
    body: [
      "You must be at least 18 years old, or use the website under the supervision of a parent or guardian, to place an order.",
      {
        list: [
          "Provide accurate and complete information when you register or order.",
          "Keep your login details confidential. You are responsible for all activity under your account.",
          "Tell us immediately if you suspect unauthorised use of your account.",
          "We may suspend or close accounts that give false information or misuse the website.",
        ],
      },
    ],
  },
  {
    title: "Products and pricing",
    body: [
      "We try to display our products, colours, sizes and descriptions as accurately as possible. Colours may look slightly different on your screen, and measurements may vary by a small margin.",
      "All prices are in Indian Rupees (INR) and include applicable taxes unless stated otherwise. Prices and offers may change without notice. If a product is listed at an incorrect price due to an error, we may cancel the order and refund any payment made.",
    ],
  },
  {
    title: "Placing and accepting orders",
    body: [
      "Placing an order is an offer to buy. An order is confirmed only when we send you an order confirmation. We may decline or cancel an order for reasons such as stock unavailability, pricing errors, an incomplete address or suspected fraud. If we cancel a paid order, you will receive a full refund.",
    ],
  },
  {
    title: "Payments",
    body: [
      "Payments are processed through secure third-party payment providers. You agree to pay the full amount shown at checkout, including any delivery charge. If a payment fails but the amount is debited, it is usually returned by your bank or payment provider within a few working days.",
    ],
  },
  {
    title: "Shipping and delivery",
    body: [
      `Orders below ₹${FREE_SHIPPING_ABOVE} have a delivery charge of ₹${SHIPPING_FEE}. Orders of ₹${FREE_SHIPPING_ABOVE} and above are delivered free.`,
      "Delivery times shown are estimates and may be affected by courier delays, weather, festivals or incorrect addresses. Please see our Shipping & Delivery page for full details. Risk of loss passes to you once the order is delivered to the address you provided.",
    ],
  },
  {
    title: "Returns, exchanges and refunds",
    body: [
      `You may request a return or exchange within ${RETURN_WINDOW} of delivery, provided the item is unused, unwashed, in its original condition and packaging, and has all tags attached.`,
      {
        list: [
          "Items damaged, defective or incorrectly delivered will be replaced or refunded.",
          "Innerwear, accessories and clearance items may not be eligible for return, where stated on the product page.",
          "Approved refunds are sent to your original payment method, usually within 5-7 working days after we receive and inspect the item.",
          "Delivery charges are generally non-refundable unless the return is due to our error.",
        ],
      },
    ],
  },
  {
    title: "Order cancellation",
    body: [
      "You can request to cancel an order before it is dispatched by contacting us as soon as possible. Once an order has been dispatched, it can no longer be cancelled, but you may be able to return it after delivery under our return policy.",
    ],
  },
  {
    title: "Acceptable use",
    body: [
      "You agree not to misuse the website. In particular, you must not:",
      {
        list: [
          "Use the website for any unlawful or fraudulent purpose.",
          "Attempt to gain unauthorised access to our systems, accounts or data.",
          "Upload viruses, harmful code or content that is abusive or misleading.",
          "Copy, scrape or resell our content or products without written permission.",
          "Place orders using false identities or stolen payment methods.",
        ],
      },
    ],
  },
  {
    title: "Intellectual property",
    body: [
      "All content on this website, including the Infinity Line name, logo, designs, images, text and layout, belongs to Infinity Line or its licensors and is protected by applicable intellectual property laws. You may not use, copy or distribute it without our written permission.",
    ],
  },
  {
    title: "Limitation of liability",
    body: [
      "To the fullest extent permitted by law, Infinity Line is not liable for indirect, incidental or consequential losses arising from your use of the website or products. Our total liability for any claim is limited to the amount you paid for the order concerned.",
      "We are not responsible for delays or failures caused by events beyond our reasonable control, such as natural disasters, strikes, network failures or courier disruptions.",
    ],
  },
  {
    title: "Third-party services and links",
    body: [
      "Our website may use or link to third-party services such as payment gateways, couriers and social platforms. We do not control them and are not responsible for their content, availability or policies.",
    ],
  },
  {
    title: "Governing law and disputes",
    body: [
      `These terms are governed by the laws of India. Any dispute will be subject to the exclusive jurisdiction of the courts at ${JURISDICTION}. We encourage you to contact us first so we can try to resolve any issue directly.`,
    ],
  },
  {
    title: "Changes to these terms",
    body: [
      "We may update these Terms & Conditions from time to time. The latest version will always be on this page. Continuing to use the website after changes means you accept the updated terms.",
    ],
  },
  {
    title: "Contact us",
    body: [
      "For questions about these terms, orders or returns, please contact us using the details below.",
    ],
  },
];

export default function TermsConditions() {
  return (
    <LegalLayout
      eyebrow="Legal"
      title="Terms & Conditions"
      intro="Please read these terms carefully. They explain the rules for using our website, placing orders, delivery, returns and more."
      updated={UPDATED}
      sections={sections}
      contact={CONTACT}
      other={{ to: "/privacy", label: "Privacy Policy" }}
    />
  );
}