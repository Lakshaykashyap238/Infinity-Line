
import {
  createContext,
  useContext,
  useState,
  useRef,
  useCallback,
} from "react";

import {
  getCurrentUser,
  getAuthToken,
  setCurrentUser,
  clearCurrentUser,
  onAuthChange,
} from "../utils/auth";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      // Restore a session only when both user and token exist
      if (!getAuthToken()) return null;
      return getCurrentUser();
    } catch {
      return null;
    }
  });

  const [authModal, setAuthModal] = useState(null);
  const pendingAction = useRef(null);

  const requireAuth = useCallback(
    (action) => {
      if (user && getAuthToken()) {
        action();
      } else {
        pendingAction.current = action;
        setAuthModal("signin");
      }
    },
    [user],
  );

  const login = (userData) => {
    // SigninPopup has already received and saved the JWT token
    setCurrentUser(userData);
    setUser(userData);
    setAuthModal(null);

    const action = pendingAction.current;
    pendingAction.current = null;

    if (action) action();
  };

  const logout = () => {
    clearCurrentUser();
    setUser(null);
    pendingAction.current = null;
    setAuthModal(null);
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
