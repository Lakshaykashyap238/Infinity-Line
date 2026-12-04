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

const sections = [
  {
    title: "Introduction",
    body: [
      "Infinity Line (\"we\", \"us\", \"our\") respects your privacy. This Privacy Policy explains what personal information we collect when you visit or shop on our website, how we use it, who we share it with, and the choices you have.",
      "By using our website or placing an order, you agree to the practices described in this policy. If you do not agree, please do not use the website.",
    ],
  },
  {
    title: "Information we collect",
    body: [
      "We collect only what we need to run our store and serve you well:",
      {
        list: [
          "Account details: your name, email address, phone number and password when you register or sign in.",
          "Order details: delivery address, items purchased, order value and order history.",
          "Payment information: payment status and transaction references. Card, UPI and bank details are handled by our payment partner, not stored by us.",
          "Communications: messages you send us by email, phone, WhatsApp or the contact form.",
          "Device and usage data: browser type, device information, pages visited and approximate location, collected through cookies and similar technologies.",
        ],
      },
    ],
  },
  {
    title: "How we use your information",
    body: [
      {
        list: [
          "To create your account and process, ship and track your orders.",
          "To send order confirmations, delivery updates and customer support replies.",
          "To handle returns, exchanges, refunds and complaints.",
          "To improve our website, products and shopping experience.",
          "To detect, prevent and investigate fraud, misuse or security issues.",
          "To send offers and updates, only where you have agreed to receive them.",
          "To comply with legal and regulatory requirements.",
        ],
      },
    ],
  },
  {
    title: "Sharing your information",
    body: [
      "We do not sell your personal information. We share it only where needed to deliver our service:",
      {
        list: [
          "Delivery and logistics partners, to deliver your order to your address.",
          "Payment gateways, to process your payment securely.",
          "Technology and service providers, such as hosting, analytics and messaging tools, who work under confidentiality obligations.",
          "Government or legal authorities, when we are required to by law or to protect our rights and safety.",
        ],
      },
    ],
  },
  {
    title: "Payments",
    body: [
      "Payments are processed by trusted third-party payment providers. We do not store your full card number, CVV, UPI PIN or net banking credentials on our servers. Please review the provider's own privacy policy for how they handle your payment data.",
    ],
  },
  {
    title: "Cookies and similar technologies",
    body: [
      "We use cookies and browser storage to keep you signed in, remember your cart, understand how the website is used and improve performance.",
      "You can block or delete cookies in your browser settings. Some parts of the website, such as your cart and sign-in, may not work properly if you do.",
    ],
  },
  {
    title: "Data security",
    body: [
      "We use reasonable technical and organisational measures to protect your information against unauthorised access, loss or misuse. No method of transmission or storage is completely secure, so we cannot guarantee absolute security. Please keep your password confidential.",
    ],
  },
  {
    title: "Data retention",
    body: [
      "We keep your information only as long as needed for the purposes described in this policy, to meet legal, tax and accounting obligations, and to resolve disputes. When it is no longer needed, we delete or anonymise it.",
    ],
  },
  {
    title: "Your rights and choices",
    body: [
      "Subject to applicable law, you may:",
      {
        list: [
          "Request access to the personal information we hold about you.",
          "Ask us to correct information that is inaccurate or incomplete.",
          "Ask us to delete your account and personal information, where we are not required to keep it.",
          "Withdraw your consent to marketing messages at any time.",
        ],
      },
      "To make a request, contact us using the details at the bottom of this page.",
    ],
  },
  {
    title: "Children's privacy",
    body: [
      "Our website is not intended for children under 18, and we do not knowingly collect their personal information. If you believe a child has given us their data, please contact us and we will delete it.",
    ],
  },
  {
    title: "Third-party links",
    body: [
      "Our website may link to other websites or social platforms, such as Instagram or WhatsApp. We are not responsible for their content or privacy practices, so please read their policies before sharing information.",
    ],
  },
  {
    title: "Changes to this policy",
    body: [
      "We may update this Privacy Policy from time to time. The latest version will always be on this page with its \"Last updated\" date. Continued use of the website after changes means you accept the updated policy.",
    ],
  },
  {
    title: "Contact and grievances",
    body: [
      "If you have questions, concerns or a complaint about how your information is handled, please contact us using the details below. We will respond within a reasonable time.",
      {
        list: [
          "Grievance contact: [Name of responsible person]",
          `Email: ${CONTACT.email}`,
        ],
      },
    ],
  },
];

export default function PrivacyPolicy() {
  return (
    <LegalLayout
      eyebrow="Legal"
      title="Privacy Policy"
      intro="Your trust matters to us. Here is a clear explanation of what information we collect, why we collect it and how we protect it."
      updated={UPDATED}
      sections={sections}
      contact={CONTACT}
      other={{ to: "/terms", label: "Terms & Conditions" }}
    />
  );
}