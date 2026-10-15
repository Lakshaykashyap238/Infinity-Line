import "./Marquee.css";

function Marquee() {
  const items = [
    "✨ Free Shipping on Orders Above ₹999",
    "🔥 Up to 50% OFF on Selected Products",
    "🚚 Fast & Secure Delivery",
    "💳 Easy & Secure Payments",
  ];

  return (
    <div className="marquee">
      <div className="marquee-track">
        
        <div className="marquee-group">
          {items.map((item, index) => (
            <span key={index}>{item}</span>
          ))}
        </div>

        <div className="marquee-group" aria-hidden="true">
          {items.map((item, index) => (
            <span key={index}>{item}</span>
          ))}
        </div>

      </div>
    </div>
  );
}

export default Marquee;