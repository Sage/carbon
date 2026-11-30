import React from "react";
import { renderHook } from "@testing-library/react";
import useStableId from ".";

test("keeps distinct, selector-safe IDs stable through Strict Mode rerenders", () => {
  const { result, rerender } = renderHook(
    () => [useStableId(), useStableId()],
    {
      wrapper: React.StrictMode,
    },
  );
  const initial = result.current;
  expect(initial[0]).not.toBe(initial[1]);
  initial.forEach((id) => expect(id).toMatch(/^carbon-[a-z0-9-]+$/));
  rerender();
  expect(result.current).toEqual(initial);
});

test("keeps a unique stable fallback when React useId is unavailable", () => {
  let useLegacyStableId = useStableId;
  jest.doMock("react", () => ({ ...React, useId: undefined }));
  try {
    jest.isolateModules(() => {
      useLegacyStableId = jest.requireActual(".").default;
    });
    const { result, rerender } = renderHook(() => [
      useLegacyStableId(),
      useLegacyStableId(),
    ]);
    const initial = result.current;
    expect(initial[0]).not.toBe(initial[1]);
    expect(initial[0]).toMatch(/^carbon-[a-f0-9]{8}-/);
    rerender();
    expect(result.current).toEqual(initial);
  } finally {
    jest.dontMock("react");
  }
});
