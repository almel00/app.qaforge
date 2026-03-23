export const initialState = {
  auth: { user: null, session: null, loading: true },
  workspace: { id: null, name: "", slug: "", plan: "free" },
  members: [],
  projects: [],
  runs: [],
  activity: [],
  ui: {
    activeProjectId: null,
    activeSuiteId: null,
    activeCaseId: null,
    activeRunId: null,
    view: "dashboard",
    toasts: [],
  },
};

export const ActionTypes = {
  SET_AUTH: "SET_AUTH",
  SET_WORKSPACE: "SET_WORKSPACE",
  SET_MEMBERS: "SET_MEMBERS",
  SET_PROJECTS: "SET_PROJECTS",
  UPSERT_PROJECT: "UPSERT_PROJECT",
  REMOVE_PROJECT: "REMOVE_PROJECT",
  SET_RUNS: "SET_RUNS",
  SET_ACTIVITY: "SET_ACTIVITY",
  SET_UI: "SET_UI",
  ADD_TOAST: "ADD_TOAST",
  DISMISS_TOAST: "DISMISS_TOAST",
  RESET_ALL: "RESET_ALL",
};

export function appReducer(state, action) {
  switch (action.type) {
    case ActionTypes.SET_AUTH:
      return { ...state, auth: { ...state.auth, ...action.payload, loading: false } };

    case ActionTypes.SET_WORKSPACE:
      return { ...state, workspace: { ...state.workspace, ...action.payload } };

    case ActionTypes.SET_MEMBERS:
      return { ...state, members: action.payload || [] };

    case ActionTypes.SET_PROJECTS:
      return { ...state, projects: action.payload || [] };

    case ActionTypes.UPSERT_PROJECT: {
      const incoming = action.payload;
      const idx = state.projects.findIndex((p) => p.id === incoming.id);
      if (idx === -1) return { ...state, projects: [...state.projects, incoming] };
      const next = [...state.projects];
      next[idx] = { ...next[idx], ...incoming };
      return { ...state, projects: next };
    }

    case ActionTypes.REMOVE_PROJECT:
      return { ...state, projects: state.projects.filter((p) => p.id !== action.payload) };

    case ActionTypes.SET_RUNS:
      return { ...state, runs: action.payload || [] };

    case ActionTypes.SET_ACTIVITY:
      return { ...state, activity: action.payload || [] };

    case ActionTypes.SET_UI:
      return { ...state, ui: { ...state.ui, ...action.payload } };

    case ActionTypes.ADD_TOAST:
      return { ...state, ui: { ...state.ui, toasts: [...state.ui.toasts, action.payload] } };

    case ActionTypes.DISMISS_TOAST:
      return {
        ...state,
        ui: { ...state.ui, toasts: state.ui.toasts.filter((t) => t.id !== action.payload) },
      };

    case ActionTypes.RESET_ALL:
      return initialState;

    default:
      return state;
  }
}
