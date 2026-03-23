import { isSupabaseConfigured, requireSupabase, supabase } from "../supabase";

function workspaceSlug(value) {
  return String(value || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function signUp(firstName, lastName, email, password, workspaceName = "") {
  const client = requireSupabase();
  const fullName = `${firstName || ""} ${lastName || ""}`.trim() || email;
  const effectiveWorkspaceName = String(workspaceName || "").trim() || `${fullName} Workspace`;

  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      data: {
        first_name: firstName,
        last_name: lastName,
        full_name: fullName,
        workspace_name: effectiveWorkspaceName,
        workspace_slug: workspaceSlug(effectiveWorkspaceName),
      },
    },
  });

  if (error) throw error;
  return data;
}

export async function signIn(email, password) {
  const client = requireSupabase();
  const { data, error } = await client.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

export async function signOut() {
  const client = requireSupabase();
  const { error } = await client.auth.signOut();
  if (error) throw error;
}

export async function getSession() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  return data.session;
}

export async function getUser() {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error) throw error;
  return data.user;
}

export async function updateCurrentUser(payload = {}) {
  const client = requireSupabase();
  const updatePayload = {};

  if (payload.password) {
    updatePayload.password = payload.password;
  }

  if (payload.fullName !== undefined || payload.avatarUrl !== undefined) {
    updatePayload.data = {
      ...(payload.fullName !== undefined ? { full_name: payload.fullName } : {}),
      ...(payload.avatarUrl !== undefined ? { avatar_url: payload.avatarUrl || null } : {}),
    };
  }

  if (!Object.keys(updatePayload).length) {
    return null;
  }

  const { data, error } = await client.auth.updateUser(updatePayload);
  if (error) throw error;
  return data.user;
}
