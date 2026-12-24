import { useEffect, useState } from "react";
import {
  Globe,
  User,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  CheckCircle2,
} from "lucide-react";

import api from "../services/api";
import "../styles/auth.css";

function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // OTP states
  const [showOtpModal, setShowOtpModal] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpEmail, setOtpEmail] = useState("");
  const [otpError, setOtpError] = useState("");
  const [otpMessage, setOtpMessage] = useState("");
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [isResendingOtp, setIsResendingOtp] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  const [isEmailVerified, setIsEmailVerified] = useState(false);

  // Resend OTP countdown
  useEffect(() => {
    if (!showOtpModal || resendCooldown <= 0) return;

    const timer = setTimeout(() => {
      setResendCooldown((prev) => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [showOtpModal, resendCooldown]);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });

    setError("");
    setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { name, username, email, password, confirmPassword } = formData;

    // Validate required fields
    if (
      !name.trim() ||
      !username.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setError("Please fill in all fields.");
      return;
    }

    // Validate email
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    // Validate password
    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    // Confirm password
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();

    try {
      setIsSubmitting(true);
      setError("");
      setSuccess("");

      // Create account
      const response = await api.post("/auth/signup", {
        name: name.trim(),
        username: username.trim(),
        email: normalizedEmail,
        password,
      });

      // Preserve the registered email for OTP verification
      setOtpEmail(normalizedEmail);
      setOtp("");
      setOtpError("");
      setOtpMessage("");
      setResendCooldown(60);

      // Reset signup form
      setFormData({
        name: "",
        username: "",
        email: "",
        password: "",
        confirmPassword: "",
      });

      // Open OTP modal
      setShowOtpModal(true);

      setSuccess(
        response.data.message || "Account created successfully!"
      );

      // Send OTP
      try {
        await api.post("/auth/send-otp", {
          email: normalizedEmail,
        });

        setOtpMessage(
          "A verification code has been sent to the OwnSphere verification inbox."
        );
      } catch (otpErr) {
        setOtpError(
          otpErr.response?.data?.message ||
            "Your account was created, but OTP delivery failed. Please try again after the cooldown."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // Verify OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      setOtpError("Please enter a valid 6-digit OTP.");
      return;
    }

    try {
      setIsVerifyingOtp(true);
      setOtpError("");
      setOtpMessage("");

      const response = await api.post("/auth/verify-otp", {
        email: otpEmail,
        otp: otp.trim(),
      });

      setShowOtpModal(false);
      setOtp("");
      setResendCooldown(0);
      setIsEmailVerified(true);
    } catch (err) {
      setOtpError(
        err.response?.data?.message ||
          "Unable to verify OTP. Please try again."
      );
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || isResendingOtp) return;

    try {
      setIsResendingOtp(true);
      setOtpError("");
      setOtpMessage("");

      const response = await api.post("/auth/send-otp", {
        email: otpEmail,
      });

      setResendCooldown(60);

      setOtpMessage(
        response.data.message || "A new verification code has been sent."
      );
    } catch (err) {
      setOtpError(
        err.response?.data?.message ||
          "Unable to resend OTP. Please try again."
      );

      if (err.response?.status === 429) {
        setResendCooldown(60);
      }
    } finally {
      setIsResendingOtp(false);
    }
  };

  if (isEmailVerified) {
  return (
    <main className="verification-success-page">
      <div className="verification-success-card">

        <div className="verification-success-icon">
          <CheckCircle2 size={42} />
        </div>

        <span className="auth-eyebrow">
          EMAIL VERIFIED
        </span>

        <h1>Your account is verified!</h1>

        <p>
          You're all set. Welcome to OwnSphere!
          Your space is ready for you.
        </p>

        <a href="/login" className="verification-continue-btn">
          Continue to Login
          <ArrowRight size={18} />
        </a>

        <span className="verification-footer">
          Welcome to your world. Welcome to OwnSphere.
        </span>

      </div>
    </main>
  );
}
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
            YOUR SPACE. YOUR PEOPLE.
          </div>

          <h1>
            A world of
            <br />
            connections,
            <br />
            <span>made personal.</span>
          </h1>

          <p>
            Discover people, share your thoughts and create
            meaningful connections in a space that belongs to you.
          </p>

          <div className="brand-benefits">

            <div>
              <CheckCircle2 size={18} />
              <span>Connect with like-minded people</span>
            </div>

            <div>
              <CheckCircle2 size={18} />
              <span>Share moments that matter</span>
            </div>

            <div>
              <CheckCircle2 size={18} />
              <span>Be yourself, always</span>
            </div>

          </div>

        </div>

        <div className="auth-brand-footer">
          © 2026 OwnSphere. Made for everyone.
        </div>

      </section>

      {/* RIGHT SIGNUP SECTION */}

      <section className="auth-form-section">

        <div className="auth-form-wrapper">

          <div className="auth-mobile-brand">
            <div className="auth-brand-icon">
              <Globe size={23} />
            </div>

            <span>
              Own<span>Sphere</span>
            </span>
          </div>

          <div className="auth-heading">

            <span className="auth-eyebrow">
              GET STARTED TODAY
            </span>

            <h2>Create your account</h2>

            <p>
              Join OwnSphere and make your space your own.
            </p>

          </div>

          <form onSubmit={handleSubmit}>

            {/* FULL NAME */}

            <div className="auth-input-group">

              <label htmlFor="name">Full Name</label>

              <div className="auth-input-wrapper">
                <User size={18} />

                <input
                  type="text"
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  autoComplete="name"
                />
              </div>

            </div>

            {/* USERNAME */}

            <div className="auth-input-group">

              <label htmlFor="username">Username</label>

              <div className="auth-input-wrapper">
                <User size={18} />

                <input
                  type="text"
                  id="username"
                  name="username"
                  placeholder="Choose a username"
                  value={formData.username}
                  onChange={handleChange}
                  autoComplete="username"
                />
              </div>

            </div>

            {/* EMAIL */}

            <div className="auth-input-group">

              <label htmlFor="email">Email address</label>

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

              <label htmlFor="password">Password</label>

              <div className="auth-input-wrapper">
                <Lock size={18} />

                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>

              </div>

              <span className="auth-input-hint">
                Use at least 8 characters.
              </span>

            </div>

            {/* CONFIRM PASSWORD */}

            <div className="auth-input-group">

              <label htmlFor="confirmPassword">
                Confirm password
              </label>

              <div className="auth-input-wrapper">
                <Lock size={18} />

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  name="confirmPassword"
                  placeholder="Enter your password again"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  autoComplete="new-password"
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>

              </div>

            </div>

            {/* ERROR MESSAGE */}

            {error && (
              <div className="auth-error" role="alert">
                {error}
              </div>
            )}

            {/* SUCCESS MESSAGE */}

            {success && (
              <div className="auth-success" role="status">
                {success}
              </div>
            )}

            {/* TERMS */}

            <p className="auth-terms">
              By creating an account, you agree to our
              <a href="#terms"> Terms of Service </a>
              and
              <a href="#privacy"> Privacy Policy.</a>
            </p>

            {/* SUBMIT */}

            <button
              type="submit"
              className="auth-submit-btn"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating Account..." : "Create Account"}

              {!isSubmitting && <ArrowRight size={18} />}
            </button>

          </form>

          <div className="auth-switch">
            Already have an account?
            <a href="/login"> Sign in</a>
          </div>

        </div>

      </section>

      {/* OTP VERIFICATION MODAL */}

      {showOtpModal && (
        <div className="otp-modal-overlay">

          <section
            className="otp-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="otp-modal-title"
          >

            <div className="otp-modal-icon">
              <Mail size={25} />
            </div>

            <span className="auth-eyebrow">
              EMAIL VERIFICATION
            </span>

            <h2 id="otp-modal-title">
              Verify your account
            </h2>

            <p>
              Enter the 6-digit verification code sent to the
              OwnSphere verification inbox.
            </p>

            <form onSubmit={handleVerifyOtp}>

              <div className="auth-input-group">

                <label htmlFor="signup-otp">
                  Verification code
                </label>

                <input
                  id="signup-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => {
                    setOtp(
                      e.target.value.replace(/\D/g, "").slice(0, 6)
                    );
                    setOtpError("");
                  }}
                />

              </div>

              {otpError && (
                <div className="auth-error" role="alert">
                  {otpError}
                </div>
              )}

              {otpMessage && (
                <div className="auth-success" role="status">
                  {otpMessage}
                </div>
              )}

              <button
                type="submit"
                className="auth-submit-btn"
                disabled={isVerifyingOtp}
              >
                {isVerifyingOtp ? "Verifying..." : "Verify OTP"}

                {!isVerifyingOtp && <ArrowRight size={18} />}
              </button>

            </form>

            <div className="otp-resend">
              Didn't receive the code?

              <button
                type="button"
                disabled={resendCooldown > 0 || isResendingOtp}
                onClick={handleResendOtp}
              >
                {isResendingOtp
                  ? "Sending..."
                  : resendCooldown > 0
                    ? `Resend in ${resendCooldown}s`
                    : "Resend OTP"}
              </button>
            </div>

            <p className="otp-modal-note">
              The verification code expires in 5 minutes.
            </p>

          </section>

        </div>
      )}

    </div>
  );
}

export default Signup;