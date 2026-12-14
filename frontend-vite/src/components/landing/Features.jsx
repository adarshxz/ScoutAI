import { useState } from "react";

const examples = [
  {
    title: "Resume",
    heading: "What did you build?",
    description: "Upload a PDF or DOCX to find vague wording and review suggested edits. Keep only the details you can explain in an interview.",
    label: "Original wording",
    response: "Suggested edit",
    before: "Worked on the backend for a campus app.",
    after: "Built a Python API that lets students reserve study rooms and prevents double bookings.",
  },
  {
    title: "Job match",
    heading: "Which skills can you show?",
    description: "Paste a job description to compare the requirements with your resume and projects. Turn missing skills into a weekly practice plan.",
    label: "Job requirement",
    response: "What to check",
    before: "Experience with automated testing.",
    after: "If you wrote tests for the booking API, mention the cases you covered. Otherwise, start with a test for two students booking the same room.",
  },
  {
    title: "GitHub",
    heading: "Can someone run your project?",
    description: "Enter your GitHub username to review your public repositories, languages and activity.",
    label: "Project",
    response: "README suggestion",
    before: "Study room booking API",
    after: "Add a sample request and response to the README so someone can try a booking without reading the source code.",
  },
  {
    title: "Interview prep",
    heading: "How would you explain it?",
    description: "Practice with the AI coach. Describe a project and ask for a follow-up question about a decision you made.",
    label: "Your answer",
    response: "Follow-up question",
    before: "I added a check to prevent double bookings.",
    after: "What happens if two requests arrive at the same time? Walk me through how you’d test that.",
  },
];

export default function Features() {
  const [active, setActive] = useState(0);
  const example = examples[active];
  return (
    <section id="features" className="site-width examples" aria-label="Examples">
      <div id="how-it-works" className="example-options">
        {examples.map(({ title }, index) => (
          <button key={title} aria-pressed={active === index} aria-controls="example"
            onClick={() => setActive(index)}>{title}</button>
        ))}
      </div>
      <div id="example" className="example-body" aria-live="polite">
        <div>
          <h2>{example.heading}</h2>
          <p>{example.description}</p>
        </div>
        <dl>
          <dt>Example · {example.label}</dt>
          <dd>{example.before}</dd>
          <dt>{example.response}</dt>
          <dd>{example.after}</dd>
        </dl>
      </div>
    </section>
  );
}
