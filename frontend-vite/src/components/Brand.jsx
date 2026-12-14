import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export default function Brand({ compact = false, onClick }) {
  return (
    <Link to="/" className="brand" aria-label="ScoutAI home" onClick={onClick}>
      <Compass size={36} strokeWidth={1.8} aria-hidden="true" />
      {!compact && <span>ScoutAI</span>}
    </Link>
  );
}
