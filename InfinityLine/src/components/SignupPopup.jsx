import { X, UserRound, Mail, Phone, LockKeyhole, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import "./SignupPopup.css";

function SignupPopup({ onClose, onLogin, onSuccess }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();

    const data = Object.fromEntries(new FormData(e.target));

    if (data.password !== data.confirmPassword) {
      alert("Passwords do not match");
      return;
    }

    // TODO: call your signup API here before calling onSuccess.
    onSuccess({
      name: data.fullName,
      email: data.email,
      mobile: data.mobile,
    });
  };

  return (
    <div className="signup-overlay" onClick={onClose}>
      <div className="signup-popup" onClick={(e) => e.stopPropagation()}>
        {/* Close */}
        <button className="signup-close" onClick={onClose} aria-label="Close">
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
        <form className="signup-form" onSubmit={handleSubmit}>
          {/* Full Name */}
          <div className="signup-field">
            <label>Full Name</label>

            <div className="signup-input">
              <UserRound size={17} />

              <input
                type="text"
                name="fullName"
                placeholder="Enter your full name"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div className="signup-field">
            <label>Email Address</label>

            <div className="signup-input">
              <Mail size={17} />

              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                required
              />
            </div>
          </div>

          {/* Mobile */}
          <div className="signup-field">
            <label>Mobile Number</label>

            <div className="signup-input">
              <Phone size={17} />

              <input
                type="tel"
                name="mobile"
                placeholder="Enter your mobile number"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div className="signup-field">
            <label>Password</label>

            <div className="signup-input">
              <LockKeyhole size={17} />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create a password"
                minLength={8}
                required
              />

              <button
                type="button"
                className="signup-password-toggle"
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {/* Confirm Password */}
          <div className="signup-field">
            <label>Confirm Password</label>

            <div className="signup-input">
              <LockKeyhole size={17} />

              <input
                type={showConfirmPassword ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm your password"
                minLength={8}
                required
              />

              <button
                type="button"
                className="signup-password-toggle"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {/* Terms */}
          <label className="signup-terms">
            <input type="checkbox" required />

            <span>I agree to the Terms & Conditions</span>
          </label>

          {/* Create Account */}
          <button type="submit" className="signup-button">
            Create Account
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