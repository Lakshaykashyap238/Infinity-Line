import { useAuth } from "../context/AuthContext";
import SigninPopup from "./SigninPopup";
import SignupPopup from "./SignupPopup";

// Renders the sign-in / sign-up popup depending on authModal state.
// authModal is "signin", "signup" or null (managed in AuthContext).
function UserAuth() {
  const { authModal, setAuthModal, closeAuth, login } = useAuth();

  if (authModal === "signin") {
    return (
      <SigninPopup
        onClose={closeAuth}
        onSignup={() => setAuthModal("signup")}
        onSuccess={login}
      />
    );
  }

  if (authModal === "signup") {
    return (
      <SignupPopup
        onClose={closeAuth}
        onLogin={() => setAuthModal("signin")}
        onSuccess={login}
      />
    );
  }

  return null;
}

export default UserAuth;