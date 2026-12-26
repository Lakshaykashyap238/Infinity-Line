
 // src/utils/auth.js

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const SESSION_KEY = "infinityLineUser";
const TOKEN_KEY = "infinityLineToken";
const AUTH_EVENT = "infinityline-auth";
const DEVICE_KEY = "infinityLineDeviceId";





// device identification //
export const getDeviceId = () => {
  try {
    let deviceId = localStorage.getItem(DEVICE_KEY);

    if (!deviceId) {
      if (!globalThis.crypto?.randomUUID) {
        throw new Error("Secure device identification is unavailable.");
      }

      deviceId = globalThis.crypto.randomUUID();

      localStorage.setItem(DEVICE_KEY, deviceId);
    }

    return deviceId;
  } catch (error) {
    console.error("Device identification error:", error);
    throw error;
  }
};
// -----------------------------------------
// VALIDATION
// -----------------------------------------

export const normalizeEmail = (email) =>
  String(email || "").trim().toLowerCase();

export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);

export const isValidMobile = (mobile) =>
  /^[6-9]\d{9}$/.test(mobile);

export const getPasswordError = (password) => {
  if (password.length < 8) {
    return "Password must be at least 8 characters.";
  }

  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) {
    return "Password must contain at least one letter and one number.";
  }

  return "";
};

// -----------------------------------------
// SESSION HELPERS
// -----------------------------------------

const toPublicUser = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  mobile: user.mobile,
});

const notifyAuthChange = () => {
  window.dispatchEvent(new Event(AUTH_EVENT));
};

const readJSON = (key, fallback = null) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

export const getCurrentUser = () =>
  readJSON(SESSION_KEY, null);

export const getAuthToken = () =>
  localStorage.getItem(TOKEN_KEY);

export const setCurrentUser = (user) => {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify(toPublicUser(user))
  );

  notifyAuthChange();
};

export const clearCurrentUser = () => {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(TOKEN_KEY);
  notifyAuthChange();
};

export const onAuthChange = (callback) => {
  window.addEventListener(AUTH_EVENT, callback);

  return () =>
    window.removeEventListener(AUTH_EVENT, callback);
};

// -----------------------------------------
// API RESPONSE HELPER
// -----------------------------------------

const readApiResponse = async (response) => {
  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid response from server. Please try again.");
  }

  if (!response.ok || !data.success) {
    throw new Error(
      data.message || "Something went wrong. Please try again."
    );
  }

  return data;
};

// -----------------------------------------
// REGISTER
// -----------------------------------------

export async function registerUser({
  fullName,
  email,
  mobile,
  password,
}) {
  try {
    const response = await fetch(
      `${API_BASE_URL}/auth/register`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: String(fullName || "").trim(),
          email: normalizeEmail(email),
          mobile: String(mobile || "").replace(/\D/g, ""),
          password,
        }),
      }
    );

    const data = await readApiResponse(response);

    return {
      ok: true,
      user: toPublicUser(data.user),
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof TypeError
          ? "Cannot connect to the server. Please try again."
          : error.message,
    };
  }
}

// -----------------------------------------
// LOGIN
// identifier = email OR mobile number
// -----------------------------------------

export async function loginUser({ identifier, password }) {
  try {
    const value = String(identifier || "").trim();
 
    const deviceId = getDeviceId();


    const response = await fetch(
      `${API_BASE_URL}/auth/login`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          identifier: value.includes("@")
            ? normalizeEmail(value)
            : value.replace(/\D/g, ""),
          password,
          deviceId,
        }),
      }
    );

    const data = await readApiResponse(response);

    if (!data.token || !data.user) {
      return {
        ok: false,
        error: "Server did not return valid login details.",
      };
    }

    localStorage.setItem(TOKEN_KEY, data.token);

    return {
      ok: true,
      user: toPublicUser(data.user),
    };
  } catch (error) {
    return {
      ok: false,
      error:
        error instanceof TypeError
          ? "Cannot connect to the server. Please try again."
          : error.message,
    };
  }
}
