import { Link, Navigate } from "react-router-dom";
import {
  Globe,
  Sparkles,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

import "../styles/auth.css";

function Welcome() {
    if (window.matchMedia("(min-width: 651px)").matches) {
        return <Navigate to="/signup" replace />;
    }
  return (
    <main className="welcome-page">

      <div className="welcome-orbit welcome-orbit-one" />
      <div className="welcome-orbit welcome-orbit-two" />

      <div className="welcome-content">

        {/* BRAND */}
        <div className="auth-brand welcome-brand">
          <div className="auth-brand-icon">
            <Globe size={25} />
          </div>

          <span>
            Own<span>Sphere</span>
          </span>
        </div>

        {/* WELCOME CONTENT */}
        <section className="welcome-message">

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

        </section>

        {/* NAVIGATION BUTTONS */}
        <div className="welcome-actions">

          <Link to="/signup" className="welcome-create-btn">
            Create Account
            <ArrowRight size={18} />
          </Link>

          <Link to="/login" className="welcome-login-btn">
            Login
          </Link>

        </div>

        <footer className="welcome-footer">
          © 2026 OwnSphere. Made for everyone.
        </footer>

      </div>

    </main>
  );
}

export default Welcome;