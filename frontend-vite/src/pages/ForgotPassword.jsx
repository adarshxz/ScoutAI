import Brand from "../components/Brand";
import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "../lib/supabase";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleReset = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/reset-password` });
      if (resetError) throw resetError;
      setSuccess(true);
    } catch (err) {
      setError(err.message || "Failed to send reset link.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <motion.div className="auth-panel" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Brand />
        <div className="glass-card auth-form">
          {success ? (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} style={{ textAlign: "center" }}>
              <div style={{ width: 64, height: 64, borderRadius: "50%", background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.2)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 24px" }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg>
              </div>
              <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--pine)", marginBottom: 8 }}>Check Your Email</h1>
              <p style={{ fontSize: "0.875rem", color: "var(--foreground-muted)", marginBottom: 24 }}>
                We&apos;ve sent a password reset link to <strong style={{ color: "var(--pine)" }}>{email}</strong>
              </p>
              <Link to="/login" className="btn-secondary" style={{ fontSize: "0.875rem" }}>Back to Sign In</Link>
            </motion.div>
          ) : (
            <>
              <div style={{ textAlign: "center", marginBottom: 32 }}>
                <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--pine)", marginBottom: 8 }}>Reset Password</h1>
                <p style={{ fontSize: "0.875rem", color: "var(--foreground-muted)" }}>Enter your email and we&apos;ll send you a reset link</p>
              </div>

              {error && <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="alert-error" style={{ marginBottom: 24 }}>{error}</motion.div>}

              <form onSubmit={handleReset} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, color: "var(--foreground-muted)", marginBottom: 8 }}>Email Address</label>
                  <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className="input-glass" />
                </div>
                <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", padding: "14px" }}>
                  {loading ? <div className="spinner" /> : "Send Reset Link"}
                </button>
              </form>

              <p style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--foreground-subtle)", marginTop: 24 }}>
                Remember your password?{" "}
                <Link to="/login" style={{ color: "var(--accent-primary)", fontWeight: 500 }}>Sign in</Link>
              </p>
            </>
          )}
        </div>
      </motion.div>
    </div>
  );
}
