import { ArrowUp } from "lucide-react";
import { Link } from "react-router-dom";
import "./CheckoutFooter.css";

function CheckoutFooter() {
  const handleBackToTop = () => {
    window.scrollTo(0,0);
  };

  return (
    <footer className="checkout-footer">
      <button
        type="button"
        className="checkout-back-to-top"
        onClick={handleBackToTop}
      >
   
        Back to top
      </button>

      <div className="checkout-footer-main">
        <Link to="/" className="checkout-footer-logo">
          Infinity Line
        </Link>

        <Link to="/help" className="checkout-help">
          Help
        </Link>
      </div>

      <div className="checkout-footer-bottom">
        © 2026 Infinity Line. All rights reserved.
      </div>
    </footer>
  );
}

export default CheckoutFooter;