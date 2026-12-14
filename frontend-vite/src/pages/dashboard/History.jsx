import { useEffect, useState } from "react";
import { History as HistoryIcon, FileText, Target, Calendar, Clock, ArrowUpRight } from "lucide-react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { supabase } from "../../lib/supabase";
import api from "../../lib/api";

const reports = {
  resume_analysis: { label: "Resume Audit", table: "resumes", page: "resume" },
  github_analysis: { label: "GitHub Analysis", table: "github_analysis", page: "github" },
  job_match: { label: "Match Check", table: "match_results", page: "job" },
  career_roadmap: { label: "Career Roadmap", page: "job" },
};

function score(item) {
  return item.metadata?.ats_score ?? item.metadata?.match_score ?? item.metadata?.activity_score;
}

export default function History() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const query = params.get("q")?.toLowerCase() || "";
  const [error, setError] = useState("");

  const openReport = async item => {
    setError("");
    const report = reports[item.action_type];
    if (!report) return;
    if (!report.table) {
      navigate("/dashboard/job", { state: { roadmap: { ...item.metadata, summary: item.description } } });
      return;
    }
    const columns = report.table === "resumes" ? "analysis" : "*";
    let request = supabase.from(report.table).select(columns);
    if (item.result_id) {
      request = request.eq("id", item.result_id);
    } else {
      // Older entries have only the time the analysis was saved.
      request = request.lte("created_at", item.created_at).order("created_at", { ascending: false }).limit(1);
    }
    const { data, error } = await request.maybeSingle();
    if (error || !data) {
      setError("Could not open this saved analysis.");
      return;
    }
    const result = report.table === "resumes" ? data.analysis : data;
    if (report.table === "match_results") result.summary = item.metadata?.summary;
    navigate("/dashboard/" + report.page, { state: { result } });
  };

  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const fetch = async () => { try { const res = await api.get("/api/profile/history"); setHistory(res.data.history); } catch { setError("Could not load your activity. Please retry."); } finally { setLoading(false); } };
    fetch();
  }, []);

  const filtered = history.filter(item => {
    const text = [item.title, item.description, reports[item.action_type]?.label].join(" ");
    if (!text.toLowerCase().includes(query)) return false;
    if (filter === "all") return true;
    if (filter === "resume") return item.action_type === "resume_analysis";
    if (filter === "match") return item.action_type === "job_match";
    return true;
  });

  const getIcon = (type) => {
    if (type === "resume_analysis") return <FileText style={{ color: "var(--accent-secondary)" }} size={18} />;
    if (type === "job_match") return <Target style={{ color: "var(--accent-primary)" }} size={18} />;
    return <HistoryIcon style={{ color: "var(--foreground-subtle)" }} size={18} />;
  };

  if (loading) return <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: "80px 0" }}><div className="spinner-indigo" /></div>;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", justifyContent: "space-between", gap: 16 }}>
        <div><h1 style={{ fontSize: "1.875rem", fontWeight: 700, marginBottom: 4 }}>Activity History</h1><p style={{ color: "var(--foreground-muted)" }}>Keep track of all your past analyses and matches</p></div>
        <div style={{ display: "flex", background: "rgba(19, 64, 51,0.03)", padding: 4, borderRadius: 12, border: "1px solid rgba(19, 64, 51,0.04)" }}>
          {["all", "resume", "match"].map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              style={{ padding: "6px 16px", borderRadius: 8, fontSize: "0.75rem", fontWeight: 500, textTransform: "capitalize", border: "none", cursor: "pointer", transition: "all 0.3s", fontFamily: "inherit",
                ...(filter === f ? { background: "var(--pine)", color: "#ffffff", boxShadow: "0 4px 12px rgba(19, 64, 51,0.1)" } : { background: "transparent", color: "var(--foreground-muted)" })
              }}>{f}</button>
          ))}
        </div>
      </div>

      {query && <button className="btn-secondary" onClick={() => setParams({})}>Clear search for “{query}”</button>}
      {error && <p role="alert">{error}</p>}
      <div className="glass-card" style={{ overflow: "hidden" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", textAlign: "left", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid rgba(19, 64, 51,0.04)", background: "rgba(19, 64, 51,0.01)" }}>
                {["Action", "Details", "Score", "Date", ""].map((h) => (
                  <th key={h} style={{ padding: "16px 24px", fontSize: "0.75rem", fontWeight: 700, color: "var(--foreground-subtle)", textTransform: "uppercase", letterSpacing: "0.05em", ...(h === "" ? { textAlign: "right" } : {}) }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map((item) => (
                <tr key={item.id} style={{ borderBottom: "1px solid rgba(19, 64, 51,0.04)", transition: "background 0.2s" }}
                  onMouseEnter={e => e.currentTarget.style.background = "rgba(19, 64, 51,0.02)"} onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                  <td style={{ padding: "16px 24px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <div style={{ width: 40, height: 40, borderRadius: 12, background: "rgba(19, 64, 51,0.03)", border: "1px solid rgba(19, 64, 51,0.06)", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>{getIcon(item.action_type)}</div>
                      <span style={{ fontSize: "0.875rem", fontWeight: 600 }}>{reports[item.action_type]?.label || "Activity"}</span>
                    </div>
                  </td>
                  <td style={{ padding: "16px 24px" }}><div style={{ fontSize: "0.875rem", color: "var(--foreground-muted)", maxWidth: 280, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{item.title}</div></td>
                  <td style={{ padding: "16px 24px" }}>
                    {score(item) != null ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                        <div style={{ height: 6, width: 64, background: "rgba(19, 64, 51,0.04)", borderRadius: 9999, overflow: "hidden" }}><div style={{ height: "100%", background: "var(--pine)", width: `${score(item)}%` }} /></div>
                        <span style={{ fontSize: "0.75rem", fontWeight: 700 }}>{score(item)}%</span>
                      </div>
                    ) : <span style={{ fontSize: "0.75rem", color: "var(--foreground-subtle)" }}>N/A</span>}
                  </td>
                  <td style={{ padding: "16px 24px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: "0.75rem" }}><Calendar size={12} style={{ color: "var(--foreground-subtle)" }} />{new Date(item.created_at).toLocaleDateString()}</div>
                    <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 10, color: "var(--foreground-subtle)", marginTop: 2 }}><Clock size={10} />{new Date(item.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</div>
                  </td>
                  <td style={{ padding: "16px 24px", textAlign: "right" }}>
                    <button aria-label={"Open " + item.title} onClick={() => openReport(item)} style={{ padding: 8, color: "var(--foreground-subtle)", background: "none", border: "none", cursor: "pointer", borderRadius: 8, transition: "all 0.3s" }}
                      onMouseEnter={e => { e.currentTarget.style.color = "var(--accent-primary)"; e.currentTarget.style.background = "rgba(19, 64, 51,0.06)"; }}
                      onMouseLeave={e => { e.currentTarget.style.color = "var(--foreground-subtle)"; e.currentTarget.style.background = "transparent"; }}>
                      <ArrowUpRight size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <div style={{ padding: "80px 0", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center" }}>
              <HistoryIcon style={{ color: "var(--foreground-subtle)", marginBottom: 16 }} size={40} />
              <p style={{ color: "var(--foreground-muted)", fontSize: "0.875rem" }}>No activity found for this filter.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
