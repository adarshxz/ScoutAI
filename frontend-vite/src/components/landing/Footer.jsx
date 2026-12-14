import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer>
      <div className="site-width footer-row">
        <span>© {new Date().getFullYear()} ScoutAI</span>
        <nav aria-label="Footer">
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/blog">Field notes</Link>
          <Link to="/career-tips">Career tips</Link>
          <Link to="/docs">Docs</Link>
          <Link to="/api-reference">API</Link>
          <a href="https://github.com/adarshxz/ScoutAI">GitHub</a>
          <Link to="/privacy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
