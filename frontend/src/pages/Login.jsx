import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

import {
  Globe,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import "../styles/auth.css";

function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
  };

const handleSubmit = async (e) => {
  e.preventDefault();

  const { email, password } = formData;

  if (!email.trim() || !password) {
    setError("Please fill in all fields.");
    return;
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setError("Please enter a valid email address.");
    return;
  }

  if (password.length < 8) {
    setError("Password must contain at least 8 characters.");
    return;
  }

  try {
    setIsSubmitting(true);
    setError("");

    await login(email.trim().toLowerCase(), password);
    navigate("/feed");

  } catch (err) {
    setError(
      err.response?.data?.message ||
        "Unable to login. Please try again."
    );
  } finally {
    setIsSubmitting(false);
  }
};

  return (
    <div className="auth-page">

      {/* LEFT BRANDING SECTION */}

      <section className="auth-brand-section">

        <div className="auth-brand">
          <div className="auth-brand-icon">
            <Globe size={25} />
          </div>

          <span>
            Own<span>Sphere</span>
          </span>
        </div>

        <div className="auth-brand-content">

          <div className="brand-tagline">
            <Sparkles size={15} />
            WELCOME BACK
          </div>

          <h1>
            Your world,
            <br />
            your people,
            <br />
            <span>your space.</span>
          </h1>

          <p>
            Your community is waiting. Pick up where you left
            off and stay connected with the people who matter.
          </p>

          <div className="brand-benefits">

            <div>
              <CheckCircle2 size={18} />
              <span>Catch up with your community</span>
            </div>

            <div>
              <CheckCircle2 size={18} />
              <span>Discover what's happening</span>
            </div>

            <div>
              <CheckCircle2 size={18} />
              <span>Share your latest moments</span>
            </div>

          </div>

        </div>

        <div className="auth-brand-footer">
          © 2026 OwnSphere. Made for everyone.
        </div>

      </section>

      {/* RIGHT LOGIN SECTION */}

      <section className="auth-form-section">

        <div className="auth-form-wrapper">

          {/* MOBILE BRAND */}

          <div className="auth-mobile-brand">
            <div className="auth-brand-icon">
              <Globe size={23} />
            </div>

            <span>
              Own<span>Sphere</span>
            </span>
          </div>

          {/* HEADING */}

          <div className="auth-heading">

            <span className="auth-eyebrow">
              WELCOME BACK
            </span>

            <h2>Sign in to OwnSphere</h2>

            <p>
              Enter your credentials to access your account.
            </p>

          </div>

          <form onSubmit={handleSubmit}>

            {/* EMAIL */}

            <div className="auth-input-group">

              <label htmlFor="email">
                Email address
              </label>

              <div className="auth-input-wrapper">
                <Mail size={18} />

                <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="email"
                />
              </div>

            </div>

            {/* PASSWORD */}

            <div className="auth-input-group">

              <label htmlFor="password">
                Password
              </label>

              <div className="auth-input-wrapper">
                <Lock size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="current-password"
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>

            </div>

            {/* REMEMBER ME */}

            <div className="login-options">

              <label className="remember-me">
                <input
                  id="checkbox"
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />

                <span>Remember me</span>
              </label>

            </div>

            {/* ERROR */}

            {error && (
              <div className="auth-error">
                {error}
              </div>
            )}

            {/* SUBMIT */}

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Signing In..." : "Sign In"}

              {!isSubmitting && <ArrowRight size={18} />}
            </button>

          </form>

          {/* SIGNUP LINK */}

          <div className="auth-switch">
            Don't have an account?
            <Link to="/signup"> Create account</Link>
          </div>

        </div>

      </section>

    </div>
  );
}

export default Login;