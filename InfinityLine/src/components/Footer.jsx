import "./Footer.css";
import { Link } from "react-router-dom";

const WHATSAPP_NUMBER = "+91  98053 02928";

function Footer() {
  const backToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <footer>
      <button className="back-to-top" onClick={backToTop}>
        Back to top
      </button>

      <div className="footer-main">
        <div className="footer-column">
          <h3>Get to know Us</h3>
          <Link to="/about">About Us</Link>
          <Link to="/contact">Contact Us</Link>
          <Link to="/privacy">Privacy Policy</Link>
          <Link to="/terms">Terms & Conditions</Link>
        </div>

        <div className="footer-column">
          <h3>Deals in</h3>
          <ul>
            <li>
              <Link to="/category/gents">Men's Clothing</Link>
            </li>
            <li>
              <Link to="/category/ladies">Women's Clothing</Link>
            </li>
            <li>
              <Link to="/category/hoodies">Hoodies & Sweatshirts</Link>
            </li>
            <li>
              <Link to="/category/shirts">Shirts & T-Shirts</Link>
            </li>
            <li>
              <Link to="/category/top-wears">Top Wear</Link>
            </li>
            <li>
              <Link to="/category/bottom-wears">Bottom Wear</Link>
            </li>
          </ul>
        </div>

        <div className="footer-column">
          <h3>Help & Support</h3>
          <Link to="/Orders">Track Your Order</Link>
          <Link to="/shipping">Shipping & Delivery</Link>
          
         
        </div>

        <div className="footer-column">
          <h3>Connect With Us</h3>
          <a
            href="https://www.instagram.com/the_infinity_line?utm_source=ig_web_button_share_sheet&obrf=ZDNlZDc0MzIxNw=="
            target="_blank"
            rel="noopener noreferrer"
          >
            Instagram
          </a>
          <a href="#">Facebook</a>
          <a href="#">Twitter</a>
          <a href="#">YouTube</a>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
              "Hello! I would like to know more about your products.",
            )}`}
            target="_blank"
            rel="noopener noreferrer"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>

      <div className="footer-bottom">
        <h2>Infinity Line</h2>
        <p>© {new Date().getFullYear()} Infinity Line. All rights reserved</p>
      </div>
    </footer>
  );
}

export default Footer;
