import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToString } from "react-dom/server";
import { ServerStyleSheet } from "styled-components";
import { Button } from "carbon-react/lib";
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
  const app = React.createElement(Button, null, "Smoke test");

  const html = renderToString(sheet.collectStyles(app));
  const css = sheet.getStyleTags();

  assert.match(html, /Smoke test/);
  assert.match(css, /data-styled/);
  process.stdout.write(
    "Rendering, imports, assets and CSS collection passed.\n",
  );
} finally {
  sheet.seal();
}
