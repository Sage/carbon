import React from "react";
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
