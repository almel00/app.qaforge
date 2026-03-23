import { requireSupabase } from "../supabase";

export async function getSteps(caseId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("test_steps")
    .select("*")
    .eq("case_id", caseId)
    .order("step_order", { ascending: true });

  if (error) throw error;
  return data || [];
}

async function nextStepOrder(caseId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("test_steps")
    .select("step_order")
    .eq("case_id", caseId)
    .order("step_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return (data?.step_order || 0) + 1;
}

export async function createStep(payload) {
  const client = requireSupabase();
  const order = payload.stepOrder ?? (await nextStepOrder(payload.caseId));

  const { data, error } = await client
    .from("test_steps")
    .insert({
      workspace_id: payload.workspaceId,
      case_id: payload.caseId,
      step_order: order,
      action: payload.action || "",
      expected: payload.expected || "",
      status: payload.status || "Not Run",
    })
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function updateStep(stepId, patch) {
  const client = requireSupabase();
  const mapped = {
    ...(patch.stepOrder !== undefined ? { step_order: patch.stepOrder } : {}),
    ...(patch.action !== undefined ? { action: patch.action } : {}),
    ...(patch.expected !== undefined ? { expected: patch.expected } : {}),
    ...(patch.status !== undefined ? { status: patch.status } : {}),
  };

  const { data, error } = await client
    .from("test_steps")
    .update(mapped)
    .eq("id", stepId)
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function deleteStep(stepId) {
  const client = requireSupabase();
  const { error } = await client.from("test_steps").delete().eq("id", stepId);
  if (error) throw error;
}
