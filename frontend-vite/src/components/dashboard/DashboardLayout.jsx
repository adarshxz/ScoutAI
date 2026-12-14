import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "./Sidebar";
import { Bell, Search, User, Menu } from "lucide-react";
import { supabase } from "../../lib/supabase";

export default function DashboardLayout() {
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");

  useEffect(() => {
    let isMounted = true;

    const checkAuth = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        if (isMounted) navigate("/login");
        return;
      }
      if (isMounted) {
        setUserEmail(session.user?.email || "");
        setUserName(session.user?.user_metadata?.name || session.user?.email?.split("@")[0] || "User");
        setLoading(false);
      }
    };

    checkAuth();

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        if (isMounted) navigate("/login");
      } else if (isMounted) {
        setUserEmail(session.user?.email || "");
        setUserName(session.user?.user_metadata?.name || session.user?.email?.split("@")[0] || "User");
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, [navigate]);

  if (loading) {
    return (
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100vh", width: "100%", background: "var(--background-secondary)" }}>
        <div style={{ width: 32, height: 32, border: "3px solid rgba(19, 64, 51, 0.08)", borderTopColor: "var(--pine)", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
      </div>
    );
  }

  return (
    <div style={{ display: "flex", height: "100vh", background: "var(--background-secondary)", overflow: "hidden" }}>
      {/* Backdrop for mobile sidebar drawer */}
      {sidebarOpen && (
        <div 
          onClick={() => setSidebarOpen(false)} 
          className="md:hidden"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(19, 64, 51, 0.2)",
            backdropFilter: "blur(4px)",
            zIndex: 90,
          }}
        />
      )}

      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="workspace">
        {/* Topbar */}
        <header className="glass dashboard-header">
          <div style={{ display: "flex", alignItems: "center", gap: 16, flex: 1 }}>
            {/* Hamburger menu button for mobile drawer */}
            <button 
              onClick={() => setSidebarOpen(true)}
              className="md:hidden flex items-center justify-center"
              style={{ 
                background: "none", 
                border: "none", 
                cursor: "pointer", 
                padding: 8, 
                color: "var(--foreground)"
              }}
              aria-label="Open navigation menu"
            >
              <Menu size={20} />
            </button>

            <div className="hidden md:block" style={{ position: "relative", maxWidth: 400, width: "100%" }}>
              <Search style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", color: "var(--foreground-subtle)" }} size={18} />
              <input type="text" placeholder="Search history…"
                aria-label="Search history"
                onKeyDown={event => {
                  if (event.key === "Enter") {
                    navigate("/dashboard/history?q=" + encodeURIComponent(event.currentTarget.value.trim()));
                  }
                }}
                style={{ width: "100%", background: "rgba(19, 64, 51,0.03)", border: "1px solid rgba(19, 64, 51,0.06)", borderRadius: 12, padding: "8px 16px 8px 40px", fontSize: "0.875rem", color: "var(--foreground)", outline: "none", transition: "border-color 0.3s", fontFamily: "inherit" }}
                onFocus={e => e.target.style.borderColor = "rgba(19, 64, 51,0.3)"}
                onBlur={e => e.target.style.borderColor = "rgba(19, 64, 51,0.06)"} />
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <button aria-label="Recent activity" onClick={() => navigate("/dashboard/history")} style={{ padding: 8, color: "var(--foreground-muted)", background: "none", border: "none", cursor: "pointer", position: "relative", transition: "color 0.3s" }}
              onMouseEnter={e => e.currentTarget.style.color = "var(--pine)"} onMouseLeave={e => e.currentTarget.style.color = "var(--foreground-muted)"}>
              <Bell size={20} />
            </button>
            <div style={{ height: 32, width: 1, background: "rgba(19, 64, 51,0.04)" }} />
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div className="hidden md:block" style={{ textAlign: "right" }}>
                <p style={{ fontSize: "0.875rem", fontWeight: 600, color: "var(--pine)", lineHeight: 1, margin: 0 }}>{userName || "User"}</p>
                <p style={{ fontSize: 10, color: "var(--foreground-muted)", fontWeight: 500, marginTop: 4, margin: 0 }}>{userEmail}</p>
              </div>
              <button className="profile-link" aria-label="Edit profile" onClick={() => navigate("/dashboard/profile")}>
                <User size={20} />
              </button>
            </div>
          </div>
        </header>
        <main className="custom-scrollbar dashboard-main">
          <div style={{ maxWidth: 1152, margin: "0 auto" }}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
