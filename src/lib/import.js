const PRIORITY_VALUES = ["High", "Medium", "Low"];
const STATUS_VALUES = ["Passed", "Failed", "In Progress", "Blocked", "Not Run"];

const HEADER_ALIASES = new Map([
  ["suite_name", ["suite_name", "suite", "suite name", "test suite", "test suite name"]],
  ["suite_tag", ["suite_tag", "suite tag", "tag", "category", "suite category"]],
  ["case_title", ["case_title", "test case", "test case title", "case", "case title", "title"]],
  ["case_priority", ["case_priority", "priority", "case priority"]],
  ["case_status", ["case_status", "status", "case status", "test case status"]],
  ["case_assignee", ["case_assignee", "assignee", "owner", "assigned to", "case assignee"]],
  ["step_order", ["step_order", "step", "step order", "order", "#"]],
  ["step_action", ["step_action", "action", "step action", "steps", "test step", "step description"]],
  ["step_expected", ["step_expected", "expected", "expected result", "expected outcome", "result"]],
  ["step_status", ["step_status", "step status", "execution status"]],
]);

function normalizeHeader(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/^\ufeff/, "")
    .replace(/[^a-z0-9]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function resolveHeader(value) {
  const normalized = normalizeHeader(value);
  for (const [canonical, aliases] of HEADER_ALIASES.entries()) {
    if (aliases.includes(normalized)) {
      return canonical;
    }
  }
  return null;
}

function parseDelimited(text, delimiter) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    const next = text[index + 1];

    if (char === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (!inQuotes && char === delimiter) {
      row.push(cell);
      cell = "";
      continue;
    }

    if (!inQuotes && (char === "\n" || char === "\r")) {
      if (char === "\r" && next === "\n") {
        index += 1;
      }
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += char;
  }

  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

function detectDelimiter(text) {
  const firstLine = String(text || "").split(/\r?\n/, 1)[0] || "";
  const tabCount = (firstLine.match(/\t/g) || []).length;
  const commaCount = (firstLine.match(/,/g) || []).length;
  return tabCount > commaCount ? "\t" : ",";
}

function normalizeValue(value) {
  return String(value || "").trim();
}

function normalizePriority(value) {
  const trimmed = normalizeValue(value);
  const match = PRIORITY_VALUES.find((item) => item.toLowerCase() === trimmed.toLowerCase());
  return match || "Medium";
}

function normalizeStatus(value) {
  const trimmed = normalizeValue(value);
  const match = STATUS_VALUES.find((item) => item.toLowerCase() === trimmed.toLowerCase());
  return match || "Not Run";
}

function isBlankStep(step) {
  return !step.action && !step.expected && !step.statusProvided && step.stepOrder == null;
}

function resolveAssignee(label, members) {
  const normalized = normalizeValue(label).toLowerCase();
  if (!normalized) {
    return { assigneeId: null, assigneeLabel: "" };
  }

  const member = (members || []).find((row) => {
    const display = String(row.display_name || "").trim().toLowerCase();
    const email = String(row.email || "").trim().toLowerCase();
    return display === normalized || email === normalized;
  });

  return {
    assigneeId: member?.id || null,
    assigneeLabel: member?.display_name || member?.email || normalizeValue(label),
  };
}

export function buildImportPreview(rawText, options = {}) {
  const text = String(rawText || "").replace(/\r\n/g, "\n").trim();
  if (!text) {
    return {
      suites: [],
      totals: { suiteCount: 0, caseCount: 0, stepCount: 0, rowCount: 0 },
      errors: [],
      warnings: [],
      recognizedHeaders: [],
      ignoredHeaders: [],
    };
  }

  const delimiter = detectDelimiter(text);
  const matrix = parseDelimited(text, delimiter).filter((row) => row.some((cell) => normalizeValue(cell)));

  if (matrix.length < 2) {
    return {
      suites: [],
      totals: { suiteCount: 0, caseCount: 0, stepCount: 0, rowCount: 0 },
      errors: ["Import data needs a header row and at least one data row."],
      warnings: [],
      recognizedHeaders: [],
      ignoredHeaders: [],
    };
  }

  const rawHeaders = matrix[0].map((header) => normalizeValue(header));
  const canonicalHeaders = rawHeaders.map((header) => resolveHeader(header));
  const recognizedHeaders = Array.from(new Set(canonicalHeaders.filter(Boolean)));
  const ignoredHeaders = rawHeaders.filter((_, index) => !canonicalHeaders[index]);
  const errors = [];
  const warnings = [];

  if (!recognizedHeaders.includes("suite_name")) {
    errors.push("Missing required column: suite name.");
  }
  if (!recognizedHeaders.includes("case_title")) {
    errors.push("Missing required column: test case title.");
  }

  if (errors.length) {
    return {
      suites: [],
      totals: { suiteCount: 0, caseCount: 0, stepCount: 0, rowCount: Math.max(matrix.length - 1, 0) },
      errors,
      warnings,
      recognizedHeaders,
      ignoredHeaders,
    };
  }

  const suites = [];
  const suiteMap = new Map();
  let rowCount = 0;
  let lastSuiteName = "";
  let lastSuiteTag = "";
  let lastCaseTitle = "";

  matrix.slice(1).forEach((row, rowIndex) => {
    const data = {};
    canonicalHeaders.forEach((header, columnIndex) => {
      if (header) {
        data[header] = normalizeValue(row[columnIndex]);
      }
    });

    if (!Object.values(data).some(Boolean)) {
      return;
    }

    rowCount += 1;
    const rowLabel = `Row ${rowIndex + 2}`;
    const suiteName = data.suite_name || lastSuiteName;
    const suiteTag = data.suite_tag || (data.suite_name ? "" : lastSuiteTag) || "General";
    const caseTitle = data.case_title || (!data.suite_name ? lastCaseTitle : "");

    if (!suiteName) {
      errors.push(`${rowLabel}: suite name is required.`);
      return;
    }
    if (!caseTitle) {
      errors.push(`${rowLabel}: test case title is required.`);
      return;
    }

    const suiteKey = `${suiteName.toLowerCase()}::${suiteTag.toLowerCase()}`;
    let suite = suiteMap.get(suiteKey);
    if (!suite) {
      suite = {
        key: suiteKey,
        name: suiteName,
        tag: suiteTag,
        cases: [],
        _caseMap: new Map(),
      };
      suiteMap.set(suiteKey, suite);
      suites.push(suite);
    }

    const caseKey = caseTitle.toLowerCase();
    let testCase = suite._caseMap.get(caseKey);
    const priorityProvided = Boolean(data.case_priority);
    const statusProvided = Boolean(data.case_status);
    const priority = normalizePriority(data.case_priority);
    const status = normalizeStatus(data.case_status);
    const assignee = resolveAssignee(data.case_assignee, options.members || []);

    if (!testCase) {
      testCase = {
        key: `${suiteKey}::${caseKey}`,
        title: caseTitle,
        priority,
        status,
        assigneeId: assignee.assigneeId,
        assignee: assignee.assigneeLabel,
        steps: [],
        _stepSeed: 0,
      };
      suite._caseMap.set(caseKey, testCase);
      suite.cases.push(testCase);
    } else {
      if (priorityProvided && testCase.priority !== priority) {
        warnings.push(`${rowLabel}: "${caseTitle}" had conflicting priorities. Kept "${testCase.priority}".`);
      }
      if (statusProvided && testCase.status !== status) {
        warnings.push(`${rowLabel}: "${caseTitle}" had conflicting statuses. Kept "${testCase.status}".`);
      }
      if (assignee.assigneeLabel && testCase.assignee && testCase.assignee !== assignee.assigneeLabel) {
        warnings.push(`${rowLabel}: "${caseTitle}" had conflicting assignees. Kept "${testCase.assignee}".`);
      }
    }

    if (data.case_priority && priority === "Medium" && data.case_priority.toLowerCase() !== "medium") {
      warnings.push(`${rowLabel}: unsupported priority "${data.case_priority}" defaulted to Medium.`);
    }
    if (data.case_status && status === "Not Run" && data.case_status.toLowerCase() !== "not run") {
      warnings.push(`${rowLabel}: unsupported case status "${data.case_status}" defaulted to Not Run.`);
    }
    if (data.case_assignee && !assignee.assigneeId) {
      warnings.push(`${rowLabel}: assignee "${data.case_assignee}" was not found in this workspace.`);
    }

    const parsedOrder = data.step_order ? Number.parseInt(data.step_order, 10) : null;
    const stepStatus = normalizeStatus(data.step_status);
    const step = {
      originalOrder: Number.isInteger(parsedOrder) && parsedOrder > 0 ? parsedOrder : null,
      action: data.step_action || "",
      expected: data.step_expected || "",
      status: stepStatus,
      statusProvided: Boolean(data.step_status),
      rowOrder: testCase._stepSeed,
    };
    testCase._stepSeed += 1;

    if (data.step_status && stepStatus === "Not Run" && data.step_status.toLowerCase() !== "not run") {
      warnings.push(`${rowLabel}: unsupported step status "${data.step_status}" defaulted to Not Run.`);
    }
    if (data.step_order && !(Number.isInteger(parsedOrder) && parsedOrder > 0)) {
      warnings.push(`${rowLabel}: invalid step order "${data.step_order}" was ignored.`);
    }

    if (!isBlankStep(step)) {
      testCase.steps.push(step);
    }

    lastSuiteName = suiteName;
    lastSuiteTag = suiteTag;
    lastCaseTitle = caseTitle;
  });

  suites.forEach((suite) => {
    suite.cases.forEach((testCase) => {
      testCase.steps = testCase.steps
        .sort((a, b) => {
          const aOrder = a.originalOrder ?? Number.MAX_SAFE_INTEGER;
          const bOrder = b.originalOrder ?? Number.MAX_SAFE_INTEGER;
          if (aOrder !== bOrder) return aOrder - bOrder;
          return a.rowOrder - b.rowOrder;
        })
        .map((step, index) => ({
          stepOrder: index + 1,
          action: step.action,
          expected: step.expected,
          status: step.status,
        }));
      delete testCase._stepSeed;
    });
    delete suite._caseMap;
  });

  return {
    suites,
    totals: {
      suiteCount: suites.length,
      caseCount: suites.reduce((count, suite) => count + suite.cases.length, 0),
      stepCount: suites.reduce(
        (count, suite) => count + suite.cases.reduce((innerCount, testCase) => innerCount + testCase.steps.length, 0),
        0,
      ),
      rowCount,
    },
    errors,
    warnings: Array.from(new Set(warnings)),
    recognizedHeaders,
    ignoredHeaders,
  };
}
