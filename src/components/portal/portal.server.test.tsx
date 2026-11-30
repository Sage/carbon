import React from "react";
import { renderToString } from "react-dom/server";
import Portal from "./portal";

test("when rendering `Portal` component in a server-side environment, a React portal is not rendered", () => {
  const view = renderToString(<Portal>Hello world</Portal>);
  expect(view).not.toMatch(/Hello world/);
});

test("reproduces its generated entrance ID across server renders", () => {
  const render = () => renderToString(<Portal>Content</Portal>);
  expect(render()).toBe(render());
});
