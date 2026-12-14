import React from "react";
import { render, screen } from "@testing-library/react";
import RefComposer from "./ref-composer.component";

test("keeps refs stable with fresh render callbacks and detaches a replaced ref", () => {
  const objectRef = React.createRef<HTMLInputElement>();
  const cleanup = jest.fn();
  const first = jest.fn(() => cleanup);
  const second = jest.fn<void, [HTMLInputElement | null]>();
  const example = (ref: React.RefCallback<HTMLInputElement>) => (
    <RefComposer refs={[objectRef, ref]}>
      {(combinedRef) => <input aria-label="Control" ref={combinedRef} />}
    </RefComposer>
  );
  const { rerender, unmount } = render(example(first));
  const input = screen.getByRole("textbox");
  rerender(example(first));
  expect(first).toHaveBeenCalledTimes(1);
  expect(cleanup).not.toHaveBeenCalled();
  expect(objectRef.current).toBe(input);
  rerender(example(second));
  expect(cleanup).toHaveBeenCalledTimes(1);
  expect(second).toHaveBeenCalledTimes(1);
  expect(second).toHaveBeenLastCalledWith(input);
  expect(objectRef.current).toBe(input);
  expect(screen.getByRole("textbox")).toBe(input);
  unmount();
  expect(cleanup).toHaveBeenCalledTimes(1);
  expect(second).toHaveBeenLastCalledWith(null);
  expect(objectRef.current).toBeNull();
});
