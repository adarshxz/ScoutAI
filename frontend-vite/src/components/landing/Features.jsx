import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, FileText, Target, PenLine, GitBranch, Map, MessagesSquare } from "lucide-react";

const tools = [
  {
    title: "Resume analysis", icon: FileText, path: "resume",
    headline: "Make your resume easier to read.",
    description: "Upload a PDF or DOCX for an ATS estimate, a readability review, and specific feedback on your experience.",
    example: "Resume review", metric: "89/100", insight: "Your skills are easy to find. Add a measurable outcome to the first project.",
  },
  {
    title: "Job matching", icon: Target, path: "job",
    headline: "See where you fit.",
    description: "Compare your projects, skills, and resume with a specific role. See what works in your favor and which requirements need attention.",
    example: "Backend developer", metric: "84% match", insight: "Your Python and SQL projects match the role. Show how you tested and deployed your API.",
  },
  {
    title: "Resume fixes", icon: PenLine, path: "resume",
    headline: "Give your work the credit it deserves.",
    description: "Review suggested edits side by side with your original bullets. Keep the details that accurately reflect what you built.",
    example: "Original bullet", metric: "“Built an API.”", insight: "Suggested edit — Built a FastAPI service that delivers daily sales reports to three dashboards.",
  },
  {
    title: "GitHub insights", icon: GitBranch, path: "github",
    headline: "Show what you’ve built.",
    description: "Explore the languages, repositories, and public activity behind your GitHub profile. Get ideas for improving the projects recruiters see.",
    example: "Public repositories", metric: "24 projects", insight: "Python is your most used language. Pin your analytics project and add setup instructions to its README.",
  },
  {
    title: "Skill roadmaps", icon: Map, path: "job",
    headline: "Choose what to learn next.",
    description: "Turn the gaps in a job match into a four-week plan with practical tasks and a deliverable for every week.",
    example: "Week one", metric: "Learn Docker", insight: "Containerize your existing API. Include a working Dockerfile and test the setup on a clean machine.",
  },
  {
    title: "AI coaching", icon: MessagesSquare, path: "coach",
    headline: "Practice for the conversation.",
    description: "Ask a career coach about interviews, projects, and your next application. Get answers informed by your profile and latest resume score.",
    example: "Interview practice", metric: "“Where do I start?”", insight: "Pick a project you know well. Explain the problem, the trade-off you faced, and how you measured success.",
  },
];

export default function Features() {
  const [active, setActive] = useState(0);
  const tool = tools[active];

  return (
    <section id="features" className="toolkit" aria-label="Career tools">
      <div className="tool-band">
        <div className="site-width tool-list">
          {tools.map(({ title, icon: Icon }, index) => (
            <button key={title} aria-pressed={index === active} aria-controls="tool-preview"
              onClick={() => {
                setActive(index);
                document.getElementById("features").scrollIntoView({ block: "start" });
              }}>
              <Icon size={22} strokeWidth={1.7} /> {title}
            </button>
          ))}
        </div>
      </div>
      <div id="tool-preview" className="site-width split" aria-live="polite">
        <div>
          <p className="kicker">{tool.title}</p>
          <h2>{tool.headline}</h2>
          <p className="intro">{tool.description}</p>
          <Link to={"/dashboard/" + tool.path} className="text-link">Try {tool.title.toLowerCase()} <ArrowRight size={18} /></Link>
        </div>
        <div className="sample">
          <article>
            <header><tool.icon size={23} /> {tool.example} <small>Example</small></header>
            <h3>{tool.metric}</h3>
            <p>{tool.insight}</p>
          </article>
          <div className="sample-actions">
            <button aria-label="Previous feature" onClick={() => setActive((active + tools.length - 1) % tools.length)}><ArrowLeft size={18} /></button>
            <button aria-label="Next feature" onClick={() => setActive((active + 1) % tools.length)}><ArrowRight size={18} /></button>
          </div>
        </div>
      </div>
    </section>
  );
}
