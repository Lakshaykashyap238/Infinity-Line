import { createContext, useContext, useState, useRef, useCallback } from "react";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  // Which popup is open: null | "signin" | "signup"
  const [authModal, setAuthModal] = useState(null);

  // The action to run after a successful login (e.g. go to checkout)
  const pendingAction = useRef(null);

  // Run `action` now if signed in, otherwise open the sign-in popup
  // and run it after login succeeds.
  const requireAuth = useCallback(
    (action) => {
      if (user) {
        action();
      } else {
        pendingAction.current = action;
        setAuthModal("signin");
      }
    },
    [user],
  );

  const login = (userData) => {
    setUser(userData);

    try {
      localStorage.setItem("user", JSON.stringify(userData));
    } catch {
      // storage unavailable; user stays signed in for this session only
    }

    setAuthModal(null);

    const action = pendingAction.current;
    pendingAction.current = null;
    if (action) action();
  };

  const logout = () => {
    setUser(null);

    try {
      localStorage.removeItem("user");
    } catch {
      // ignore
    }
  };

  const closeAuth = () => {
    pendingAction.current = null;
    setAuthModal(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        requireAuth,
        authModal,
        setAuthModal,
        closeAuth,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);