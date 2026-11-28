import React from "react";
import { Link } from "react-router-dom";
import "./LegalPages.css";

/*
  Shared layout for Privacy Policy and Terms & Conditions.
  Props:
    eyebrow  - small label above the title
    title    - page heading
    intro    - short summary under the heading
    updated  - "Last updated" text
    sections - [{ title, body: [ "paragraph" | { list: ["a", "b"] } ] }]
    contact  - { brand, email, phone, address }
    other    - { to, label }  link to the other legal page
*/
export default function LegalLayout({
  eyebrow,
  title,
  intro,
  updated,
  sections,
  contact,
  other,
}) {
  return (
    <div className="legal-page">
      <section className="legal-hero">
        <div className="legal-container">
          <span className="legal-eyebrow">{eyebrow}</span>
          <h1>{title}</h1>
          <p className="legal-intro">{intro}</p>
          <span className="legal-updated">Last updated: {updated}</span>
        </div>
      </section>

      <div className="legal-container legal-layout">
        <aside className="legal-toc">
          <h4>On this page</h4>
          <nav>
            {sections.map((s, i) => (
              <a key={s.title} href={`#sec-${i + 1}`}>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </a>
            ))}
          </nav>
        </aside>

        <article className="legal-content">
          {sections.map((s, i) => (
            <section key={s.title} id={`sec-${i + 1}`} className="legal-section">
              <h2>
                <span>{String(i + 1).padStart(2, "0")}</span>
                {s.title}
              </h2>
              {s.body.map((b, j) =>
                typeof b === "string" ? (
                  <p key={j}>{b}</p>
                ) : (
                  <ul key={j}>
                    {b.list.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                )
              )}
            </section>
          ))}

          <div className="legal-contact">
            <h3>Questions about this page?</h3>
            <p>Reach out to {contact.brand} and we'll be happy to help.</p>
            <ul>
              <li>Email: {contact.email}</li>
              <li>Phone: {contact.phone}</li>
              <li>Address: {contact.address}</li>
            </ul>
            <div className="legal-links">
              <Link to="/contact">Contact us</Link>
              <Link to={other.to}>{other.label}</Link>
              <Link to="/shipping">Shipping &amp; Delivery</Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  );
}