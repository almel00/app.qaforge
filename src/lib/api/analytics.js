import { requireSupabase } from "../supabase";

export function getStatsForProject(project) {
  const counts = {
    Passed: 0,
    Failed: 0,
    "In Progress": 0,
    Blocked: 0,
    "Not Run": 0,
  };

  const cases = (project?.suites || []).flatMap((suite) => suite.cases || []);
  cases.forEach((testCase) => {
    if (counts[testCase.status] !== undefined) {
      counts[testCase.status] += 1;
    }
  });

  const total = cases.length;
  return {
    total,
    counts,
    passRate: total ? Math.round((counts.Passed / total) * 100) : 0,
  };
}

export async function getStatsByAssignee(workspaceId, projectId = null) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("stats_by_assignee", {
    ws_id: workspaceId,
    proj_id: projectId,
  });

  if (error) throw error;
  return data || [];
}

export async function getStatsByProject(workspaceId) {
  const client = requireSupabase();
  const [casesRes, projectsRes] = await Promise.all([
    client
      .from("test_cases")
      .select("project_id, status")
      .eq("workspace_id", workspaceId),
    client
      .from("projects")
      .select("id, name")
      .eq("workspace_id", workspaceId),
  ]);

  if (casesRes.error) throw casesRes.error;
  if (projectsRes.error) throw projectsRes.error;

  const byProject = new Map();
  (projectsRes.data || []).forEach((p) => {
    byProject.set(p.id, {
      projectId: p.id,
      name: p.name,
      total: 0,
      passed: 0,
      failed: 0,
      blocked: 0,
      inProgress: 0,
      notRun: 0,
      passRate: 0,
    });
  });

  (casesRes.data || []).forEach((tc) => {
    if (!byProject.has(tc.project_id)) return;
    const row = byProject.get(tc.project_id);
    row.total += 1;
    if (tc.status === "Passed") row.passed += 1;
    if (tc.status === "Failed") row.failed += 1;
    if (tc.status === "Blocked") row.blocked += 1;
    if (tc.status === "In Progress") row.inProgress += 1;
    if (tc.status === "Not Run") row.notRun += 1;
  });

  return Array.from(byProject.values()).map((row) => ({
    ...row,
    passRate: row.total ? Math.round((row.passed / row.total) * 100) : 0,
  }));
}

export const getProjectStatusStats = getStatsByProject;
