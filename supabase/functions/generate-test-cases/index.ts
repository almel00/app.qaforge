import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

type RequestPayload = {
  projectName?: string;
  suiteName?: string;
  suiteTag?: string;
  prompt?: string;
  caseCount?: number;
  model?: string;
};

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function extractJson(content: string) {
  const start = content.indexOf("{");
  const end = content.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Model response did not include JSON.");
  }
  return JSON.parse(content.slice(start, end + 1));
}

function normalizeCases(payload: any) {
  const safeCases = Array.isArray(payload?.cases) ? payload.cases : [];
  return safeCases
    .map((testCase: any) => ({
      title: String(testCase?.title || "").trim(),
      priority: ["High", "Medium", "Low"].includes(testCase?.priority) ? testCase.priority : "Medium",
      status: ["Passed", "Failed", "In Progress", "Blocked", "Not Run"].includes(testCase?.status) ? testCase.status : "Not Run",
      steps: Array.isArray(testCase?.steps)
        ? testCase.steps
            .map((step: any) => ({
              action: String(step?.action || "").trim(),
              expected: String(step?.expected || "").trim(),
              status: ["Passed", "Failed", "In Progress", "Blocked", "Not Run"].includes(step?.status) ? step.status : "Not Run",
            }))
            .filter((step: any) => step.action || step.expected)
        : [],
    }))
    .filter((testCase: any) => testCase.title);
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const payload = (await req.json()) as RequestPayload;
    const prompt = String(payload.prompt || "").trim();
    const suiteName = String(payload.suiteName || "").trim();
    const projectName = String(payload.projectName || "").trim();
    const suiteTag = String(payload.suiteTag || "General").trim() || "General";
    const caseCount = Math.min(Math.max(Number(payload.caseCount || 5), 1), 12);
    const openRouterKey = Deno.env.get("OPENROUTER_API_KEY");
    const model = payload.model || Deno.env.get("OPENROUTER_MODEL") || "qwen/qwen3-next-80b-a3b-instruct:free";

    if (!openRouterKey) {
      return json({ error: "OPENROUTER_API_KEY is not configured." }, 500);
    }

    if (!prompt || !suiteName || !projectName) {
      return json({ error: "Missing prompt, suiteName, or projectName." }, 400);
    }

    const systemPrompt = [
      "You generate manual QA test cases.",
      "Return JSON only.",
      "Schema:",
      '{ "cases": [ { "title": string, "priority": "High"|"Medium"|"Low", "status": "Not Run", "steps": [ { "action": string, "expected": string, "status": "Not Run" } ] } ] }',
      "Rules:",
      `- Generate ${caseCount} distinct cases for the suite.`,
      "- Every case must have 2 to 6 practical steps.",
      "- Focus on realistic functional/manual QA coverage.",
      "- Do not include markdown, commentary, or code fences.",
      '- Default every generated case and step status to "Not Run".',
    ].join("\n");

    const userPrompt = [
      `Project: ${projectName}`,
      `Suite: ${suiteName}`,
      `Suite tag: ${suiteTag}`,
      `Request: ${prompt}`,
    ].join("\n");

    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${openRouterKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": Deno.env.get("OPENROUTER_SITE_URL") || "http://localhost",
        "X-Title": Deno.env.get("OPENROUTER_APP_NAME") || "QAForge",
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.4,
      }),
    });

    const result = await response.json();
    if (!response.ok) {
      return json({ error: result?.error?.message || "OpenRouter request failed." }, response.status);
    }

    const content = result?.choices?.[0]?.message?.content;
    if (!content) {
      return json({ error: "OpenRouter returned an empty response." }, 502);
    }

    const parsed = extractJson(content);
    const cases = normalizeCases(parsed);

    if (!cases.length) {
      return json({ error: "No valid cases were generated." }, 502);
    }

    return json({ cases, model });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return json({ error: message }, 500);
  }
});
