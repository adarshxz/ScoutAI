import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Minus, Plus } from "lucide-react";

const steps = [
  ["Upload your resume", "Start with a PDF or DOCX. ScoutAI checks readability, scores the resume, and suggests stronger ways to describe your work."],
  ["Choose a job description", "Paste a role you’re considering. ScoutAI extracts the responsibilities and the skills the employer is looking for."],
  ["Compare your experience", "Add your projects and GitHub profile to see how each part of your experience contributes to your match score."],
  ["Plan your next four weeks", "Pick a skill gap to work on and generate weekly milestones with concrete projects and interview practice."],
];

export default function HowItWorks() {
  const [active, setActive] = useState(0);
  return (
    <section id="how-it-works" className="guide">
      <div className="site-width split">
        <div>
          <p className="kicker">How it works</p>
          <h2>From a job post<br />to a <em>personal plan.</em></h2>
          <Link className="btn-primary" to="/signup">Start an analysis <ArrowRight size={18} /></Link>
        </div>
        <div>
          {steps.map(([title, description], index) => (
            <div key={title} className="guide-step">
              <button aria-expanded={active === index} onClick={() => setActive(active === index ? null : index)}>
                {title}
                {index === active ? <Minus size={20} /> : <Plus size={20} />}
              </button>
              {index === active && <p>{description}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
