import React from "react";
import { renderToString } from "react-dom/server";
import { VerticalMenu, VerticalMenuItem } from ".";

it("renders an accessible collapsed link on the server without requiring a DOM reference", () => {
  const view = renderToString(
    <VerticalMenu collapsed aria-label="Navigation">
      <VerticalMenuItem title="Home" iconType="home" href="#home" />
    </VerticalMenu>,
  );

  expect(view).toContain('aria-label="Navigation"');
  expect(view).toContain('aria-label="Home"');
  expect(view).toContain('href="#home"');
});
