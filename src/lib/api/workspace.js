import { requireSupabase } from "../supabase";

function normalizeInviteEmail(email) {
  return String(email || "").trim().toLowerCase();
}

function isMissingFunctionError(error, functionName) {
  return error?.code === "PGRST202" || new RegExp(functionName, "i").test(error?.message || "");
}

async function resolveInviteContext(client, payload) {
  let inviterName = payload.inviterName || "QAForge";
  let workspaceName = payload.workspaceName || "QAForge Workspace";

  if (!payload.inviterName || !payload.workspaceName) {
    const authUser = await client.auth.getUser();
    const currentUserId = authUser.data.user?.id || "";
    const [{ data: member }, { data: workspace }] = await Promise.all([
      client
        .from("workspace_members")
        .select("display_name, email")
        .eq("workspace_id", payload.workspaceId)
        .eq("user_id", currentUserId)
        .maybeSingle(),
      client
        .from("workspaces")
        .select("name")
        .eq("id", payload.workspaceId)
        .maybeSingle(),
    ]);

    inviterName = payload.inviterName || member?.display_name || member?.email || inviterName;
    workspaceName = payload.workspaceName || workspace?.name || workspaceName;
  }

  return { inviterName, workspaceName };
}

function buildInviteUrl(invitation, payload) {
  const inviteBaseUrl =
    payload.inviteBaseUrl ||
    import.meta.env.VITE_INVITE_BASE_URL ||
    (typeof window !== "undefined" ? window.location.origin : "");

  if (!inviteBaseUrl) {
    throw new Error("Invite base URL is not configured.");
  }

  return `${inviteBaseUrl.replace(/\/$/, "")}/accept-invite?token=${invitation.token}`;
}

export function getInvitationLink(invitation, payload = {}) {
  return buildInviteUrl(invitation, payload);
}

function isMissingEdgeFunctionError(error, functionName) {
  const message = error?.message || error?.context?.message || "";
  return error?.name === "FunctionsFetchError" || new RegExp(functionName, "i").test(message);
}

async function sendInviteEmail(client, invitation, payload) {
  const inviteUrl = buildInviteUrl(invitation, payload);
  const { inviterName, workspaceName } = await resolveInviteContext(client, payload);

  try {
    const { data, error } = await client.functions.invoke("send-invite-email", {
      body: {
        to_email: normalizeInviteEmail(invitation.email),
        inviter_name: inviterName,
        workspace_name: workspaceName,
        invite_url: inviteUrl,
        role: invitation.role || payload.role || "member",
      },
    });

    if (error) throw error;

    return {
      invite_url: inviteUrl,
      email_sent: Boolean(data?.sent),
      email_provider: data?.provider || null,
      email_error: data?.reason || null,
    };
  } catch (error) {
    if (isMissingEdgeFunctionError(error, "send-invite-email")) {
      return {
        invite_url: inviteUrl,
        email_sent: false,
        email_provider: null,
        email_error: "Invite email function is not deployed yet.",
      };
    }

    return {
      invite_url: inviteUrl,
      email_sent: false,
      email_provider: null,
      email_error: error?.message || "Failed to send invite email.",
    };
  }
}

