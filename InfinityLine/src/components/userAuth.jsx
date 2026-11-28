import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import SigninPopup from "./SigninPopup";
import SignupPopup from "./SignupPopup";

// Renders the sign-in / sign-up popup depending on authModal state.
// authModal is "signin", "signup" or null (managed in AuthContext).
function UserAuth() {
  const { authModal, setAuthModal, closeAuth, login } = useAuth();

  // Message shown on the Sign In popup right after signing up
  const [notice, setNotice] = useState("");

  const handleClose = () => {
    setNotice("");
    closeAuth();
  };

  if (authModal === "signin") {
    return (
      <SigninPopup
        notice={notice}
        onClose={handleClose}
        onSignup={() => {
          setNotice("");
          setAuthModal("signup");
        }}
        onSuccess={(user) => {
          setNotice("");
          login(user);
        }}
      />
    );
  }

  if (authModal === "signup") {
    return (
      <SignupPopup
        onClose={handleClose}
        onLogin={() => {
          setNotice("");
          setAuthModal("signin");
        }}
        // Account created -> go to Sign In (user logs in manually)
        onSuccess={() => {
          setNotice("Account created successfully! Please sign in.");
          setAuthModal("signin");
        }}
      />
    );
  }

  return null;
}

export default UserAuth;