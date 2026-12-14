import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";
import Brand from "../Brand";

const links = [
  ["Features", "/#features"],
  ["How it works", "/#how-it-works"],
  ["Pricing", "/#pricing"],
  ["Resources", "/docs"],
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);

  return (
    <header className="site-header" onKeyDown={event => {
      if (event.key === "Escape") close();
    }}>
      <div className="site-width header-row">
        <Brand onClick={close} />
        <nav id="site-nav" className={open ? "site-nav is-open" : "site-nav"} aria-label="Main">
          {links.map(([label, href]) => (
            <Link key={href} to={href} onClick={close}>{label}</Link>
          ))}
          <Link to="/login" className="mobile-signin" onClick={close}>Sign in</Link>
        </nav>
        <div className="header-actions">
          <Link to="/login" className="desktop-signin">Sign in</Link>
          <Link to="/signup" className="btn-primary">Get started <ArrowUpRight size={17} /></Link>
          <button className="menu-toggle" aria-expanded={open} aria-controls="site-nav"
            aria-label="Toggle navigation" onClick={() => setOpen(!open)}>
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </div>
    </header>
  );
}
