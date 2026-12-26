
const API_BASE_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/orders`;

// =========================
// AUTH HEADERS
// =========================

const getAuthHeaders = () => {
  const token = localStorage.getItem("infinityLineToken");

  if (!token) {
    throw new Error("Please login to continue.");
  }

  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

// =========================
// API RESPONSE HANDLER
// =========================

const handleResponse = async (response) => {
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.message || "Something went wrong. Please try again."
    );
  }

  return data;
};

// =========================
// CREATE ORDER
// POST /api/orders
// =========================

export const createOrder = async (orderData) => {
  const response = await fetch(API_BASE_URL, {
    method: "POST",
    headers: getAuthHeaders(),
    body: JSON.stringify(orderData),
  });

  return handleResponse(response);
};

// =========================
// GET ALL USER ORDERS
// GET /api/orders
// =========================

export const getOrders = async () => {
  const response = await fetch(API_BASE_URL, {
    method: "GET",
    headers: getAuthHeaders(),
  });

  return handleResponse(response);
};

// =========================
// GET SINGLE ORDER
// GET /api/orders/:orderId
// =========================

export const getOrderById = async (orderId) => {
  const response = await fetch(
    `${API_BASE_URL}/${encodeURIComponent(orderId)}`,
    {
      method: "GET",
      headers: getAuthHeaders(),
    }
  );

  return handleResponse(response);
};

// =========================
// CANCEL ORDER
// PATCH /api/orders/:orderId/cancel
// =========================

export const cancelOrder = async (orderId, reason = "") => {
  const response = await fetch(
    `${API_BASE_URL}/${encodeURIComponent(orderId)}/cancel`,
    {
      method: "PATCH",
      headers: getAuthHeaders(),
      body: JSON.stringify({ reason }),
    }
  );

  return handleResponse(response);
};
