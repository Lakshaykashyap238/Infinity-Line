import { X, UserRound, Mail, LockKeyhole, Eye, EyeOff, } from "lucide-react";
import { useEffect, useState } from "react";
import {
  loginUser,
  setCurrentUser,
  isValidEmail,
  isValidMobile,
} from "../utils/auth";
import { useNavigate, useLocation } from "react-router-dom";
import "./SigninPopup.css";

function SigninPopup({ onClose, onSignup, onSuccess, notice }) {
  const [form, setForm] = useState({ identifier: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  
  const navigate= useNavigate();
  const location = useLocation();
  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const identifier = form.identifier.trim();

    if (!isValidEmail(identifier) && !isValidMobile(identifier)) {
      setError("Enter a valid email address or 10-digit mobile number.");
      return;
    }

    if (!form.password) {
      setError("Please enter your password.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // TODO (real project): call your backend login API here instead.
      const result = await loginUser({
        identifier: form.identifier,
        password: form.password,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      // Save who is logged in, then tell the parent popup.
      setCurrentUser(result.user);
      onSuccess?.(result.user);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signin-overlay" onClick={onClose}>
      <div className="signin-popup" onClick={(e) => e.stopPropagation()}>
        {/* Close */}
        <button
          type="button"
          className="signin-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={21} />
        </button>

        {/* Header */}
        <div className="signin-header">
          <div className="signin-icon">
            <UserRound size={25} />
          </div>

          <h2>Sign In</h2>

          <p>Sign in to continue</p>
        </div>

        {/* Form */}
        <form className="signin-form" onSubmit={handleSubmit} noValidate>
          {/* Shown after a new account is created */}
          {notice && (
            <p className="signin-success" role="status">
              {notice}
            </p>
          )}

          {/* Email or Mobile */}
          <div className="signin-field">
            <label htmlFor="signin-identifier">Email or Mobile Number</label>

            <div className="signin-input">
              <Mail size={17} />

              <input
                id="signin-identifier"
                type="text"
                name="identifier"
                placeholder="Enter your email or mobile number"
                value={form.identifier}
                onChange={handleChange}
                autoComplete="username"
                autoFocus
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="signin-field">
            <label htmlFor="signin-password">Password</label>

            <div className="signin-input">
              <LockKeyhole size={17} />

              <input
                id="signin-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                value={form.password}
                onChange={handleChange}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="signin-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
            
          </div>
      <div className="signin-forgot">
  <button
    type="button"
    onClick={() => {
      const currentPage =
        location.pathname + location.search + location.hash;

      onClose();

      navigate("/forgot-password", {
        state: { from: currentPage },
      });
    }}
  >
    Forgot Password?
  </button>
</div>

          {error && (
            <p className="signin-error" role="alert">
              {error}
            </p>
          )}

          <button type="submit" className="signin-button" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        {/* Switch to sign up */}
        <div className="signin-signup">
          <span>New to Infinity Line?</span>

          <button type="button" onClick={onSignup}>
            Create Account
          </button>
        </div>
      </div>
    </div>
  );
}

export default SigninPopup;