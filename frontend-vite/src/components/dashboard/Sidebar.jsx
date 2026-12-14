import { useEffect, useRef } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, UserCircle, FolderOpen, FileText, Target, GitBranch,
  History, MessageSquare, LogOut, X,
} from "lucide-react";
import Brand from "../Brand";
import { supabase } from "../../lib/supabase";

const navigation = [
  {
    label: "Workspace",
    links: [
      { label: "Dashboard", icon: LayoutDashboard, href: "/dashboard" },
      { label: "History", icon: History, href: "/dashboard/history" },
    ],
  },
  {
    label: "Tools",
    links: [
      { label: "Resume review", icon: FileText, href: "/dashboard/resume" },
      { label: "Job match", icon: Target, href: "/dashboard/job" },
      { label: "GitHub analysis", icon: GitBranch, href: "/dashboard/github" },
      { label: "AI coach", icon: MessageSquare, href: "/dashboard/coach" },
    ],
  },
  {
    label: "Portfolio",
    links: [
      { label: "Projects", icon: FolderOpen, href: "/dashboard/projects" },
      { label: "Profile", icon: UserCircle, href: "/dashboard/profile" },
    ],
  },
];

export default function Sidebar({ isOpen, collapsed, onClose }) {
  const closeButton = useRef(null);
  useEffect(() => {
    if (isOpen) closeButton.current?.focus();
  }, [isOpen]);

  const handleLogout = async () => {
    await supabase.auth.signOut({ scope: "local" });
  };

  return (
    <aside id="workspace-nav" className={"sidebar-container" + (isOpen ? " open" : "") + (collapsed ? " compact" : "")}>
      <div className="sidebar-brand">
        <Brand compact={collapsed} onClick={onClose} />
        <button ref={closeButton} className="nav-control mobile-menu" aria-label="Close navigation menu" onClick={onClose}>
          <X size={21} />
        </button>
      </div>
      <nav aria-label="Dashboard navigation">
        {navigation.map(group => (
          <div className="nav-section" key={group.label}>
            {!collapsed && <p>{group.label}</p>}
            {group.links.map(({ href, icon: Icon, label }) => (
              <NavLink key={href} to={href} end onClick={onClose} title={collapsed ? label : undefined}
                className={({ isActive }) => isActive ? "sidebar-item sidebar-active" : "sidebar-item"} aria-label={label}>
                <Icon size={19} strokeWidth={1.8} />
                {!collapsed && label}
              </NavLink>
            ))}
          </div>
        ))}
      </nav>
      <button onClick={handleLogout} className="sidebar-item sign-out" aria-label="Sign out" title="Sign out">
        <LogOut size={19} />{!collapsed && "Sign out"}
      </button>
    </aside>
  );
}
