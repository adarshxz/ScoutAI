import { useEffect, useRef, useState } from "react";
import { Link, Outlet, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Menu, PanelLeft, Search, User } from "lucide-react";
import Sidebar from "./Sidebar";
import { supabase } from "../../lib/supabase";
import "./dashboard.css";

export default function DashboardLayout() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const menuButton = useRef(null);
  const main = useRef(null);

  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session) setUser(session.user);
      else navigate("/login", { replace: true });
    });
    return () => subscription.unsubscribe();
  }, [navigate]);

  useEffect(() => {
    main.current?.scrollTo(0, 0);
  }, [pathname]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeDrawer = () => setSidebarOpen(false);
    desktop.addEventListener("change", closeDrawer);
    return () => desktop.removeEventListener("change", closeDrawer);
  }, []);

  function closeSidebar() {
    if (sidebarOpen) {
      setSidebarOpen(false);
      requestAnimationFrame(() => menuButton.current?.focus());
    }
  }

  function search(event) {
    event.preventDefault();
    const query = new FormData(event.currentTarget).get("q").trim();
    navigate("/dashboard/history" + (query ? "?q=" + encodeURIComponent(query) : ""));
  }

  if (!user) return <div role="status" aria-label="Signing in" className="workspace-loading"><div className="spinner-indigo" /></div>;

  return (
    <div className="dashboard-shell" onKeyDown={event => {
      if (event.key === "Escape") closeSidebar();
    }}>
      {sidebarOpen && <div className="drawer-shade" onClick={closeSidebar} />}
      <Sidebar isOpen={sidebarOpen} collapsed={collapsed && !sidebarOpen} onClose={closeSidebar} />

      <div className="workspace" inert={sidebarOpen}>
        <header className="dashboard-header">
          <button className="nav-control mobile-menu" ref={menuButton} onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation menu" aria-controls="workspace-nav" aria-expanded={sidebarOpen}>
            <Menu size={21} />
          </button>
          <button className="nav-control desktop-menu" onClick={() => setCollapsed(!collapsed)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-controls="workspace-nav" aria-expanded={!collapsed}>
            <PanelLeft size={20} />
          </button>
          <form className="history-search" role="search" onSubmit={search}>
            <Search size={17} aria-hidden="true" />
            <input type="search" name="q" key={pathname + params.toString()} defaultValue={params.get("q") || ""}
              aria-label="Search history" placeholder="Search history" />
          </form>
          <Link className="account-link" to="/dashboard/profile" aria-label="Edit profile">
            <span>Profile</span>
            <User size={36} aria-hidden="true" />
          </Link>
        </header>
        <main className="custom-scrollbar dashboard-main" ref={main}>
          <div className="workspace-content">
            <Outlet context={{ user }} />
          </div>
        </main>
      </div>
    </div>
  );
}
