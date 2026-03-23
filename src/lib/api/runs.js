import { requireSupabase } from "../supabase";

export async function getRuns(projectId, limit = 50) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("regression_runs")
    .select("*")
    .eq("project_id", projectId)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

export async function getRunResults(runId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("regression_run_results")
    .select("*")
    .eq("run_id", runId);

  if (error) throw error;
  return data || [];
}

export async function createRunWithResults(payload) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("create_run_with_results", {
    p_project_id: payload.projectId,
    p_name: payload.name,
    p_run_by: payload.runBy,
    p_environment: payload.environment || null,
    p_notes: payload.notes || null,
    p_results: payload.results || [],
  });

  if (error) throw error;
  return data;
}

export async function getRunTrend(projectId, limit = 7) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("get_run_trend", {
    p_project_id: projectId,
    p_limit: limit,
  });

  if (error) throw error;
  return data || [];
}
