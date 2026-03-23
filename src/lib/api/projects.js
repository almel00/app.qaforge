import { requireSupabase } from "../supabase";

function isMissingColumnError(error, columnName) {
  return error?.code === "42703" || new RegExp(`column .*${columnName}|${columnName}`, "i").test(error?.message || "");
}

export async function getProjects(workspaceId) {
  const client = requireSupabase();
  const baseQuery = client
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });

  let response = workspaceId
    ? await baseQuery.eq("workspace_id", workspaceId).eq("is_archived", false)
    : await baseQuery.eq("is_archived", false);

  if (response.error && isMissingColumnError(response.error, "is_archived")) {
    response = workspaceId
      ? await client.from("projects").select("*").eq("workspace_id", workspaceId).order("created_at", { ascending: false })
      : await client.from("projects").select("*").order("created_at", { ascending: false });
  }

  if (response.error) throw response.error;
  return response.data || [];
}

export async function createProject(payload) {
  const client = requireSupabase();
  const baseInsert = {
    workspace_id: payload.workspaceId,
    name: payload.name,
    description: payload.description || null,
    url: payload.url || null,
    color_idx: Number.isInteger(payload.colorIdx) ? payload.colorIdx : 0,
    is_archived: false,
    created_by: payload.createdBy || null,
  };

  let response = await client
    .from("projects")
    .insert(baseInsert)
    .select("*")
    .single();

  if (response.error && isMissingColumnError(response.error, "is_archived")) {
    const { is_archived, ...fallbackInsert } = baseInsert;
    response = await client
      .from("projects")
      .insert(fallbackInsert)
      .select("*")
      .single();
  }

  if (response.error) throw response.error;
  return response.data;
}

export async function updateProject(projectId, patch) {
  const client = requireSupabase();
  const mapped = {
    ...(patch.name !== undefined ? { name: patch.name } : {}),
    ...(patch.description !== undefined ? { description: patch.description } : {}),
    ...(patch.url !== undefined ? { url: patch.url } : {}),
    ...(patch.colorIdx !== undefined ? { color_idx: patch.colorIdx } : {}),
  };

  const { data, error } = await client
    .from("projects")
    .update(mapped)
    .eq("id", projectId)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProject(projectId) {
  const client = requireSupabase();
  const { error } = await client.from("projects").delete().eq("id", projectId);
  if (error) throw error;
}

export async function archiveProject(projectId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("projects")
    .update({ is_archived: true })
    .eq("id", projectId)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}
