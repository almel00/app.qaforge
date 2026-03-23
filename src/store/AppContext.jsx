import { createContext, useContext, useMemo, useReducer } from "react";
import { appReducer, initialState } from "./reducer";

const AppContext = createContext(null);

export function AppProvider({ children, value }) {
  const [state, dispatch] = useReducer(appReducer, value || initialState);
  const ctx = useMemo(() => ({ state, dispatch }), [state, dispatch]);
  return <AppContext.Provider value={ctx}>{children}</AppContext.Provider>;
}

export function useAppContext() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useAppContext must be used inside <AppProvider>");
  }
  return ctx;
}
