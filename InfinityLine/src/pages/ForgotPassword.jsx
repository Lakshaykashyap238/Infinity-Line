
import { useEffect, useRef, useState } from "react";

import "./ForgotPassword.css";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

const OTP_LENGTH = 6;
const RESEND_SECONDS = 60;

/* ================= API FUNCTIONS ================= */

const apiRequest = async (endpoint, body) => {
  const response = await fetch(`${API_BASE}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });

  let data;

  try {
    data = await response.json();
  } catch {
    throw new Error("Invalid server response. Please try again.");
  }

  if (!response.ok || !data.success) {
    throw new Error(data.message || "Something went wrong.");
  }

  return data;
};

const api = {
  sendOtp: (email) =>
    apiRequest("/auth/forgot-password", { email }),

  verifyOtp: (email, otp) =>
    apiRequest("/auth/verify-otp", { email, otp }),

  resetPassword: (email, resetToken, newPassword) =>
    apiRequest("/auth/reset-password", {
      email,
      resetToken,
      newPassword,
    }),
};

/* ================= ICONS ================= */

const Icon = ({ children, size = 18 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    {children}
  </svg>
);

const Mail = ({ size = 18 }) => (
  <Icon size={size}>
    <rect x="3" y="5" width="18" height="14" rx="2" />
    <path d="M3 7l9 6 9-6" />
  </Icon>
);

const Lock = ({ size = 18 }) => (
  <Icon size={size}>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 018 0v4" />
  </Icon>
);

const Eye = () => (
  <Icon>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z" />
    <circle cx="12" cy="12" r="3" />
  </Icon>
);

const EyeOff = () => (
  <Icon>
    <path d="M17.94 17.94A10.9 10.9 0 0112 20C5 20 1 12 1 12a18.5 18.5 0 015.06-5.94M9.9 4.24A10.9 10.9 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19M1 1l22 22" />
  </Icon>
);

/* ================= OTP INPUT COMPONENT ================= */

function OtpBoxes({ value, onChange, hasError, disabled }) {
  const refs = useRef([]);

  const digits = Array.from(
    { length: OTP_LENGTH },
    (_, index) => value[index] || ""
  );

  const updateOtp = (arr) => {
    onChange(arr.join("").slice(0, OTP_LENGTH));
  };

  const handleChange = (index, e) => {
    const entered = e.target.value.replace(/\D/g, "");

    if (!entered) {
      const next = [...digits];
      next[index] = "";
      updateOtp(next);
      return;
    }

    const next = [...digits];

    entered
      .slice(0, OTP_LENGTH - index)
      .split("")
      .forEach((digit, offset) => {
        next[index + offset] = digit;
      });

    updateOtp(next);

    const nextIndex = Math.min(
      index + entered.length,
      OTP_LENGTH - 1
    );

    refs.current[nextIndex]?.focus();
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace") {
      e.preventDefault();

      const next = [...digits];

      if (next[index]) {
        next[index] = "";
        updateOtp(next);
      } else if (index > 0) {
        next[index - 1] = "";
        updateOtp(next);
        refs.current[index - 1]?.focus();
      }
    }

    if (e.key === "ArrowLeft" && index > 0) {
      refs.current[index - 1]?.focus();
    }

    if (e.key === "ArrowRight" && index < OTP_LENGTH - 1) {
      refs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();

    const pasted = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, OTP_LENGTH);

    if (!pasted) return;

    onChange(pasted);

    refs.current[
      Math.min(pasted.length, OTP_LENGTH - 1)
    ]?.focus();
  };

  return (
    <div
      className="forgot-otp-boxes"
      onPaste={handlePaste}
    >
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(el) => {
            refs.current[index] = el;
          }}
          className={`otp-input ${digit ? "filled" : ""} ${
            hasError ? "error" : ""
          }`}
          type="text"
          inputMode="numeric"
          autoComplete={
            index === 0 ? "one-time-code" : "off"
          }
          maxLength={OTP_LENGTH}
          value={digit}
          disabled={disabled}
          onChange={(e) => handleChange(index, e)}
          onKeyDown={(e) => handleKeyDown(index, e)}
          onFocus={(e) => e.target.select()}
          aria-label={`OTP digit ${index + 1}`}
        />
      ))}
    </div>
  );
}

/* ================= MAIN COMPONENT ================= */

export default function ForgotPassword({ onBackToLogin }) {
  const [step, setStep] = useState(1);

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  const [resetToken, setResetToken] = useState("");

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);

  const [done, setDone] = useState(false);
  const [timer, setTimer] = useState(0);

  /* ================= RESEND TIMER ================= */

  useEffect(() => {
    if (timer <= 0) return;

    const timeout = setTimeout(() => {
      setTimer((previous) => previous - 1);
    }, 1000);

    return () => clearTimeout(timeout);
  }, [timer]);

  const formatTime = (seconds) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(
      remainingSeconds
    ).padStart(2, "0")}`;
  };

  /* ================= BACK BUTTON ================= */

  const handleBack = () => {
    setError("");

    if (loading || resendLoading) return;

    if (done) {
      onBackToLogin?.();
      return;
    }

    if (step === 2) {
      setOtp("");
    }

    if (step === 3) {
      setPassword("");
      setConfirm("");
    }

    setStep((previous) => previous - 1);
  };

  /* ================= STEP 1: SEND OTP ================= */

  const handleSendOtp = async (e) => {
    e.preventDefault();
    setError("");

    const normalizedEmail = email.trim().toLowerCase();

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      await api.sendOtp(normalizedEmail);

      setEmail(normalizedEmail);
      setOtp("");
      setResetToken("");

      setTimer(RESEND_SECONDS);
      setStep(2);
    } catch (err) {
      setError(
        err.message || "Could not send OTP. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ================= STEP 2: VERIFY OTP ================= */

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setError("");

    if (otp.length !== OTP_LENGTH) {
      setError("Please enter the complete 6-digit OTP.");
      return;
    }

    try {
      setLoading(true);

      const response = await api.verifyOtp(email, otp);

      if (!response.resetToken) {
        throw new Error(
          "Reset token was not received from server."
        );
      }

      setResetToken(response.resetToken);
      setStep(3);
    } catch (err) {
      setError(err.message || "Invalid or expired OTP.");
    } finally {
      setLoading(false);
    }
  };

  /* ================= RESEND OTP ================= */

  const handleResend = async () => {
    if (timer > 0 || resendLoading || loading) return;

    setError("");

    try {
      setResendLoading(true);

      await api.sendOtp(email);

      setOtp("");
      setResetToken("");

      setTimer(RESEND_SECONDS);
    } catch (err) {
      setError(err.message || "Could not resend OTP.");
    } finally {
      setResendLoading(false);
    }
  };

  /* ================= STEP 3: RESET PASSWORD ================= */


const handleReset = async (e) => {
  e.preventDefault();
  setError("");

  if (
    password.length < 8 ||
    !/[A-Za-z]/.test(password) ||
    !/\d/.test(password)
  ) {
    setError(
      "Password must contain at least 8 characters, a letter and a number."
    );
    return;
  }

  if (password !== confirm) {
    setError("Passwords do not match.");
    return;
  }

  if (!resetToken) {
    setError("Please verify your OTP first.");
    return;
  }

  try {
    setLoading(true);

    await api.resetPassword(email, resetToken, password);

    setDone(true);

    setPassword("");
    setConfirm("");
    setOtp("");
    setResetToken("");
    setError("");

  } catch (err) {
    setError(
      err.message || "Could not reset password."
    );
  } finally {
    setLoading(false);
  }
};

  /* ================= HEADINGS ================= */

  const headings = {
    1: {
      title: "Forgot Password",
      text: "Enter your registered email address. We'll send you an OTP to verify your account.",
    },

    2: {
      title: "Verify OTP",
      text: `We've sent a 6-digit code to ${email}`,
    },

    3: {
      title: "Create New Password",
      text: "Enter your new password below.",
    },
  };

  const current = done
    ? {
        title: "Password Changed",
        text: "Your password has been reset successfully. You can now sign in.",
      }
    : headings[step];

  /* ================= JSX ================= */

  return (
    <div className="forgot-page">
      <div className="forgot-card">

        {/* HEADING */}

        <div className="forgot-heading">
          <h2>{current.title}</h2>
          <p>{current.text}</p>
        </div>

        {/* BACK BUTTON */}

        {!done && step !== 1 && (
          <button
            type="button"
            className="forgot-back"
            onClick={handleBack}
            disabled={loading || resendLoading}
          >
            Back
          </button>
        )}

        {/* STEP 1: EMAIL */}

        {!done && step === 1 && (
          <form onSubmit={handleSendOtp} noValidate>
            <label htmlFor="forgot-email">
              Email address
            </label>

            <div className="forgot-input">
              <Mail size={18} />

              <input
                id="forgot-email"
                type="email"
                placeholder="Enter your email address"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setError("");
                }}
                autoComplete="email"
                autoFocus
                required
              />
            </div>

            <button
              className="forgot-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Sending..." : "Send OTP"}
            </button>
          </form>
        )}

        {/* STEP 2: OTP */}

        {!done && step === 2 && (
          <form onSubmit={handleVerifyOtp}>
            <label className="forgot-otp-label">
              Enter 6-digit OTP
            </label>

            <OtpBoxes
              value={otp}
              onChange={(value) => {
                setOtp(value);
                setError("");
              }}
              hasError={!!error}
              disabled={loading}
            />

            <button
              className="forgot-submit"
              type="submit"
              disabled={loading || otp.length !== OTP_LENGTH}
            >
              {loading ? "Verifying..." : "Verify OTP"}
            </button>

            <div className="forgot-resend">
              Didn't receive the code?{" "}

              <button
                type="button"
                onClick={handleResend}
                disabled={
                  timer > 0 || resendLoading || loading
                }
              >
                {resendLoading ? "Sending..." : "Resend OTP"}
              </button>

              {timer > 0 && (
                <span className="forgot-timer">
                  {formatTime(timer)}
                </span>
              )}
            </div>
          </form>
        )}

        {/* STEP 3: NEW PASSWORD */}

        {!done && step === 3 && (
          <form onSubmit={handleReset} noValidate>
            <label htmlFor="forgot-password">
              New password
            </label>

            <div className="forgot-input">
              <Lock size={18} />

              <input
                id="forgot-password"
                type={showPassword ? "text" : "password"}
                placeholder="At least 8 characters (letters + numbers)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                autoFocus
                required
              />

              <button
                type="button"
                className="forgot-eye"
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? <EyeOff /> : <Eye />}
              </button>
            </div>

            <label htmlFor="forgot-confirm">
              Confirm password
            </label>

            <div className="forgot-input">
              <Lock size={18} />

              <input
                id="forgot-confirm"
                type={showConfirm ? "text" : "password"}
                placeholder="Re-enter password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="forgot-eye"
                onClick={() =>
                  setShowConfirm((previous) => !previous)
                }
                aria-label={
                  showConfirm ? "Hide password" : "Show password"
                }
              >
                {showConfirm ? <EyeOff /> : <Eye />}
              </button>
            </div>

            <button
              className="forgot-submit"
              type="submit"
              disabled={loading}
            >
              {loading ? "Saving..." : "Reset Password"}
            </button>
          </form>
        )}

        {/* SUCCESS */}

        {done && (
          <button
            className="forgot-submit"
            type="button"
            onClick={() => onBackToLogin?.()}
          >
            Back to Sign In
          </button>
        )}

        {/* ERROR MESSAGE */}

        {error && (
          <p className="forgot-error" role="alert">
            {error}
          </p>
        )}

      </div>
    </div>
  );
}
