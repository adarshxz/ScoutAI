import Navbar from "../components/landing/Navbar";
import Footer from "../components/landing/Footer";

export default function Blog() {
  return (
    <>
      <Navbar />
      <main className="reading">
        <h1>Field notes</h1>
        <p>Small edits to try before you send your next application.</p>
        <h2>Give a group project a subject</h2>
        <p>“We built a campus map” leaves your part unclear. Write down the piece you owned. “I added a filter for wheelchair-accessible entrances” gives an interviewer something specific to ask about.</p>
        <h2>Try your README on a clean machine</h2>
        <p>Ask a friend to run your project using only the README. Watch where they pause. That’s often where a missing setup step, sample file or command belongs.</p>
        <h2>Keep a bug story handy</h2>
        <p>Pick a bug that took you a while to find. Jot down your first guess, the clue that changed your mind and the test you added afterward. Those details make it easier to explain how you debug.</p>
      </main>
      <Footer />
    </>
  );
}
