import { serve } from "https://deno.land/std@0.224.0/http/server.ts";

type InvitePayload = {
  to_email?: string;
  inviter_name?: string;
  workspace_name?: string;
  invite_url?: string;
  role?: string;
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

async function sendWithResend(payload: Required<InvitePayload>) {
  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  const resendFrom = Deno.env.get("RESEND_FROM_EMAIL") || "QAForge <noreply@qaforge.io>";

  if (!resendApiKey) {
    return {
      sent: false,
      provider: "preview",
      reason: "RESEND_API_KEY not configured",
    };
  }

  const subject = `${payload.inviter_name} invited you to ${payload.workspace_name}`;
  const html = `
    <div style="font-family:Arial,sans-serif;line-height:1.6;color:#111827">
      <h2 style="margin-bottom:12px;">Join ${payload.workspace_name} on QAForge</h2>
      <p>${payload.inviter_name} invited you to collaborate as a ${payload.role}.</p>
      <p>
        <a href="${payload.invite_url}" style="display:inline-block;padding:10px 16px;background:#6431d0;color:#ffffff;text-decoration:none;border-radius:8px;">
          Accept invite
        </a>
      </p>
      <p>If the button does not work, open this URL:</p>
      <p><a href="${payload.invite_url}">${payload.invite_url}</a></p>
    </div>
  `;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${resendApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: resendFrom,
      to: [payload.to_email],
      subject,
      html,
    }),
  });

  const result = await response.json();
  if (!response.ok) {
    throw new Error(result?.message || "Failed to send invite email");
  }

  return {
    sent: true,
    provider: "resend",
    id: result?.id || null,
  };
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const payload = (await req.json()) as InvitePayload;
    if (!payload.to_email || !payload.invite_url) {
      return json({ error: "Missing to_email or invite_url" }, 400);
    }

    const normalized: Required<InvitePayload> = {
      to_email: payload.to_email,
      inviter_name: payload.inviter_name || "QAForge",
      workspace_name: payload.workspace_name || "QAForge Workspace",
      invite_url: payload.invite_url,
      role: payload.role || "member",
    };

    const result = await sendWithResend(normalized);
    return json(result, result.sent ? 200 : 202);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unexpected error";
    return json({ error: message }, 500);
  }
});
