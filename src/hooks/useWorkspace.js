import { useCallback, useState } from "react";
import { getWorkspace, getMembers } from "../lib/api/workspace";
import { getProjects } from "../lib/api/projects";
import { getUser, getSession } from "../lib/api/auth";

export function useWorkspace() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const hydrate = useCallback(async (workspaceId = null) => {
    setLoading(true);
    setError(null);
    try {
      const [user, session] = await Promise.all([getUser(), getSession()]);
      const workspace = await getWorkspace(workspaceId);
      if (!workspace) {
        return { user, session, workspace: null, members: [], projects: [] };
      }

      const [members, projects] = await Promise.all([
        getMembers(workspace.id),
        getProjects(workspace.id),
      ]);

      return { user, session, workspace, members, projects };
    } catch (err) {
      setError(err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { hydrate, loading, error };
}
