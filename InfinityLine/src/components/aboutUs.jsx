import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import "./aboutUs.css";

/* ---------- EDIT YOUR CONTENT HERE ---------- */

const stats = [
  { value: "10K+", label: "Happy customers" },
  { value: "500+", label: "Styles available" },
  { value: "25+", label: "Cities delivered" },
  { value: "4.8", label: "Average rating" },
];

const values = [
  {
    no: "01",
    title: "Quality you can feel",
    text: "Every fabric, stitch and finish is checked before it reaches you, so what you wear looks good and lasts.",
  },
  {
    no: "02",
    title: "Style for everyone",
    text: "From everyday basics to statement pieces, we design looks for men and women at honest prices.",
  },
  {
    no: "03",
    title: "Customer obsession",
    text: "We start with what you need and work backwards. Your feedback shapes every collection.",
  },
  {
    no: "04",
    title: "Trust and transparency",
    text: "Clear pricing, easy returns and real support, with no hidden surprises.",
  },
];


const categories = [
  { name: "Men's Clothing", to: "/category/gents", tone: "tone-1", image: "/images/pngwing.com (3).png" },
  { name: "Women's Clothing", to: "/category/ladies", tone: "tone-2", image: "/images/ladiesfashion.png" },
  { name: "Hoodies & Sweatshirts", to: "/category/hoodies", tone: "tone-3", image: "/images/unisexhoodies2.jpg" },
  { name: "Shirts & T-Shirts", to: "/category/shirts", tone: "tone-4", image: "/images/printed t-shirt1.jpg" },
];

const timeline = [
  { year: "Day One", title: "An idea", text: "A small team, a big belief: fashion should be premium without the premium price tag." },
  { year: "Growing", title: "First collections", text: "We launched our first men's and women's lines and listened closely to early customers." },
  { year: "Today", title: "Infinity Line", text: "A growing brand with a wider range, faster delivery and a community that keeps us going." },
  { year: "Next", title: "No limits", text: "New collections, new categories and an even better shopping experience." },
];

const promises = [
  { icon: "🚚", title: "Fast delivery", text: "Quick, reliable shipping to your door." },
  { icon: "↩️", title: "Easy returns", text: "Not the right fit? We make it simple." },
  { icon: "🔒", title: "Secure checkout", text: "Your payments and data stay protected." },
  { icon: "💬", title: "Real support", text: "Talk to people who actually help." },
];

/* ---------- Scroll reveal ---------- */

