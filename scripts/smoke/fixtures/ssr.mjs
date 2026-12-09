import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToString } from "react-dom/server";
import { ServerStyleSheet } from "styled-components";
import { Button, Option } from "carbon-react/lib";
import ExplicitButton from "carbon-react/lib/components/button/index";
import frFR from "carbon-react/lib/locales/fr-fr";
import { sageTheme } from "carbon-react/lib/style/themes";

assert.equal(Button, ExplicitButton);
assert.ok(frFR);
assert.ok(sageTheme);
assert.ok(
  readFileSync(
    new URL(import.meta.resolve("carbon-react/lib/style/fonts.css")),
    "utf8",
  ),
);

const sheet = new ServerStyleSheet();

try {
  const app = React.createElement(
    React.Fragment,
    null,
    React.createElement(Button, null, "Smoke test"),
    React.createElement(
      "ul",
      null,
      // Deliberately exercise this PR's inert migration while Option supports
      // the prop. Replace this fixture when that deprecated API is removed.
      React.createElement(Option, {
        inert: true,
        text: "Unavailable",
        value: "one",
      }),
    ),
  );

  const html = renderToString(sheet.collectStyles(app));
  const css = sheet.getStyleTags();

  assert.match(html, /Smoke test/);
  assert.match(html, /inert=""/);
  assert.match(css, /data-styled/);
  process.stdout.write(
    "Rendering, inert, imports, assets and CSS collection passed.\n",
  );
} finally {
  sheet.seal();
}
