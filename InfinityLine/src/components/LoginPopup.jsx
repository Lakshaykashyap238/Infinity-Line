import { X, UserRound, LockKeyhole, Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import SignupPopup from "./SignupPopup";
import "./LoginPopup.css";

function LoginPopup({ onClose }) {
        const [showPassword, setShowPassword] = useState(false);
    const[showSignup, setShowSignup]= useState(false);
    if(showSignup){
        return(
            <SignupPopup
            onClose={onClose}
            onLogin={()=>setShowSignup(false)}/>
        );
    }


    const handleSubmit = (e) => {
        e.preventDefault();

        // Abhi sirf UI login hai
        console.log("Login submitted");
    };

    return (
        <div className="login-overlay" onClick={onClose}>

            <div
                className="login-popup"
                onClick={(e) => e.stopPropagation()}
            >

                {/* Close Button */}
                <button
                    className="login-close"
                    onClick={onClose}
                    aria-label="Close login"
                >
                    <X size={21} />
                </button>


                {/* Header */}
                <div className="login-header">

                    <div className="login-icon">
                        <UserRound size={25} />
                    </div>

                    <h2>User Login</h2>

                    <p>
                        Sign in to continue shopping with Infinity Line
                    </p>

                </div>


                {/* Login Form */}
                <form
                    className="login-form"
                    onSubmit={handleSubmit}
                >

                    {/* Email / Phone */}
                    <div className="login-field">

                        <label>
                            Email or Mobile Number
                        </label>

                        <div className="login-input">

                            <UserRound size={18} />

                            <input
                                type="text"
                                placeholder="Enter email or mobile"
                                required
                            />

                        </div>

                    </div>


                    {/* Password */}
                    <div className="login-field">

                        <div className="password-label">

                            <label>
                                Password
                            </label>

                            <button
                                type="button"
                                className="forgot-password"
                            >
                                Forgot Password?
                            </button>

                        </div>


                        <div className="login-input">

                            <LockKeyhole size={18} />

                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Enter your password"
                                required
                            />

                            <button
                                type="button"
                                className="password-toggle"
                                onClick={() =>
                                    setShowPassword(!showPassword)
                                }
                            >
                                {showPassword
                                    ? <EyeOff size={18} />
                                    : <Eye size={18} />
                                }
                            </button>

                        </div>

                    </div>


                    {/* Remember Me */}
                    <div className="remember-row">

                        <label className="remember-me">

                            <input
                                type="checkbox"
                            />

                            <span>
                                Remember me
                            </span>

                        </label>

                    </div>


                    {/* Login Button */}
                    <button
                        type="submit"
                        className="login-button"
                    >
                        Sign In
                    </button>

                </form>


                {/* Divider */}
                <div className="login-divider">
                    <span>or</span>
                </div>


                {/* Create Account */}
                <div className="create-account">

                    <p>
                        New to Infinity Line?
                    </p>

                    <button type="button"
                    onClick={()=> setShowSignup(true)}>
                        Create your account
                    </button>

                </div>

            </div>

        </div>
    );
}

export default LoginPopup;