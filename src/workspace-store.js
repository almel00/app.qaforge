import { isSupabaseConfigured, supabase } from "./supabase-client";

function isMissingColumnError(error, columnName) {
  return error?.code === "42703" || new RegExp(`column .*${columnName}|${columnName}`, "i").test(error?.message || "");
}

function isMissingFunctionError(error, functionName) {
  return error?.code === "PGRST202" || new RegExp(functionName, "i").test(error?.message || "");
}

async function getActiveWorkspace(preferredWorkspaceId = null) {
  if (preferredWorkspaceId) {
    const { data: preferredMembership, error: preferredMembershipError } = await supabase
      .from("workspace_members")
      .select("workspace_id, status")
      .eq("workspace_id", preferredWorkspaceId)
      .eq("status", "active")
      .limit(1)
      .maybeSingle();

    if (preferredMembershipError) throw preferredMembershipError;
    if (preferredMembership?.workspace_id) {
      const { data: preferredWorkspace, error: preferredWorkspaceError } = await supabase
        .from("workspaces")
        .select("*")
        .eq("id", preferredWorkspaceId)
        .single();

      if (preferredWorkspaceError) throw preferredWorkspaceError;
      return preferredWorkspace;
    }
  }

  const { data: memberships, error: membershipsError } = await supabase
    .from("workspace_members")
    .select("workspace_id, status")
    .eq("status", "active")
    .order("joined_at", { ascending: true })
    .limit(1);

  if (membershipsError) throw membershipsError;
  const workspaceId = memberships?.[0]?.workspace_id;
  if (!workspaceId) return null;

  const { data: workspace, error: workspaceError } = await supabase
    .from("workspaces")
    .select("*")
    .eq("id", workspaceId)
    .single();

  if (workspaceError) throw workspaceError;
  return workspace;
}

export async function loadWorkspace(preferredWorkspaceId = null) {
  if (!isSupabaseConfigured || !supabase) {
    return null;
  }

  let workspace = await getActiveWorkspace(preferredWorkspaceId);
  if (!workspace && !preferredWorkspaceId) {
    const ensureRes = await supabase.rpc("ensure_current_user_workspace");
    if (ensureRes.error && !isMissingFunctionError(ensureRes.error, "ensure_current_user_workspace")) {
      throw ensureRes.error;
    }
    if (!ensureRes.error && ensureRes.data) {
      workspace = await getActiveWorkspace(ensureRes.data);
    }
  }
  if (!workspace) {
    return null;
  }

  const [{ data: members, error: membersError }, projectsRes] = await Promise.all([
    supabase
      .from("workspace_members")
      .select("*")
      .eq("status", "active")
      .eq("workspace_id", workspace.id)
      .order("joined_at", { ascending: true }),
    supabase
      .from("projects")
      .select("*")
      .eq("workspace_id", workspace.id)
      .eq("is_archived", false)
      .order("created_at", { ascending: false }),
  ]);

  if (membersError) throw membersError;
  let projects = projectsRes.data;
  let projectsError = projectsRes.error;

  if (projectsError && isMissingColumnError(projectsError, "is_archived")) {
    const fallbackProjectsRes = await supabase
      .from("projects")
      .select("*")
      .eq("workspace_id", workspace.id)
      .order("created_at", { ascending: false });
    projects = fallbackProjectsRes.data;
    projectsError = fallbackProjectsRes.error;
  }

  if (projectsError) throw projectsError;

  const projectIds = (projects || []).map((project) => project.id);

  const [suitesRes, casesRes, stepsRes] = await Promise.all([
    projectIds.length
      ? supabase
          .from("test_suites")
          .select("*")
          .in("project_id", projectIds)
          .eq("is_archived", false)
          .order("position", { ascending: true })
          .order("created_at", { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    projectIds.length
      ? supabase
          .from("test_cases")
          .select("*")
          .in("project_id", projectIds)
          .order("position", { ascending: true })
          .order("created_at", { ascending: true })
      : Promise.resolve({ data: [], error: null }),
    projectIds.length
      ? supabase
          .from("test_steps")
          .select("*")
          .eq("workspace_id", workspace.id)
          .order("step_order", { ascending: true })
      : Promise.resolve({ data: [], error: null }),
  ]);

  let suites = suitesRes.data;
  let suitesError = suitesRes.error;
  let cases = casesRes.data;
  let casesError = casesRes.error;
  const steps = stepsRes.data;
  const stepsError = stepsRes.error;

  if (suitesError && (isMissingColumnError(suitesError, "is_archived") || isMissingColumnError(suitesError, "position"))) {
    const fallbackSuitesRes = await supabase
      .from("test_suites")
      .select("*")
      .in("project_id", projectIds)
      .order("created_at", { ascending: true });
    suites = fallbackSuitesRes.data;
    suitesError = fallbackSuitesRes.error;
  }

  if (casesError && isMissingColumnError(casesError, "position")) {
    const fallbackCasesRes = await supabase
      .from("test_cases")
      .select("*")
      .in("project_id", projectIds)
      .order("created_at", { ascending: true });
    cases = fallbackCasesRes.data;
    casesError = fallbackCasesRes.error;
  }

  if (suitesError) throw suitesError;
  if (casesError) throw casesError;
  if (stepsError) throw stepsError;

  const stepsByCaseId = new Map();
  (steps || []).forEach((step) => {
    if (!stepsByCaseId.has(step.case_id)) stepsByCaseId.set(step.case_id, []);
    stepsByCaseId.get(step.case_id).push(step);
  });

  const casesBySuiteId = new Map();
  (cases || []).forEach((testCase) => {
    if (!casesBySuiteId.has(testCase.suite_id)) casesBySuiteId.set(testCase.suite_id, []);
    casesBySuiteId.get(testCase.suite_id).push({
      ...testCase,
      steps: stepsByCaseId.get(testCase.id) || [],
    });
  });

  const suitesByProjectId = new Map();
  (suites || []).forEach((suite) => {
    if (!suitesByProjectId.has(suite.project_id)) suitesByProjectId.set(suite.project_id, []);
    suitesByProjectId.get(suite.project_id).push({
      ...suite,
      cases: casesBySuiteId.get(suite.id) || [],
    });
  });

  return {
    workspace,
    members: members || [],
    projects: (projects || []).map((project) => ({
      ...project,
      suites: suitesByProjectId.get(project.id) || [],
    })),
  };
}

export async function saveWorkspace() {
  // Legacy snapshot writes are intentionally disabled after normalization.
  // Use src/lib/api/* CRUD functions against workspaces/projects/suites/cases.
  return;
}
