import React from "react";
import { renderToString } from "react-dom/server";
import Textarea from ".";

test("reproduces generated IDs across server renders without browser globals", () => {
  const render = () =>
    renderToString(
      <Textarea
        label="Description"
        inputHint="Details"
        characterLimit={40}
        value="Sage"
        onChange={() => {}}
      />,
    );
  expect(render()).toBe(render());
});
