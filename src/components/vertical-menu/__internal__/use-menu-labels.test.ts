import { act, renderHook } from "@testing-library/react";
import useMenuLabels from "./use-menu-labels";

it("shows a newly focused label after Escape even while the pointer remains on the dismissed item", () => {
  const { result } = renderHook(() => useMenuLabels(true));
  act(() => {
    result.current.dispatch({ type: "focus", id: "home" });
    result.current.dispatch({ type: "hover", id: "banking" });
    result.current.dispatch({ type: "dismiss" });
  });
  expect(result.current.visibleId).toBeNull();

  act(() => {
    result.current.dispatch({ type: "focus", id: "transactions" });
  });
  expect(result.current.visibleId).toBe("transactions");
});

it("keeps the current hovered label when a previous item sends a late leave event", () => {
  const { result } = renderHook(() => useMenuLabels(true));
  act(() => {
    result.current.dispatch({ type: "hover", id: "home" });
    result.current.dispatch({ type: "hover", id: "banking" });
    result.current.dispatch({ type: "leave", id: "home" });
  });
  expect(result.current.visibleId).toBe("banking");
});

it("removes a focused item without losing another item's hovered label", () => {
  const { result } = renderHook(() => useMenuLabels(true));
  act(() => {
    result.current.dispatch({ type: "focus", id: "home" });
    result.current.dispatch({ type: "hover", id: "banking" });
    result.current.dispatch({ type: "remove", id: "home" });
  });
  expect(result.current.visibleId).toBe("banking");
  act(() => result.current.dispatch({ type: "leave", id: "banking" }));
  expect(result.current.visibleId).toBeNull();
});
