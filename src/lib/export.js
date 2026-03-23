const EXPORT_HEADERS = [
  "suite_name",
  "suite_tag",
  "case_title",
  "case_priority",
  "case_status",
  "case_assignee",
  "step_order",
  "step_action",
  "step_expected",
  "step_status",
];

function escapeCsvValue(value) {
  const text = String(value ?? "");
  if (/[",\n\r]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

function flattenProject(project) {
  const rows = [];

  (project?.suites || []).forEach((suite) => {
    (suite.cases || []).forEach((testCase) => {
      const base = [
        suite.name || "",
        suite.tag || "General",
        testCase.title || "",
        testCase.priority || "Medium",
        testCase.status || "Not Run",
        testCase.assignee || "",
      ];

      if (!testCase.steps?.length) {
        rows.push([...base, "", "", "", ""]);
        return;
      }

      testCase.steps.forEach((step, index) => {
        rows.push([
          ...base,
          index + 1,
          step.action || "",
          step.expected || "",
          step.status || "Not Run",
        ]);
      });
    });
  });

  return rows;
}

export function exportProjectToCsv(project) {
  const rows = flattenProject(project);
  const allRows = [EXPORT_HEADERS, ...rows];
  return allRows.map((row) => row.map(escapeCsvValue).join(",")).join("\r\n");
}
