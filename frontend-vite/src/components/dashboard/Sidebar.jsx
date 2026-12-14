import Brand from "../Brand";
import { Link, useLocation } from "react-router-dom";
import { useState } from "react";
import { cn } from "../../lib/utils";
import { supabase } from "../../lib/supabase";
import {
  LayoutDashboard, UserCircle, Briefcase, FileText, Search,
  History, MessageSquare, ChevronLeft, ChevronRight, LogOut,
} from "lucide-react";

const GithubIcon = ({ size = 20, style }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={style}>
    <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
    <path d="M9 18c-4.51 2-5-2-7-2" />
  </svg>
);

const menuItems = [
  { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
  { label: "Profile", icon: UserCircle, href: "/dashboard/profile" },
  { label: "Projects", icon: Briefcase, href: "/dashboard/projects" },
  { label: "GitHub Analyzer", icon: GithubIcon, href: "/dashboard/github" },
  { label: "Resume Analyzer", icon: FileText, href: "/dashboard/resume" },
  { label: "Job Analyzer", icon: Search, href: "/dashboard/job" },
  { label: "History", icon: History, href: "/dashboard/history" },
  { label: "AI Coach", icon: MessageSquare, href: "/dashboard/coach" },
];

export default function Sidebar({ isOpen, onClose }) {
  const [collapsed, setCollapsed] = useState(false);
  const { pathname } = useLocation();

  const handleLogout = async () => {
    await supabase.auth.signOut({ scope: "local" });
    window.location.href = "/login";
  };

  return (
    <div className={cn("glass sidebar-container", isOpen && "open")} style={{
      width: collapsed ? 80 : 256,
    }}>
      {/* Toggle */}
      <button 
        aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        onClick={() => setCollapsed(!collapsed)} 
        className="hidden md:flex"
        style={{
          position: "absolute", right: -13, top: 40, width: 26, height: 26, borderRadius: "50%",
          background: "var(--pine)", alignItems: "center", justifyContent: "center",
          color: "#ffffff", border: "1px solid rgba(255, 255, 255, 0.15)", cursor: "pointer", zIndex: 110, boxShadow: "0 4px 12px rgba(19, 64, 51,0.2)",
          transition: "all 0.2s cubic-bezier(0.4, 0, 0.2, 1)",
        }}
        onMouseEnter={e => { e.currentTarget.style.transform = "scale(1.1)"; }}
        onMouseLeave={e => { e.currentTarget.style.transform = "scale(1)"; }}>
        {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
      </button>

      {/* Logo */}
      <div style={{ padding: 24, marginBottom: 16 }}>
        <Brand compact={collapsed && !isOpen} onClick={onClose} />
      </div>

      {/* Nav */}
      <nav style={{ flex: 1, padding: "0 12px", display: "flex", flexDirection: "column", gap: 4, overflowY: "auto" }}>
        {menuItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} to={item.href}
              onClick={onClose}
              className={cn("sidebar-item", isActive && "sidebar-active")}
              aria-current={isActive ? "page" : undefined} aria-label={item.label}>
              <item.icon size={20} />
              {(!collapsed || isOpen) && <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div style={{ padding: 16, borderTop: "1px solid rgba(19, 64, 51,0.04)" }}>
        <button onClick={handleLogout}
          className="sidebar-item" style={{ width: "100%", background: "none", border: "none", cursor: "pointer", ...((collapsed && !isOpen) ? { justifyContent: "center", padding: "10px 0" } : {}) }}
          onMouseEnter={e => { e.currentTarget.style.color = "var(--error)"; e.currentTarget.style.background = "rgba(239,68,68,0.1)"; }}
          onMouseLeave={e => { e.currentTarget.style.color = "var(--foreground-muted)"; e.currentTarget.style.background = "transparent"; }}>
          <LogOut size={20} />
          {(!collapsed || isOpen) && <span style={{ fontSize: "0.875rem", fontWeight: 500 }}>Logout</span>}
        </button>
      </div>
    </div>
  );
}
