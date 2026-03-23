import { requireSupabase } from "../supabase";

function chunk(items, size = 100) {
  const groups = [];
  for (let index = 0; index < items.length; index += size) {
    groups.push(items.slice(index, index + size));
  }
  return groups;
}

export async function importSuiteBundle({ workspaceId, projectId, suites, createdBy = null }) {
  const client = requireSupabase();
  const safeSuites = Array.isArray(suites) ? suites : [];
  if (!safeSuites.length) {
    return { suites: 0, cases: 0, steps: 0 };
  }

  const { data: existingSuites, error: existingSuitesError } = await client
    .from("test_suites")
    .select("position")
    .eq("project_id", projectId)
    .eq("is_archived", false)
    .order("position", { ascending: false })
    .limit(1);

  if (existingSuitesError) throw existingSuitesError;
  const baseSuitePosition = (existingSuites?.[0]?.position ?? -1) + 1;

  const suiteRows = safeSuites.map((suite, index) => ({
    workspace_id: workspaceId,
    project_id: projectId,
    name: suite.name,
    tag: suite.tag || "General",
    position: baseSuitePosition + index,
    is_archived: false,
    created_by: createdBy,
  }));

  const insertedSuites = [];
  for (const batch of chunk(suiteRows)) {
    const { data, error } = await client
      .from("test_suites")
      .insert(batch)
      .select("id, position");
    if (error) throw error;
    insertedSuites.push(...(data || []));
  }

  const suiteIdByPosition = new Map(insertedSuites.map((suite) => [suite.position, suite.id]));
  const caseRows = [];

  safeSuites.forEach((suite, suiteIndex) => {
    const suiteId = suiteIdByPosition.get(baseSuitePosition + suiteIndex);
    if (!suiteId) return;
    (suite.cases || []).forEach((testCase, caseIndex) => {
      caseRows.push({
        workspace_id: workspaceId,
        project_id: projectId,
        suite_id: suiteId,
        title: testCase.title,
        priority: testCase.priority || "Medium",
        status: testCase.status || "Not Run",
        assignee_id: testCase.assigneeId || null,
        position: caseIndex,
        created_by: createdBy,
      });
    });
  });

  const insertedCases = [];
  for (const batch of chunk(caseRows)) {
    const { data, error } = await client
      .from("test_cases")
      .insert(batch)
      .select("id, suite_id, position");
    if (error) throw error;
    insertedCases.push(...(data || []));
  }

  const caseIdByKey = new Map(insertedCases.map((testCase) => [`${testCase.suite_id}::${testCase.position}`, testCase.id]));
  const stepRows = [];

  safeSuites.forEach((suite, suiteIndex) => {
    const suiteId = suiteIdByPosition.get(baseSuitePosition + suiteIndex);
    if (!suiteId) return;
    (suite.cases || []).forEach((testCase, caseIndex) => {
      const caseId = caseIdByKey.get(`${suiteId}::${caseIndex}`);
      if (!caseId) return;
      (testCase.steps || []).forEach((step, stepIndex) => {
        stepRows.push({
          workspace_id: workspaceId,
          case_id: caseId,
          step_order: step.stepOrder || stepIndex + 1,
          action: step.action || "",
          expected: step.expected || "",
          status: step.status || "Not Run",
        });
      });
    });
  });

  for (const batch of chunk(stepRows)) {
    const { error } = await client.from("test_steps").insert(batch);
    if (error) throw error;
  }

  return {
    suites: safeSuites.length,
    cases: caseRows.length,
    steps: stepRows.length,
  };
}
