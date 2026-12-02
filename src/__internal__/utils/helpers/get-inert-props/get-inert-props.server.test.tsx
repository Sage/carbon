import React, { version } from "react";
import { renderToString } from "react-dom/server";
import getInertProps from ".";

test("renders inert on the server using a boolean attribute's HTML representation", () => {
  const view = renderToString(<button {...getInertProps(true)}>Action</button>);
  expect(view).toMatch(/^<button\b[^>]*\binert=""[^>]*>Action<\/button>$/);
});

test("omits inert on the server when disabled", () => {
  const view = renderToString(
    <button {...getInertProps(false)}>Action</button>,
  );
  expect(view).not.toMatch(/\binert=/);
  expect(view).toContain(">Action</button>");
});

test.each(["", "false", "custom", 0, 12, {}, [], ["a", "b"], BigInt(0)])(
  "retains the legacy inert value %p during server rendering",
  (inert) => {
    const view = renderToString(
      <button {...getInertProps(inert)}>Action</button>,
    );
    const expectedValue =
      Number.parseInt(version, 10) >= 19 ? "" : String(inert);
    expect(view).toContain(`inert="${expectedValue}"`);
  },
);
