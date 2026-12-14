import Brand from "../components/Brand";
import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "../lib/supabase";

export default function ResetPassword() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [ready, setReady] = useState(null);

  useEffect(() => {
    let active = true;
    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      if (error || !data.session || /(?:#|&|[?])error=/.test(location.href)) {
        setReady(false);
        setError("This link is invalid or expired. Request a new password reset.");
        return;
      }
      setReady(true);
    });
    return () => { active = false; };
  }, []);

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    setLoading(true);
    try {
      const { error: updateError } = await supabase.auth.updateUser({ password });
      if (updateError) throw updateError;
      const { error: signOutError } = await supabase.auth.signOut({ scope: "local" });
      if (signOutError) throw signOutError;
      navigate("/login?message=password-reset-success", { replace: true });
    } catch (err) {
      setError(err.message || "Failed to update password. Link may have expired.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <motion.div className="auth-panel" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Brand />
        <div className="glass-card auth-form">
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--pine)", marginBottom: 8 }}>Set New Password</h1>
            <p style={{ fontSize: "0.875rem", color: "var(--foreground-muted)" }}>Enter your new password below</p>
          </div>

          {error && <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="alert-error" style={{ marginBottom: 24 }}>{error}</motion.div>}

          {ready === null ? <p>Checking your link…</p> : ready ? <form onSubmit={handlePasswordUpdate} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, color: "var(--foreground-muted)", marginBottom: 8 }}>New Password</label>
              <div style={{ position: "relative" }}>
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Min 6 characters" required minLength={6} className="input-glass" style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--foreground-subtle)", cursor: "pointer" }}>
                  {showPassword ? "🙈" : "👁"}
                </button>
              </div>
            </div>

            <div>
              <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, color: "var(--foreground-muted)", marginBottom: 8 }}>Confirm New Password</label>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="••••••••" required className="input-glass" />
            </div>

            <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", padding: "14px" }}>
              {loading ? <div className="spinner" /> : "Update Password"}
            </button>
          </form> : <Link to="/forgot-password">Request a new reset link</Link>}

          <p style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--foreground-subtle)", marginTop: 24 }}>
            Remembered your password?{" "}
            <Link to="/login" style={{ color: "var(--accent-primary)", fontWeight: 500 }}>Sign in</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
