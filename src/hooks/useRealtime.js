import { useEffect } from "react";
import { requireSupabase } from "../lib/supabase";

export function useRealtime({ workspaceId, enabled = true, onEvent }) {
  useEffect(() => {
    if (!enabled || !workspaceId || typeof onEvent !== "function") return;

    const client = requireSupabase();
    const channel = client
      .channel(`workspace:${workspaceId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "projects", filter: `workspace_id=eq.${workspaceId}` },
        (payload) => onEvent({ table: "projects", payload }),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "test_suites", filter: `workspace_id=eq.${workspaceId}` },
        (payload) => onEvent({ table: "test_suites", payload }),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "test_cases", filter: `workspace_id=eq.${workspaceId}` },
        (payload) => onEvent({ table: "test_cases", payload }),
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "activity_log", filter: `workspace_id=eq.${workspaceId}` },
        (payload) => onEvent({ table: "activity_log", payload }),
      )
      .subscribe();

    return () => {
      client.removeChannel(channel);
    };
  }, [workspaceId, enabled, onEvent]);
}
