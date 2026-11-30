import React from "react";
import { renderToString } from "react-dom/server";
import useStableId from ".";

const Fields = () => {
  const first = useStableId();
  const second = useStableId();
  return (
    <>
      <input id={first} />
      <input id={second} />
    </>
  );
};

test("reproduces server IDs for the same tree and separates independently prefixed roots", () => {
  const render = (identifierPrefix: string) =>
    renderToString(
      <React.StrictMode>
        <Fields />
      </React.StrictMode>,
      { identifierPrefix },
    );
  const view = render("one-");
  expect(render("one-")).toBe(view);
  expect(render("two-")).not.toBe(view);
  const ids = [...view.matchAll(/id="([^"]+)"/g)].map((match) => match[1]);
  expect(new Set(ids).size).toBe(2);
});
