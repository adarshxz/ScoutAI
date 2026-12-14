import Brand from "../components/Brand";
import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { supabase } from "../lib/supabase";

export default function Login() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(() => searchParams.get("error") === "auth-timeout"
    ? "Authentication timed out. Please try signing in again." : "");
  const [showPassword, setShowPassword] = useState(false);
  const infoMessage = {
    __proto__: null,
    "check-email": "Registration successful! Please check your email to verify your account.",
    "password-reset-success": "Password updated. Sign in with your new password.",
  }[searchParams.get("message")];

  useEffect(() => {
    // Check if the user is already authenticated
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate("/dashboard");
      }
    });
  }, [navigate, searchParams]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({ email, password });
      if (authError) throw authError;
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setLoading(true);
    setError("");
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email: "demo@scoutai.dev",
        password: "DemoUser123!",
      });

      if (authError || !data.session) {
        throw new Error("Demo access is unavailable. Please sign in or create your own account.");
      }
      navigate("/dashboard");
    } catch (err) {
      setError(err.message || "Demo login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <motion.div className="auth-panel" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <Brand />
        <div className="glass-card auth-form">
          <div style={{ textAlign: "center", marginBottom: 24 }}>
            <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "var(--pine)", marginBottom: 8 }}>Welcome Back</h1>
            <p style={{ fontSize: "0.875rem", color: "var(--foreground-muted)" }}>Sign in to continue to your dashboard</p>
          </div>

          <div className="demo-login">
            <button className="btn-secondary" type="button" onClick={handleDemoLogin} disabled={loading}>
              Open judge demo
            </button>
            <small>Shared account · Use sample files only</small>
          </div>

          {infoMessage && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="alert-success" style={{ marginBottom: 24, padding: "12px 16px", borderRadius: 12, background: "rgba(34,197,94,0.08)", border: "1px solid rgba(34,197,94,0.2)", color: "#16a34a", fontSize: "0.875rem" }}>{infoMessage}</motion.div>
          )}

          {error && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="alert-error" style={{ marginBottom: 24 }}>{error}</motion.div>
          )}

          <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div>
              <label style={{ display: "block", fontSize: "0.875rem", fontWeight: 500, color: "var(--foreground-muted)", marginBottom: 8 }}>Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className="input-glass" />
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 8 }}>
                <label style={{ fontSize: "0.875rem", fontWeight: 500, color: "var(--foreground-muted)" }}>Password</label>
                <Link to="/forgot-password" style={{ fontSize: "0.75rem", color: "var(--accent-primary)", transition: "color 0.3s" }}>Forgot password?</Link>
              </div>
              <div style={{ position: "relative" }}>
                <input type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required className="input-glass" style={{ paddingRight: 40 }} />
                <button type="button" onClick={() => setShowPassword(!showPassword)} style={{ position: "absolute", right: 12, top: "50%", transform: "translateY(-50%)", background: "none", border: "none", color: "var(--foreground-subtle)", cursor: "pointer", padding: 4, transition: "color 0.3s" }}
                  onMouseEnter={e => e.currentTarget.style.color = "var(--pine)"} onMouseLeave={e => e.currentTarget.style.color = "var(--foreground-subtle)"}>
                  {showPassword ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" /></svg>
                  )}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-primary" style={{ width: "100%", padding: "14px" }}>
              {loading ? <div className="spinner" /> : "Sign In"}
            </button>
          </form>

          <p style={{ textAlign: "center", fontSize: "0.875rem", color: "var(--foreground-subtle)", marginTop: 24 }}>
            Don&apos;t have an account?{" "}
            <Link to="/signup" style={{ color: "var(--accent-primary)", fontWeight: 500, transition: "color 0.3s" }}>Sign up</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
