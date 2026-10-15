import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { products } from "../data/products";
import { RefreshCcw,} from "lucide-react";
import "./orders.css";

function OrderDetails() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  const [order, setOrder] = useState(null);
  const[invoiceOpen, setInvoiceOpen]=useState(false);
  /* =========================================================
     LOAD ORDER FROM LOCAL STORAGE
     ========================================================= */

  useEffect(() => {
    const savedOrders =
      JSON.parse(localStorage.getItem("infinityLineOrders")) || [];

    const decodedOrderId = decodeURIComponent(orderId || "");

    const foundOrder = savedOrders.find(
      (item) => String(item.orderId) === String(decodedOrderId)
    );

    setOrder(foundOrder || null);
  }, [orderId]);

  /* =========================================================
     PRODUCT NAVIGATION
     ========================================================= */

 
  const handleBuyAgain = (item) => {
  const productId = item.id || item.productId;

  if (!productId) return;

  const color = item.selectedColor || "";

  navigate(
    `/product/${productId}?color=${encodeURIComponent(color)}`
  );
};

  /* =========================================================
     DATE FORMAT
     ========================================================= */

  const formatDate = (date) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return date;
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  /* =========================================================
     GET ADDRESS
     ========================================================= */

  const getAddress = () => {
    return (
      order?.address ||
      order?.shippingAddress ||
      order?.deliveryAddress ||
      {}
    );
  };

  /* =========================================================
     GET ORDER ITEMS
     ========================================================= */

  const getOrderItems = () => {
    return (
      order?.items ||
      order?.products ||
      order?.orderItems ||
      []
    );
  };

  /* =========================================================
     PRODUCT DATA
     ========================================================= */

  const getProduct = (item) => {
    const productId = item.id || item.productId;

    return products.find(
      (product) => String(product.id) === String(productId)
    );
  };

  /* =========================================================
     PRODUCT IMAGE
     ========================================================= */

  const getItemImage = (item) => {
    if (item.image) {
      return item.image;
    }

    const product = getProduct(item);

    if (!product) {
      return "";
    }

    if (item.selectedColor && Array.isArray(product.colors)) {
      const selectedColor = product.colors.find(
        (color) =>
          String(color.name).toLowerCase() ===
          String(item.selectedColor).toLowerCase()
      );

      if (selectedColor?.image) {
        return selectedColor.image;
      }
    }

    return product.image || "";
  };

  /* =========================================================
     PRODUCT NAME
     ========================================================= */

  const getItemName = (item) => {
    if (item.name) {
      return item.name;
    }

    const product = getProduct(item);

    return product?.name || "Product";
  };

  /* =========================================================
     PRODUCT PRICE
     ========================================================= */

  const getItemPrice = (item) => {
    return Number(
      item.price ??
        item.productPrice ??
        item.unitPrice ??
        0
    );
  };

  /* =========================================================
     QUANTITY
     ========================================================= */

  const getItemQuantity = (item) => {
    return Number(
      item.quantity ??
        item.qty ??
        1
    );
  };

  /* =========================================================
     ORDER NOT FOUND
     ========================================================= */

  if (!order) {
    return (
      <div className="orders-page order-details-page">
        <div className="orders-container order-details-container">
          <div className="orders-empty">
            <h2>Order not found</h2>

            <p>
              The order you're looking for could not be found.
            </p>

         
          </div>
        </div>
      </div>
    );
  }

  /* =========================================================
     DATA
     ========================================================= */

  const address = getAddress();
  const orderItems = getOrderItems();

  /* =========================================================
     CALCULATE SUBTOTAL
     ========================================================= */

  const calculatedSubtotal = orderItems.reduce(
    (total, item) => {
      const price = getItemPrice(item);
      const quantity = getItemQuantity(item);

      return total + price * quantity;
    },
    0
  );

  const subtotal = Number(
    order.subtotal ??
      order.itemsTotal ??
      order.productTotal ??
      calculatedSubtotal
  );

  /* =========================================================
     CHARGES
     ========================================================= */

  const shippingCharge = Number(
    order.shippingCharge ??
      order.shippingCharges ??
      order.shipping ??
      0
  );

  const deliveryFee = Number(
    order.deliveryFee ??
      order.deliveryCharges ??
      order.deliveryCharge ??
      0
  );

  const codFee = Number(
    order.codFee ??
      order.cashOnDeliveryFee ??
      0
  );

  /* =========================================================
     GRAND TOTAL
     ========================================================= */

  const grandTotal = Number(
    order.grandTotal ??
      order.total ??
      order.totalAmount ??
      subtotal +
        shippingCharge +
        deliveryFee +
        codFee
  );

  return (
    <div className="orders-page order-details-page">

      <div className="orders-container order-details-container">

        {/* =====================================================
            HEADING
            ===================================================== */}
  <div className="order-details-parent-card">
        <div className="order-details-heading">

          <h1>Order Details</h1>

          <div className="order-details-meta">

            <span>
              Order placed{" "}
              <strong>
                {formatDate(
                  order.orderDate ||
                    order.createdAt ||
                    order.date
                )}
              </strong>
            </span>

            <span>
              Order Number{" "}
              <strong>
                {order.orderId || order.id || "—"}
              </strong>
            </span>

          </div>
          
          
        </div>

     

          {/* ===================================================
              CHILD CARD 1
              SHIP TO / PAYMENT / ORDER SUMMARY
              =================================================== */}

          <div className="order-details-info-card">


            {/* =================================================
                SHIP TO
                ================================================= */}

            <div className="order-details-info-section">

              <h3>Ship to</h3>

              <div className="order-details-address">

                <strong>
                  {address.name ||
                    address.fullName ||
                    order.customerName ||
                    "—"}
                </strong>

                <p>
                  {address.address ||
                    address.addressLine1 ||
                    "—"}
                </p>

                {address.addressLine2 && (
                  <p>
                    {address.addressLine2}
                  </p>
                )}

                <p>
                  {address.city
                    ? `${address.city}, `
                    : ""}

                  {address.state
                    ? `${address.state} `
                    : ""}

                  {address.pincode ||
                    address.pinCode ||
                    address.zipCode ||
                    ""}
                </p>

                {(address.phone ||
                  address.mobile ||
                  order.phone) && (
                  <p>
                    Phone:{" "}
                    {address.phone ||
                      address.mobile ||
                      order.phone}
                  </p>
                )}

              </div>

            </div>


            {/* =================================================
                PAYMENT METHOD
                ================================================= */}

            <div className="order-details-info-section">

              <h3>Payment Method</h3>

              <p className="order-payment-method">
                {order.paymentMethod || "—"}
              </p>

            </div>



            {/* =================================================
                ORDER SUMMARY
                ================================================= */}

            <div className="order-details-info-section order-summary-section">

              <h3>Order Summary</h3>


              <div className="order-summary-row">

                <span>
                  Item(s) Subtotal:
                </span>

                <span>
                  ₹{subtotal.toFixed(2)}
                </span>

              </div>


              <div className="order-summary-row">

                <span>
                  Shipping charges:
                </span>

                <span>
                  ₹{shippingCharge.toFixed(2)}
                </span>

              </div>


              <div className="order-summary-row">

                <span>
                  Delivery fee:
                </span>

                <span>
                  ₹{deliveryFee.toFixed(2)}
                </span>

              </div>


              {codFee > 0 && (
                <div className="order-summary-row">

                  <span>
                    COD fee:
                  </span>

                  <span>
                    ₹{codFee.toFixed(2)}
                  </span>

                </div>
              )}


              <div className="order-summary-divider" />


              <div className="order-summary-total">

                <strong>
                  Grand Total:
                </strong>

                <strong>
                  ₹{grandTotal.toFixed(2)}
                </strong>

              </div>

            </div>

          </div>


          {/* ===================================================
              CHILD CARD 2
              PRODUCTS
              =================================================== */}

          <div className="order-details-products-card">

            <h1>
                  Delivered
            </h1>
          
            


            {orderItems.length === 0 ? (

              <p className="order-details-no-products">
                No products found for this order.
              </p>

            ) : (

              orderItems.map((item, index) => {

                const itemPrice =
                  getItemPrice(item);

                const quantity =
                  getItemQuantity(item);

                const itemTotal =
                  itemPrice * quantity;

                const image =
                  getItemImage(item);

                const name =
                  getItemName(item);

                const itemKey =
                  item.id ||
                  item.productId ||
                  `${name}-${index}`;

                return (

                  <div
                    className="order-details-product"
                    key={itemKey}
                  >


                    {/* =========================================
                        CLICKABLE IMAGE
                        ========================================= */}

                    <div
                      className="order-details-product-image"
                    >

                      {image ? (

                        <img
                          src={image}
                          alt={name}
                        />

                      ) : (

                        <div className="order-details-no-image">
                          No Image
                        </div>

                      )}

                    </div>


                    {/* =========================================
                        PRODUCT INFORMATION
                        ========================================= */}

                    <div className="order-details-product-info">


                      {/* CLICKABLE PRODUCT NAME */}

                      <div
                        className="order-details-product-name" >
                        {name}
                      </div>

                      <div className="product-details">
                      {/* COLOR */}

                      {item.selectedColor && (
                        <p>
                          <span>
                            Color:
                          </span>{" "}
                          {item.selectedColor}
                        </p>
                      )}


                      {/* SIZE */}

                      {item.selectedSize && (
                        <p>
                          <span>
                            Size:
                          </span>{" "}
                          {item.selectedSize}
                        </p>
                      )}


                      {/* QUANTITY */}

                      <p>
                        <span>
                          Quantity:
                        </span>{" "}
                        {quantity}
                      </p>

                  </div>
                      
                      {/* PRICE */}

                      <div className="order-details-product-price">
                        ₹{itemPrice.toFixed(2)}
                      </div>
                     

                       <button
                                className="buy-again-btn"
                                onClick={() =>
                                  handleBuyAgain(
                                    item
                                  )
                                }
                              >
                                <RefreshCcw
                                  size={16}
                                />
                                Buy it Again
                              </button>                   
                              
                               </div>

                  </div>
                  


                );
              })

            )}

          </div>

        </div>

      </div>

    </div>
    
  );
}

export default OrderDetails;