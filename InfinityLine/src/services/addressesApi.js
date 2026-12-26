
import { getAuthToken } from "../utils/auth";

const API_BASE_URL = `${import.meta.env.VITE_API_URL || "http://localhost:5000/api"}/addresses`;
// Common API request handler
const addressRequest = async (endpoint = "", options = {}) => {
  const token = getAuthToken();

  if (!token) {
    throw new Error("Please login to manage your addresses.");
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers: {
      Authorization: `Bearer ${token}`,
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.message || "Address request failed.");
  }

  return data;
};

// Fetch all saved addresses
export const getAddresses = () => {
  return addressRequest();
};

// Add a new address
export const addAddress = (addressData) => {
  return addressRequest("", {
    method: "POST",
    body: JSON.stringify(addressData),
  });
};

// Update an existing address
export const updateAddress = (addressId, addressData) => {
  return addressRequest(`/${addressId}`, {
    method: "PATCH",
    body: JSON.stringify(addressData),
  });
};

// Delete an address
export const deleteAddress = (addressId) => {
  return addressRequest(`/${addressId}`, {
    method: "DELETE",
  });
};
