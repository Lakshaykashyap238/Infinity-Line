import { Check, ShoppingCart, X } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { userCart } from "../context/CartContext";
import "./CartToast.css";

function CartToast() {

    const { addedItem, setAddedItem } = userCart();
    const navigate = useNavigate();

    if (!addedItem) {
        return null;
    }

    const handleViewCart = () => {
        setAddedItem(null);
        navigate("/cart");
    };

    const handleClose = () => {
        setAddedItem(null);
    };

    return (
        <div className="cart-toast">

            <button
                className="toast-close"
                onClick={handleClose}
            >
                <X size={17} />
            </button>

            <div className="toast-top">

                <div className="toast-check">
                    <Check size={17} />
                </div>

                <strong>Added to Cart</strong>

            </div>


            <div className="toast-product">

                <div className="toast-image">
                    <img
                        src={addedItem.image}
                        alt={addedItem.name}
                    />
                </div>

                <div className="toast-info">

                    

                    
                    <span>
                        Size: {addedItem.selectedSize}
                    </span>
                   <span>
                    Colour: {addedItem.selectedColor}
                   </span>

                </div>

            </div>


            <div className="toast-buttons">

                <button
                    className="toast-view-cart"
                    onClick={handleViewCart}
                >
                    <ShoppingCart size={16} />
                    View Cart
                </button>

                <button
                    className="toast-continue"
                    onClick={handleClose}
                >
                    Continue Shopping
                </button>

            </div>

        </div>
    );
}

export default CartToast;