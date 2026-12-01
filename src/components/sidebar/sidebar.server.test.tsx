import React from "react";
import { renderToString } from "react-dom/server";
import Sidebar from ".";

test("reproduces generated IDs across server renders without browser globals", () => {
  const render = () =>
    renderToString(
      <Sidebar open={false} header="Sidebar">
        <span>Content</span>
      </Sidebar>,
    );
  expect(render()).toBe(render());
});
