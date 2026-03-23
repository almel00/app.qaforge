import { requireSupabase } from "../supabase";

async function getProjectScopedEntityIds(client, projectId) {
  const [suitesRes, casesRes] = await Promise.all([
    client.from("test_suites").select("id").eq("project_id", projectId),
    client.from("test_cases").select("id").eq("project_id", projectId),
  ]);

  if (suitesRes.error) throw suitesRes.error;
  if (casesRes.error) throw casesRes.error;

  return {
    suiteIds: (suitesRes.data || []).map((row) => row.id),
    caseIds: (casesRes.data || []).map((row) => row.id),
  };
}

export async function getActivity(workspaceId, projectId = null, limit = 30) {
  const client = requireSupabase();
  let query = client
    .from("activity_log")
    .select(`
      *,
      actor:workspace_members!activity_log_actor_member_id_fkey (
        id,
        display_name,
        email,
        avatar_color
      )
    `)
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (projectId) {
    const { suiteIds, caseIds } = await getProjectScopedEntityIds(client, projectId);
    const filters = [
      `and(entity_type.eq.project,entity_id.eq.${projectId})`,
      ...suiteIds.map((id) => `and(entity_type.eq.suite,entity_id.eq.${id})`),
      ...caseIds.map((id) => `and(entity_type.eq.case,entity_id.eq.${id})`),
    ];
    query = query.or(filters.join(","));
  }

  const { data, error } = await query.limit(limit);

  if (error) throw error;
  return (data || []).map((row) => ({
    ...row,
    actor_name: row.actor?.display_name || row.actor?.email || "You",
  }));
}
