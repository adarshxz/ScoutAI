import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import ReportList from "../../components/dashboard/ReportList";
import { reports } from "../../lib/reports";
import api from "../../lib/api";

export default function History() {
  const [params, setParams] = useSearchParams();
  const query = params.get("q") || "";
  const [error, setError] = useState("");
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    const controller = new AbortController();
    api.get("/api/profile/history", { signal: controller.signal })
      .then(res => setHistory(res.data.history))
      .catch(() => {
        if (!controller.signal.aborted) setError("Couldn’t load your history. Please reload the page.");
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
  }, []);

  const filtered = history.filter(item => {
    const text = [item.title, item.description, reports[item.action_type]?.label].join(" ");
    return (filter === "all" || filter === item.action_type) && text.toLowerCase().includes(query.toLowerCase());
  });

  return (
    <div className="overview">
      <div className="overview-heading">
        <h1>History</h1>
        <select className="report-filter" aria-label="Filter history" value={filter} onChange={event => setFilter(event.target.value)}>
          <option value="all">All reports</option>
          {Object.entries(reports).map(([key, report]) => <option key={key} value={key}>{report.label}</option>)}
        </select>
      </div>
      {query && <button className="clear-search" onClick={() => setParams({})}>Clear search for “{query}”</button>}
      {error && <p role="alert">{error}</p>}
      {loading && <div className="spinner-indigo" role="status" aria-label="Loading history" />}
      {!loading && !error && (
        <section className="report-panel" aria-label="Saved reports">
          {filtered.length ? <ReportList key={filter + query} items={filtered} showTime /> :
            <p className="empty-report">{history.length ? "No reports match this search or filter." : "Your saved reports will appear here."}</p>}
        </section>
      )}
    </div>
  );
}
