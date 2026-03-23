import { requireSupabase } from "../supabase";

async function nextCasePosition(suiteId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("test_cases")
    .select("position")
    .eq("suite_id", suiteId)
    .order("position", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data?.position ?? -1) + 1;
}

export async function getCases(suiteId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("test_cases")
    .select("*")
    .eq("suite_id", suiteId)
    .order("position", { ascending: true })
    .order("created_at", { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function createCase(payload) {
  const client = requireSupabase();
  const position = payload.position ?? (await nextCasePosition(payload.suiteId));
  const { data, error } = await client
    .from("test_cases")
    .insert({
      workspace_id: payload.workspaceId,
      project_id: payload.projectId,
      suite_id: payload.suiteId,
      title: payload.title,
      priority: payload.priority || "Medium",
      status: payload.status || "Not Run",
      assignee_id: payload.assigneeId || null,
      position,
      created_by: payload.createdBy || null,
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function updateCase(caseId, patch) {
  const client = requireSupabase();
  const mapped = {
    ...(patch.title !== undefined ? { title: patch.title } : {}),
    ...(patch.priority !== undefined ? { priority: patch.priority } : {}),
    ...(patch.status !== undefined ? { status: patch.status } : {}),
    ...(patch.assigneeId !== undefined ? { assignee_id: patch.assigneeId } : {}),
    ...(patch.position !== undefined ? { position: patch.position } : {}),
  };

  const { data, error } = await client
    .from("test_cases")
    .update(mapped)
    .eq("id", caseId)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function updateCaseStatus(caseId, status) {
  return updateCase(caseId, { status });
}

export async function deleteCase(caseId) {
  const client = requireSupabase();
  const { error } = await client.from("test_cases").delete().eq("id", caseId);
  if (error) throw error;
}

export async function reorderCases(caseId, newPosition) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("reorder_case", {
    p_case_id: caseId,
    p_new_position: newPosition,
  });

  if (error) throw error;
  return data || [];
}
