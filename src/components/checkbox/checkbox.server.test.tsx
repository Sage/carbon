import React from "react";
import { renderToString } from "react-dom/server";
import { Checkbox } from ".";

test("reproduces generated IDs across server renders without browser globals", () => {
  const render = () =>
    renderToString(
      <Checkbox
        label="Accept"
        inputHint="Terms"
        error="Required"
        checked={false}
        onChange={() => {}}
      />,
    );
  expect(render()).toBe(render());
});
