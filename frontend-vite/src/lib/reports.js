import { supabase } from "./supabase";

export const reports = {
  resume_analysis: { label: "Resume review", table: "resumes", page: "resume" },
  github_analysis: { label: "GitHub analysis", table: "github_analysis", page: "github" },
  job_match: { label: "Job match", table: "match_results", page: "job" },
  career_roadmap: { label: "Career roadmap", page: "job" },
};

export function reportScore(item) {
  return item.metadata?.ats_score ?? item.metadata?.match_score ?? item.metadata?.activity_score;
}

export async function loadReport(item, signal) {
  const { table } = reports[item.action_type];
  if (!table) return { roadmap: { ...item.metadata, summary: item.description } };

  let request = supabase.from(table).select(table === "resumes" ? "analysis" : "*");
  if (item.result_id) {
    request = request.eq("id", item.result_id);
  } else {
    // Older entries have only the time the analysis was saved.
    request = request.lte("created_at", item.created_at).order("created_at", { ascending: false }).limit(1);
  }
  const { data, error } = await request.abortSignal(signal).maybeSingle();
  const result = table === "resumes" ? data?.analysis : data;
  if (error || !result) throw new Error("Could not open this saved analysis.");
  if (table === "match_results") result.summary = item.metadata?.summary ?? result.summary;
  return { result };
}
