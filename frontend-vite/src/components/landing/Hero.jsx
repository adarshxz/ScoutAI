import { Link } from "react-router-dom";
import { ArrowRight, CirclePlay, Sparkles } from "lucide-react";

export default function Hero() {
  return (
    <section className="trail-hero">
      <img src="/alpine-trail.jpg" alt="" fetchPriority="high" className="trail-art" />
      <div className="site-width">
        <div className="hero-copy">
          <p className="kicker"><Sparkles size={18} /> AI career companion</p>
          <h1>Find your next<br /><em>career move.</em></h1>
          <p className="hero-intro">
            See how your resume, projects, and GitHub stack up against a job description.
            Get a personal plan to close the gaps.
          </p>
          <div className="hero-actions">
            <Link to="/signup" className="btn-primary">Get started free <ArrowRight size={19} /></Link>
            <a href="#how-it-works" className="hero-guide"><CirclePlay size={22} /> How it works</a>
          </div>
        </div>
      </div>
    </section>
  );
}
