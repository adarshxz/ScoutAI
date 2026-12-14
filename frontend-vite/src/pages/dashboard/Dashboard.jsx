import { useEffect, useState } from "react";
import { Link, useOutletContext } from "react-router-dom";
import {
  ArrowRight, Check, ChevronRight, Circle, FileText, FolderOpen, Layers, Target,
} from "lucide-react";
import ReportList from "../../components/dashboard/ReportList";
import api from "../../lib/api";

function Metric({ label, value, to, icon: Icon, score = false }) {
  return (
    <Link to={to} className="overview-metric">
      <span className={score ? "metric-ring" : "metric-icon"} style={{ "--score": (value ?? 0) + "%" }}>
        <Icon size={20} strokeWidth={1.8} />
      </span>
      <span>
        <span>{label}</span>
        <strong>{value == null ? "—" : score ? value + "%" : value}</strong>
      </span>
    </Link>
  );
}

function ProfileChecklist({ hasResume, hasProjects, hasGithub }) {
  const steps = [
    { label: "Account created", done: true, path: "profile" },
    { label: hasResume ? "Resume reviewed" : "Upload a resume", done: hasResume, path: "resume" },
    { label: hasProjects ? "Project added" : "Add a project", done: hasProjects, path: "projects" },
    { label: hasGithub ? "GitHub linked" : "Connect GitHub", done: hasGithub, path: "github" },
  ];
  const completed = steps.filter(step => step.done).length;

  return (
    <section className="setup-panel">
      <div className="panel-heading">
        <h2>Profile setup</h2>
        <span>{completed} of {steps.length}</span>
      </div>
      <progress aria-label="Profile completion" value={completed} max={steps.length} />
      {steps.map(step => (
        <Link className="setup-step" key={step.path} to={"/dashboard/" + step.path}>
          {step.done ? <Check className="step-done" aria-label="Completed" size={18} /> : <Circle size={18} />}
          {step.label}
          <ChevronRight size={15} />
        </Link>
      ))}
    </section>
  );
}

export default function Dashboard() {
  const { user } = useOutletContext();
  const [data, setData] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.allSettled([
      api.get("/api/profile", options),
      api.get("/api/profile/history", options),
      api.get("/api/profile/projects", options),
    ]).then(([profile, history, projects]) => {
      if (controller.signal.aborted) return;
      setData({
        profile: profile.value?.data.profile,
        history: history.value?.data.history,
        projects: projects.value?.data.projects,
        incomplete: [profile, history, projects].some(result => result.status === "rejected"),
      });
    });
    return () => controller.abort();
  }, [attempt]);

  if (!data) return <div className="workspace-loading" role="status" aria-label="Loading dashboard"><div className="spinner-indigo" /></div>;

  const { profile, history, projects } = data;
  const name = (profile?.name || user.user_metadata?.name || user.email?.split("@")[0] || "").trim().split(/\s+/)[0];
  const resume = history?.find(item => item.action_type === "resume_analysis");
  const match = history?.find(item => item.action_type === "job_match");
  const tips = [
    { label: "Resume", text: resume?.metadata?.tip, path: "resume" },
    { label: "Job match", text: match?.metadata?.tip, path: "job" },
  ].filter(tip => typeof tip.text === "string" && tip.text.trim());

  return (
    <div className="overview">
      <div className="overview-heading">
        <h1>{history?.length ? "Welcome back" : "Welcome"}{name && ", " + name}</h1>
        <div className="overview-actions">
          <Link to="/dashboard/resume" className={resume ? "btn-secondary" : "btn-primary"}>
            <FileText size={17} /> Review resume
          </Link>
          <Link to="/dashboard/job" className={resume ? "btn-primary" : "btn-secondary"}>
            <Target size={17} /> Match a job
          </Link>
        </div>
      </div>

      {data.incomplete && (
        <p role="alert">Some dashboard data couldn’t load. <button className="clear-search" onClick={() => {
          setData(null);
          setAttempt(attempt + 1);
        }}>Try again</button></p>
      )}

      <section className="overview-metrics" aria-label="Latest scores and totals">
        <Metric label="Resume score" value={resume?.metadata?.ats_score} icon={FileText} score to="/dashboard/resume" />
        <Metric label="Job match" value={match?.metadata?.match_score} icon={Target} score to="/dashboard/job" />
        <Metric label="Skills" value={profile?.skills?.length ?? (profile ? 0 : null)} icon={Layers} to="/dashboard/profile" />
        <Metric label="Reports" value={history?.length} icon={FolderOpen} to="/dashboard/history" />
      </section>

      <div className="overview-columns">
        <div className="overview-stack">
          {history && (
            <section className="report-panel">
              <div className="panel-heading">
                <h2>Recent reports</h2>
                <Link to="/dashboard/history">View all <ArrowRight size={15} /></Link>
              </div>
              {history.length ? <ReportList items={history.slice(0, 5)} /> : (
                <div className="empty-report">
                  <p>Upload a PDF or DOCX to get your first resume review.</p>
                  <Link to="/dashboard/resume">Choose a resume <ArrowRight size={16} /></Link>
                </div>
              )}
            </section>
          )}
          {tips.length > 0 && (
            <section className="report-tips">
              <h2>Suggestions from your reports</h2>
              {tips.map(tip => (
                <p key={tip.path}><Link to={"/dashboard/" + tip.path}>{tip.label}</Link>{tip.text}</p>
              ))}
            </section>
          )}
        </div>
        <div className="overview-stack">
          {!data.incomplete && <ProfileChecklist hasResume={!!resume} hasProjects={!!projects?.length} hasGithub={!!profile?.github_url} />}
          <Link to="/dashboard/coach" className="coach-preview">
            <h2>AI coach</h2>
            <p>Practice an interview question.</p>
            <span>Open chat <ArrowRight size={16} /></span>
          </Link>
        </div>
      </div>
    </div>
  );
}
