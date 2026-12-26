
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
} from "lucide-react";

import "./adminLogin.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/admin/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim().toLowerCase(),
            password,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.message || "Unable to login. Please try again."
        );
      }

      if (data.user?.role !== "admin" || !data.token) {
        throw new Error(
          "Invalid admin authentication response."
        );
      }

      localStorage.setItem(
        "infinityLineAdminToken",
        data.token
      );

      localStorage.setItem(
        "infinityLineAdminUser",
        JSON.stringify(data.user)
      );

      navigate("/admin/dashboard", {
        replace: true,
      });
    } catch (error) {
      setError(
        error.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">
      <div className="admin-login-card">

        {/* BRAND */}
        <div className="admin-login-brand">
          <h1>INFINITY LINE</h1>
          <span>ADMINISTRATION</span>
        </div>

        {/* HEADING */}
        <div className="admin-login-heading">
          <div className="admin-login-icon">
            <LockKeyhole size={25} />
          </div>

          <h2>Admin Login</h2>

          <p>
            Sign in to access your administration dashboard.
          </p>
        </div>

        {/* LOGIN FORM */}
        <form
          className="admin-login-form"
          onSubmit={handleSubmit}
        >

          {/* EMAIL */}
          <div className="admin-login-field">
            <label htmlFor="admin-email">
              Email Address
            </label>

            <div className="admin-login-input">
              <Mail size={19} />

              <input
                id="admin-email"
                type="email"
                placeholder="Enter admin email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="username"
                required
              />
            </div>
          </div>

          {/* PASSWORD */}
          <div className="admin-login-field">
            <label htmlFor="admin-password">
              Password
            </label>

            <div className="admin-login-input">
              <LockKeyhole size={19} />

              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter admin password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="admin-password-toggle"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? (
                  <EyeOff size={19} />
                ) : (
                  <Eye size={19} />
                )}
              </button>
            </div>
          </div>

          {/* ERROR */}
          {error && (
            <div
              className="admin-login-error"
              role="alert"
            >
              {error}
            </div>
          )}

          {/* SUBMIT */}
          <button
            type="submit"
            className="admin-login-submit"
            disabled={loading}
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>

        </form>

        {/* FOOTER */}
        <div className="admin-login-footer">
          Authorized personnel only
        </div>

      </div>
    </div>
  );
}

export default AdminLogin;
