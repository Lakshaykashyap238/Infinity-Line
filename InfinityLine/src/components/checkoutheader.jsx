import { ShoppingCart } from "lucide-react";
import { Link } from "react-router-dom";
import "./Checkoutheader.css";

function CheckoutHeader() {
  return (
    <header className="checkout-header">
      <Link to="/" className="checkout-logo">
        Infinity Line
      </Link>

      <h1 className="checkout-title">
        Secure Checkout
      </h1>

      <Link to="/cart" className="checkout-cart">
        <ShoppingCart size={24} />
     
       
      </Link>
    </header>
  );
}

export default CheckoutHeader;