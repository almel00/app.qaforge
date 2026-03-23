import { requireSupabase } from "../supabase";

async function nextSuitePosition(projectId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("test_suites")
    .select("position")
    .eq("project_id", projectId)
    .eq("is_archived", false)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data?.position ?? -1) + 1;
}

export async function getSuites(projectId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("test_suites")
    .select("*")
    .eq("project_id", projectId)
    .eq("is_archived", false)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createSuite(payload) {
  const client = requireSupabase();
  const position = payload.position ?? (await nextSuitePosition(payload.projectId));
  const { data, error } = await client
    .from("test_suites")
    .insert({
      workspace_id: payload.workspaceId,
      project_id: payload.projectId,
      name: payload.name,
      tag: payload.tag || null,
      position,
      is_archived: false,
      created_by: payload.createdBy || null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function updateSuite(suiteId, patch) {
  const client = requireSupabase();
  const mapped = {
    ...(patch.name !== undefined ? { name: patch.name } : {}),
    ...(patch.tag !== undefined ? { tag: patch.tag } : {}),
    ...(patch.position !== undefined ? { position: patch.position } : {}),
  };

  const { data, error } = await client
    .from("test_suites")
    .update(mapped)
    .eq("id", suiteId)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteSuite(suiteId) {
  const client = requireSupabase();
  const { error } = await client.from("test_suites").delete().eq("id", suiteId);
  if (error) throw error;
}

export async function reorderSuites(suiteId, newPosition) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("reorder_suite", {
    p_suite_id: suiteId,
    p_new_position: newPosition,
  });

  if (error) throw error;
  return data || [];
}
