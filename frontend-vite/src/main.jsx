import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import "./trail.css";
import App from "./App.jsx";

// Supabase can redirect to the site root when an email link predates the allowlist.
const authParams = new URLSearchParams(window.location.hash.slice(1));
if (location.pathname === "/" && (authParams.has("access_token") || authParams.has("error"))) {
  const path = authParams.get("type") === "recovery" ? "/auth/reset-password" : "/auth/callback";
  history.replaceState(null, "", path + location.hash);
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>
);