function Reveal({ children, delay = 0, className = "" }) {
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          el.classList.add("is-visible");
          io.unobserve(el);
        }
      },
      { threshold: 0.15 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`reveal ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

/* ---------- Page ---------- */

export default function AboutUs() {
  return (
    <div className="about-page">
      {/* HERO */}
      <section className="ab-hero">
        <div className="ab-hero-glow" />
        <div className="ab-container">
          <span className="ab-eyebrow">About Infinity Line</span>
          <h1>
            Fashion without <em>limits.</em>
          </h1>
          <p className="ab-hero-sub">
            We create premium everyday clothing for people who want to look
            sharp, feel comfortable and never compromise on quality.
          </p>
          <div className="ab-hero-actions">
            <Link to="/category/gents" className="ab-btn ab-btn-light">
              Shop the collection
            </Link>
            <a href="#story" className="ab-btn ab-btn-ghost">
              Our story
            </a>
          </div>
        </div>
      </section>

      {/* SUB NAV */}
      <nav className="ab-subnav">
        <div className="ab-container ab-subnav-inner">
          <a href="#story">Our story</a>
          <a href="#values">What we believe</a>
          <a href="#shop">What we offer</a>
          <a href="#journey">Our journey</a>
          <a href="#promise">Our promise</a>
        </div>
      </nav>

      {/* STATS */}
      <section className="ab-stats">
        <div className="ab-container ab-stats-grid">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 80}>
              <div className="ab-stat">
                <strong>{s.value}</strong>
                <span>{s.label}</span>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      {/* STORY */}
      <section className="ab-section" id="story">
        <div className="ab-container ab-split">
          <Reveal>
            <span className="ab-eyebrow dark">Our story</span>
            <h2>Built on a simple idea.</h2>
          </Reveal>
          <Reveal delay={120}>
            <p className="ab-lead">
              Infinity Line began with one belief: great style should be
              accessible to everyone. We saw people settling for either
              expensive labels or clothes that didn't last, and we wanted to
              offer something better.
            </p>
            <p>
              Today we bring together carefully chosen fabrics, modern cuts and
              fair pricing across men's and women's wear, hoodies, shirts,
              tops and bottoms. Every piece is made to be worn often and loved
              for a long time.
            </p>
            {/* Replace the text above with your own real story */}
          </Reveal>
        </div>
      </section>

      {/* MISSION BAND */}
      <section className="ab-mission">
        <div className="ab-container">
          <Reveal>
            <span className="ab-eyebrow">Our mission</span>
            <blockquote>
              To make premium fashion simple, affordable and a joy to shop,
              every single day.
            </blockquote>
          </Reveal>
        </div>
      </section>

      {/* VALUES */}
      <section className="ab-section" id="values">
        <div className="ab-container">
          <Reveal>
            <span className="ab-eyebrow dark">What we believe</span>
            <h2>The principles we work by.</h2>
          </Reveal>
          <div className="ab-values">
            {values.map((v, i) => (
              <Reveal key={v.no} delay={i * 100}>
                <div className="ab-value">
                  <span className="ab-value-no">{v.no}</span>
                  <h3>{v.title}</h3>
                  <p>{v.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* SHOP CATEGORIES */}
      <section className="ab-section ab-soft" id="shop">
        <div className="ab-container">
          <Reveal>
            <span className="ab-eyebrow dark">What we offer</span>
            <h2>Find your look.</h2>
          </Reveal>
          <div className="ab-cats">
            {categories.map((c, i) => (
              <Reveal key={c.name} delay={i * 90}>
                <Link to={c.to} className={`ab-cat ${c.tone}`}>
                <img className="ab-cat-img" src={c.image} alt={c.name} loading="lazy" />
                <span className="ab-cat-overlay" />
                  <span className="ab-cat-name">{c.name}</span>
                  <span className="ab-cat-link">Shop now →</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* JOURNEY */}
      <section className="ab-section" id="journey">
        <div className="ab-container">
          <Reveal>
            <span className="ab-eyebrow dark">Our journey</span>
            <h2>From an idea to a brand.</h2>
          </Reveal>
          <div className="ab-timeline">
            {timeline.map((t, i) => (
              <Reveal key={t.title} delay={i * 110}>
                <div className="ab-step">
                  <span className="ab-step-dot" />
                  <span className="ab-step-year">{t.year}</span>
                  <h3>{t.title}</h3>
                  <p>{t.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* PROMISE */}
      <section className="ab-section ab-soft" id="promise">
        <div className="ab-container">
          <Reveal>
            <span className="ab-eyebrow dark">Our promise</span>
            <h2>Shop with confidence.</h2>
          </Reveal>
          <div className="ab-promises">
            {promises.map((p, i) => (
              <Reveal key={p.title} delay={i * 90}>
                <div className="ab-promise">
                  <span className="ab-promise-icon">{p.icon}</span>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="ab-cta">
        <div className="ab-container">
          <Reveal>
            <h2>Let's stay connected.</h2>
            <p>
              Questions, feedback or just want to say hello? We'd love to hear
              from you.
            </p>
            <div className="ab-hero-actions center">
              <Link to="/contact" className="ab-btn ab-btn-light">
                Contact us
              </Link>
              <a
                href="https://www.instagram.com/the_infinity_line"
                target="_blank"
                rel="noopener noreferrer"
                className="ab-btn ab-btn-ghost"
              >
                Follow on Instagram
              </a>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}