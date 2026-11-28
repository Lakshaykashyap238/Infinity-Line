import {
  X,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
} from "lucide-react";
import { useEffect, useState } from "react";
import {
  registerUser,
  isValidEmail,
  isValidMobile,
  getPasswordError,
} from "../utils/auth";
import "./SignupPopup.css";

function SignupPopup({ onClose, onLogin, onSuccess }) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    mobile: "",
    password: "",
    confirmPassword: "",
  });

  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleChange = (e) => {
    const { name } = e.target;
    let { value } = e.target;

    // Mobile: digits only, max 10
    if (name === "mobile") {
      value = value.replace(/\D/g, "").slice(0, 10);
    }

    setForm((previous) => ({ ...previous, [name]: value }));
    setError("");
  };

  const validate = () => {
    if (form.fullName.trim().length < 2) {
      return "Please enter your full name.";
    }

    if (!isValidEmail(form.email.trim())) {
      return "Please enter a valid email address.";
    }

    if (!isValidMobile(form.mobile)) {
      return "Please enter a valid 10-digit mobile number.";
    }

    const passwordError = getPasswordError(form.password);

    if (passwordError) {
      return passwordError;
    }

    if (form.password !== form.confirmPassword) {
      return "Passwords do not match.";
    }

    if (!acceptedTerms) {
      return "Please accept the Terms & Conditions.";
    }

    return "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    const validationError = validate();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);
    setError("");

    try {
      // TODO (real project): call your backend signup API here instead.
      const result = await registerUser({
        fullName: form.fullName,
        email: form.email,
        mobile: form.mobile,
        password: form.password,
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      // Account created. The user is NOT logged in yet:
      // the parent opens the Sign In popup so they sign in
      // with the details they just entered.
      onSuccess?.(result.user);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-overlay" onClick={onClose}>
      <div className="signup-popup" onClick={(e) => e.stopPropagation()}>
        {/* Close */}
        <button
          type="button"
          className="signup-close"
          onClick={onClose}
          aria-label="Close"
        >
          <X size={21} />
        </button>

        {/* Header */}
        <div className="signup-header">
          <div className="signup-icon">
            <UserRound size={25} />
          </div>

          <h2>Create Account</h2>

          <p>Join Infinity Line and start shopping</p>
        </div>

        {/* Form */}
        <form className="signup-form" onSubmit={handleSubmit} noValidate>
          {/* Full Name */}
          <div className="signup-field">
            <label htmlFor="signup-name">Full Name</label>

            <div className="signup-input">
              <UserRound size={17} />

              <input
                id="signup-name"
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                value={form.fullName}
                onChange={handleChange}
                autoComplete="name"
                autoFocus
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className="signup-field">
            <label htmlFor="signup-email">Email Address</label>

            <div className="signup-input">
              <Mail size={17} />

              <input
                id="signup-email"
                type="email"
                name="email"
                placeholder="Enter your email"
                value={form.email}
                onChange={handleChange}
                autoComplete="email"
                required
              />
            </div>
          </div>

          {/* Mobile */}
          <div className="signup-field">
            <label htmlFor="signup-mobile">Mobile Number</label>

            <div className="signup-input">
              <Phone size={17} />

              <input
                id="signup-mobile"
                type="tel"
                name="mobile"
                placeholder="Enter your 10-digit mobile number"
                value={form.mobile}
                onChange={handleChange}
                inputMode="numeric"
                autoComplete="tel-national"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="signup-field">
            <label htmlFor="signup-password">Password</label>

            <div className="signup-input">
              <LockKeyhole size={17} />

              <input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="At least 8 characters, letters and numbers"
                value={form.password}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="signup-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="signup-field">
            <label htmlFor="signup-confirm">Confirm Password</label>

            <div className="signup-input">
              <LockKeyhole size={17} />

              <input
                id="signup-confirm"
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                value={form.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="signup-password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                aria-label={
                  showConfirmPassword ? "Hide password" : "Show password"
                }
              >
                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {/* Terms */}
          <label className="signup-terms">
            <input
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                setError("");
              }}
            />

            <span>I agree to the Terms & Conditions</span>
          </label>

          {error && (
            <p className="signup-error" role="alert">
              {error}
            </p>
          )}

          {/* Create Account */}
          <button type="submit" className="signup-button" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        {/* Login */}
        <div className="signup-login">
          <span>Already have an account?</span>

          <button type="button" onClick={onLogin}>
            Sign In
          </button>
        </div>
      </div>
    </div>
  );
}

export default SignupPopup;