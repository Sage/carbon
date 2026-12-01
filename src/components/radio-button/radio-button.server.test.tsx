import React from "react";
import { renderToString } from "react-dom/server";
import { RadioButton, RadioButtonGroup } from ".";

test("reproduces generated IDs across server renders without browser globals", () => {
  const render = () =>
    renderToString(
      <RadioButtonGroup name="choices" value="" onChange={() => {}}>
        <RadioButton label="Choice" inputHint="Pick one" value="one" />
      </RadioButtonGroup>,
    );
  expect(render()).toBe(render());
});
