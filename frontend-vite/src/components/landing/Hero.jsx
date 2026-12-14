import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function Hero() {
  return (
    <section className="trail-hero">
      <img src="/alpine-trail.jpg" alt="" fetchPriority="high" className="trail-art" />
      <div className="site-width">
        <div className="hero-copy">
          <h1>Does your<br /><em>resume fit?</em></h1>
          <p className="hero-intro">
            Compare your resume with a job posting. See which projects to highlight and where a clearer example would help.
          </p>
          <div className="hero-actions">
            <Link to="/signup" className="btn-primary">Check my resume <ArrowRight size={19} /></Link>
            <a href="#how-it-works" className="hero-guide">See an example</a>
          </div>
        </div>
      </div>
    </section>
  );
}