export async function getMyMemberships() {
  const client = requireSupabase();
  const authRes = await client.auth.getUser();
  const userId = authRes?.data?.user?.id;

  if (!userId) {
    return [];
  }

  const { data, error } = await client
    .from("workspace_members")
    .select("*")
    .eq("user_id", userId)
    .eq("status", "active")
    .order("joined_at", { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function ensureCurrentUserWorkspace() {
  const client = requireSupabase();
  const { data, error } = await client.rpc("ensure_current_user_workspace");
  if (error) {
    if (isMissingFunctionError(error, "ensure_current_user_workspace")) {
      throw new Error("Supabase migration 008_bootstrap_workspace.sql has not been applied yet.");
    }
    throw error;
  }
  return data;
}

export async function getWorkspace(workspaceId) {
  const client = requireSupabase();
  const query = client.from("workspaces").select("*");
  const { data, error } = workspaceId
    ? await query.eq("id", workspaceId).single()
    : await query.limit(1).maybeSingle();

  if (error) throw error;
  return data || null;
}

export async function getMembers(workspaceId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("workspace_members")
    .select("*")
    .eq("workspace_id", workspaceId)
    .eq("status", "active")
    .order("joined_at", { ascending: true });

  if (error) throw error;
  return data || [];
}

export async function getInvitations(workspaceId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("invitations")
    .select("*")
    .eq("workspace_id", workspaceId)
    .order("created_at", { ascending: false });

  if (error) throw error;
  return data || [];
}

export async function inviteMember(payload) {
  const client = requireSupabase();
  const normalizedEmail = normalizeInviteEmail(payload.email);

  const { error: expirePendingError } = await client
    .from("invitations")
    .update({ status: "expired" })
    .eq("workspace_id", payload.workspaceId)
    .eq("email", normalizedEmail)
    .eq("status", "pending")
    .lt("expires_at", new Date().toISOString());

  if (expirePendingError) throw expirePendingError;

  const { data, error } = await client
    .from("invitations")
    .insert({
      workspace_id: payload.workspaceId,
      email: normalizedEmail,
      role: payload.role || "member",
      invited_by: payload.invitedBy || null,
    })
    .select("*")
    .single();

  if (error) {
    const duplicatePendingInvite =
      error.code === "23505" ||
      /idx_invitations_pending_unique|duplicate key value/i.test(error.message || "");

    if (duplicatePendingInvite) {
      const { data: existingInvite, error: existingInviteError } = await client
        .from("invitations")
        .select("*")
        .eq("workspace_id", payload.workspaceId)
        .eq("email", normalizedEmail)
        .eq("status", "pending")
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (existingInviteError) throw existingInviteError;
      if (!existingInvite) {
        throw new Error(`An invitation is already pending for ${normalizedEmail}.`);
      }
      const emailResult = await sendInviteEmail(client, existingInvite, payload);
      return {
        ...existingInvite,
        ...emailResult,
      };
    }

    throw error;
  }

  const emailResult = await sendInviteEmail(client, data, payload);
  return {
    ...data,
    ...emailResult,
  };
}

export async function resendInvitation(invitation, payload = {}) {
  const client = requireSupabase();

  if (!invitation?.id || invitation.status !== "pending") {
    throw new Error("Only pending invitations can be resent.");
  }

  const emailResult = await sendInviteEmail(client, invitation, {
    workspaceId: invitation.workspace_id,
    role: invitation.role,
    ...payload,
  });

  return {
    ...invitation,
    ...emailResult,
  };
}

export async function recreateInvitation(invitation, payload = {}) {
  if (!invitation?.workspace_id || !invitation?.email) {
    throw new Error("Invitation details are incomplete.");
  }

  return inviteMember({
    workspaceId: invitation.workspace_id,
    email: invitation.email,
    role: invitation.role || "member",
    invitedBy: invitation.invited_by || null,
    ...payload,
  });
}

export async function cancelInvitation(invitationId) {
  const client = requireSupabase();
  const { data, error } = await client
    .from("invitations")
    .update({ status: "revoked" })
    .eq("id", invitationId)
    .eq("status", "pending")
    .select("*")
    .single();

  if (error) throw error;
  return data;
}

export async function acceptInvite(token) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("accept_invitation", {
    p_token: token,
  });

  if (error) {
    if (/email does not match/i.test(error.message || "")) {
      throw new Error("Sign in with the same email address that received the invite.");
    }
    if (/expired/i.test(error.message || "")) {
      throw new Error("This invite link has expired. Ask the workspace owner to generate a new one.");
    }
    if (/already been accepted/i.test(error.message || "")) {
      throw new Error("This invite link was already used. Sign in to continue.");
    }
    throw error;
  }
  return data;
}

export async function removeMember(memberId) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("remove_workspace_member", {
    p_member_id: memberId,
  });

  if (error) throw error;
  return data;
}

export async function updateMemberRole(memberId, role) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("update_workspace_member_role", {
    p_member_id: memberId,
    p_role: role,
  });

  if (error) throw error;
  return data;
}

export async function updateMyProfile(payload) {
  const client = requireSupabase();
  const { data, error } = await client.rpc("update_my_profile", {
    p_member_id: payload.memberId,
    p_display_name: payload.displayName,
    p_avatar_color: payload.avatarColor || null,
    p_avatar_url: payload.avatarUrl || null,
  });

  if (error) throw error;
  return data;
}
