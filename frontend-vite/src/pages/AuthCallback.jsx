import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabase";

export default function AuthCallback() {
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    // getSession waits for Supabase to finish consuming the URL credentials.
    supabase.auth.getSession().then(({ data, error }) => {
      if (cancelled) return;
      const destination = data.session && !error ? "/dashboard" : "/login?error=auth-timeout";
      navigate(destination, { replace: true });
    });
    return () => { cancelled = true; };
  }, [navigate]);

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--background-secondary)" }}>
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 16 }}>
        <div style={{
          width: 36,
          height: 36,
          border: "3px solid rgba(19, 64, 51, 0.08)",
          borderTopColor: "var(--pine)",
          borderRadius: "50%",
          animation: "spin 0.8s linear infinite",
        }} />
        <p style={{ fontSize: "0.875rem", color: "var(--foreground-muted)", fontWeight: 500 }}>Completing authentication...</p>
      </div>
    </div>
  );
}

