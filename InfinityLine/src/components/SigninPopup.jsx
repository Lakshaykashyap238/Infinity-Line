import { X, UserRound, Mail, LockKeyhole, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import "./SigninPopup.css";

function SigninPopup({ onClose, onSignup, onSuccess }) {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");

    const data = Object.fromEntries(new FormData(e.target));

    // TODO: replace with your real login API call.
    // For now any email + password is accepted (frontend only).
    // Example:
    // const res = await fetch("/api/login", { method: "POST", ... });
    // if (!res.ok) { setError("Invalid email or password"); return; }

    onSuccess({ email: data.email });
  };

  return (
    <div className="signin-overlay" onClick={onClose}>
      <div className="signin-popup" onClick={(e) => e.stopPropagation()}>
        {/* Close */}
        <button className="signin-close" onClick={onClose} aria-label="Close">
          <X size={21} />
        </button>

        {/* Header */}
        <div className="signin-header">
          <div className="signin-icon">
            <UserRound size={25} />
          </div>
          <h2>Sign In</h2>
          <p>Sign in to continue to checkout</p>
        </div>

        {/* Form */}
        <form className="signin-form" onSubmit={handleSubmit}>
          {/* Email */}
          <div className="signin-field">
            <label>Email Address</label>
            <div className="signin-input">
              <Mail size={17} />
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="signin-field">
            <label>Password</label>
            <div className="signin-input">
              <LockKeyhole size={17} />
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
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

          {error && <p className="signin-error">{error}</p>}

          <button type="submit" className="signin-button">
            Sign In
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