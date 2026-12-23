import { Dispatch, useEffect, useMemo, useReducer } from "react";

type LabelAction =
  | { type: "focus" | "blur" | "hover" | "leave" | "remove"; id: string }
  | { type: "dismiss" | "reset" };

interface LabelState {
  focusedId: string | null;
  hoveredId: string | null;
  focusDismissed: boolean;
  hoverDismissed: boolean;
}

const initialState: LabelState = {
  focusedId: null,
  hoveredId: null,
  focusDismissed: false,
  hoverDismissed: false,
};

const reducer = (state: LabelState, action: LabelAction): LabelState => {
  switch (action.type) {
    case "focus":
      return { ...state, focusedId: action.id, focusDismissed: false };
    case "blur":
      return state.focusedId === action.id
        ? { ...state, focusedId: null }
        : state;
    case "hover":
      return { ...state, hoveredId: action.id, hoverDismissed: false };
    case "leave":
      return state.hoveredId === action.id
        ? { ...state, hoveredId: null }
        : state;
    case "remove":
      if (state.focusedId !== action.id && state.hoveredId !== action.id)
        return state;
      return {
        ...state,
        focusedId: state.focusedId === action.id ? null : state.focusedId,
        hoveredId: state.hoveredId === action.id ? null : state.hoveredId,
      };
    case "dismiss":
      return { ...state, focusDismissed: true, hoverDismissed: true };
    case "reset":
      return initialState;
  }
};

export interface MenuLabels {
  visibleId: string | null;
  dispatch: Dispatch<LabelAction>;
}

export default function useMenuLabels(collapsed: boolean): MenuLabels {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    if (!collapsed) dispatch({ type: "reset" });
  }, [collapsed]);

  return useMemo(
    () => ({
      visibleId:
        state.hoveredId !== null && !state.hoverDismissed
          ? state.hoveredId
          : state.focusDismissed
            ? null
            : state.focusedId,
      dispatch,
    }),
    [state],
  );
}
