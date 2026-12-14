import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ChevronRight, FileText, GitBranch, Map, Target, History } from "lucide-react";
import { loadReport, reports, reportScore } from "../../lib/reports";

const icons = { resume_analysis: FileText, job_match: Target, github_analysis: GitBranch, career_roadmap: Map };

export default function ReportList({ items, showTime = false }) {
  const navigate = useNavigate();
  const request = useRef(null);
  const [opening, setOpening] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => () => request.current?.abort(), []);

  async function openReport(item) {
    request.current?.abort();
    const controller = new AbortController();
    request.current = controller;
    setOpening(item.id);
    setError("");
    try {
      const state = await loadReport(item, controller.signal);
      if (!controller.signal.aborted) navigate("/dashboard/" + reports[item.action_type].page, { state });
    } catch {
      if (!controller.signal.aborted) setError("Couldn’t open this report. Please try again.");
    } finally {
      if (!controller.signal.aborted) setOpening(null);
    }
  }

  return (
    <div className="report-list">
      {error && <p role="alert">{error}</p>}
      {items.map(item => {
        const type = reports[item.action_type];
        const Icon = icons[item.action_type] || History;
        const score = reportScore(item);
        const date = new Date(item.created_at);
        const pending = opening === item.id;
        const title = item.title?.replace(/^(Analyzed Resume|Analyzed GitHub|Career Roadmap):\s*/i, "");
        return (
          <button key={item.id} className="report-row" disabled={!type || pending} onClick={() => openReport(item)}>
            <span className={"report-icon " + item.action_type}><Icon size={19} /></span>
            <span className="report-name">
              <strong title={title}>{title || type?.label || "Activity"}</strong>
              <span>{pending ? "Opening…" : type?.label}</span>
            </span>
            <time dateTime={item.created_at} title={date.toLocaleString()}>
              {date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" })}
              {showTime && <span>{date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>}
            </time>
            <strong className="report-score">{score != null && score + "%"}</strong>
            {type && <ChevronRight size={16} aria-hidden="true" />}
          </button>
        );
      })}
    </div>
  );
}
