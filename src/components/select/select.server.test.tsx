import React from "react";
import { renderToString } from "react-dom/server";
import { Select, Option } from ".";

test("reproduces generated IDs across server renders without browser globals", () => {
  const render = () =>
    renderToString(
      <Select
        label="Country"
        inputHint="Choose one"
        value="one"
        onChange={() => {}}
      >
        <Option value="one" text="One" />
      </Select>,
    );
  expect(render()).toBe(render());
});
