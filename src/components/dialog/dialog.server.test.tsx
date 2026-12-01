import React from "react";
import { renderToString } from "react-dom/server";
import Dialog from ".";

test("reproduces generated IDs across server renders without browser globals", () => {
  const render = () =>
    renderToString(
      <Dialog open={false} title="Dialog">
        <span>Content</span>
      </Dialog>,
    );
  expect(render()).toBe(render());
});
