import React from "react";
import { renderToString } from "react-dom/server";
import DateInput from ".";

test("reproduces generated IDs across server renders without browser globals", () => {
  const render = () =>
    renderToString(
      <DateInput
        label="Date"
        inputHint="Choose a date"
        value="2026-11-30"
        disablePortal={false}
        onChange={() => {}}
      />,
    );
  expect(render()).toBe(render());
});
