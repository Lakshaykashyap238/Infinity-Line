import "./OrderTracker.css";

const STEPS = [
  { key: "placed", label: "Order Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "shipped", label: "Shipped" },
  { key: "out_for_delivery", label: "Out for Delivery" },
  { key: "delivered", label: "Delivered" },
];

// Turns "Out for Delivery", "out-for-delivery" etc. into "out_for_delivery"
const normalize = (status = "") =>
  String(status).trim().toLowerCase().replace(/[\s-]+/g, "_");

/*
  Props:
    status       - "placed" | "confirmed" | "shipped" | "out_for_delivery" | "delivered" | "cancelled"
    courierName  - optional, e.g. "Delhivery"
    trackingId   - optional, e.g. "DL123456789"
    trackingUrl  - optional, courier tracking page link
    expectedDate - optional, e.g. "25 Oct 2026"
*/
export default function OrderTracker({
  status,
  courierName,
  trackingId,
  trackingUrl,
  expectedDate,
}) {
  const current = normalize(status);

  if (current === "cancelled") {
    return (
      <div className="tracker-box">
        <p className="tracker-cancelled">This order has been cancelled.</p>
      </div>
    );
  }

  let currentIndex = STEPS.findIndex((s) => s.key === current);
  if (currentIndex === -1) currentIndex = 0;

  return (
    <div className="tracker-box">
      <h3 className="tracker-title">Track Your Order</h3>

      <ol className="tracker-steps">
        {STEPS.map((step, index) => {
          let state = "pending";
          if (index < currentIndex) state = "done";
          else if (index === currentIndex) state = "current";

          return (
            <li key={step.key} className={`tracker-step ${state}`}>
              <span className="tracker-dot">{state === "done" ? "✓" : ""}</span>
              <span className="tracker-label">{step.label}</span>
            </li>
          );
        })}
      </ol>

      {(courierName || trackingId || expectedDate) && (
        <div className="tracker-info">
          {courierName && (
            <p>
              <strong>Courier:</strong> {courierName}
            </p>
          )}
          {trackingId && (
            <p>
              <strong>Tracking ID:</strong> {trackingId}
            </p>
          )}
          {expectedDate && (
            <p>
              <strong>Expected delivery:</strong> {expectedDate}
            </p>
          )}
          {trackingUrl && (
            <a
              className="tracker-link"
              href={trackingUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              Track on courier website
            </a>
          )}
        </div>
      )}
    </div>
  );
}