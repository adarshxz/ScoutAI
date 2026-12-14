import { Link } from "react-router-dom";
import Navbar from "../components/landing/Navbar";
import Footer from "../components/landing/Footer";

export default function About() {
  return (
    <>
      <Navbar />
      <main className="reading">
        <h1>About ScoutAI</h1>
        <p>When you’re applying for your first internship, some of your best work might be buried in a class project or a GitHub repository.</p>
        <p>ScoutAI helps you decide what belongs on your resume. Pick a job posting, compare it with your experience, and look for places where a specific example would help.</p>
        <p>The AI feedback is a starting point. A match score can’t tell you whether you’ll get an interview. Check each suggestion against what you actually did.</p>
        <p>Built by Adarsh Singh. <Link to="/contact">Send feedback</Link></p>
      </main>
      <Footer />
    </>
  );
}
