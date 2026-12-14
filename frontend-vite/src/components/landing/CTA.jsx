import { useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";

export default function CTA() {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    // Soft angles for a larger container to feel high-end
    const x = -((e.clientY - rect.top - rect.height / 2) / rect.height) * 8;
    const y = ((e.clientX - rect.left - rect.width / 2) / rect.width) * 8;
    setTilt({ x, y });
  };

  const handleMouseLeave = () => {
    setTilt({ x: 0, y: 0 });
  };

  return (
    <section style={{ position: "relative", padding: "128px 0", overflow: "hidden" }}>
      <div className="glow-orb" style={{ width: 600, height: 600, background: "rgba(19, 64, 51, 0.04)", top: -100, left: "50%", transform: "translateX(-50%)", position: "absolute" }} />

      <div style={{ position: "relative", zIndex: 10, maxWidth: 896, margin: "0 auto", padding: "0 24px", textAlign: "center" }}>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          className="glass-card"
          style={{
            padding: "clamp(48px, 5vw, 64px)",
            borderColor: "rgba(19, 64, 51, 0.1)",
            transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
            transition: "transform 0.2s cubic-bezier(0.25, 0.8, 0.25, 1), box-shadow 0.3s ease",
            transformStyle: "preserve-3d",
            boxShadow: tilt.x !== 0 || tilt.y !== 0
              ? "0 25px 60px rgba(19, 64, 51, 0.08)"
              : "0 8px 24px rgba(19, 64, 51, 0.02)"
          }}
        >
          <h2 style={{ fontSize: "clamp(1.875rem, 5vw, 3rem)", fontWeight: 700, marginBottom: 20, transform: "translateZ(30px)", transformStyle: "preserve-3d" }}>
            Ready to Find Your <span className="gradient-text-shine">Perfect Match?</span>
          </h2>

          <p style={{ fontSize: "1.125rem", color: "var(--foreground-muted)", maxWidth: 560, margin: "0 auto 32px", transform: "translateZ(15px)" }}>
            Join thousands of students who stopped guessing and started matching with AI-powered intelligence.
          </p>

          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "center", gap: 16, transform: "translateZ(40px)" }}>
            <Link to="/signup" className="btn-primary" style={{ fontSize: "1rem", padding: "16px 40px", boxShadow: "0 10px 25px rgba(19,64,51,0.15)" }}>
              Start Free — No Credit Card
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14" /><path d="m12 5 7 7-7 7" /></svg>
            </Link>
          </div>

          <p style={{ fontSize: "0.75rem", color: "var(--foreground-subtle)", marginTop: 24, transform: "translateZ(10px)" }}>
            Free forever plan available · No credit card required · Setup in 30 seconds
          </p>
        </motion.div>
      </div>
    </section>
  );
}
