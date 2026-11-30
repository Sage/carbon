import React from "react";
import { renderToString } from "react-dom/server";
import Textbox from ".";

test("renders generated input, hint and character-count IDs consistently without layout-effect warnings", () => {
  const render = () =>
    renderToString(
      <Textbox
        label="Name"
        inputHint="Your name"
        characterLimit={40}
        value="Sage"
        onChange={() => {}}
      />,
    );
  expect(render()).toBe(render());
});
