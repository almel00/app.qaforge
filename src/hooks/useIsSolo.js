import { useMemo } from "react";

export function useIsSolo(members) {
  return useMemo(() => {
    const activeCount = (members || []).filter((m) => m.status === "active").length;
    return activeCount <= 1;
  }, [members]);
}
