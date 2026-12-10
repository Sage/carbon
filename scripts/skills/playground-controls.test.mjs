import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import extractDocumentedControls from "./playground-controls.mjs";

test("reads only explicit literal control lists tied to imported stories", () => {
  assert.deepEqual(
    extractDocumentedControls(`
import * as Stories from "./component.stories";
<Controls of={Stories.Playground} include={["size", 'checked']} />
<Controls of={Stories.Playground} include={[...names]} />
<Controls of={Stories.Playground} include={names} />
<Controls of={Stories.Playground} />
<Controls of={Other.Playground} include={["hidden"]} />
\`\`\`mdx
<Controls of={Stories.Playground} include={["exampleOnly"]} />
\`\`\`
`),
    [
      {
        module: "./component.stories",
        story: "Playground",
        names: ["size", "checked"],
      },
    ],
  );
});

function skill(component) {
  return readFileSync(
    new URL(
      `../../skills/carbon-react/components/${component}.md`,
      import.meta.url,
    ),
    "utf8",
  );
}

test("discovers documented public controls for curated and legacy skills", () => {
  const controls = (component) =>
    skill(component)
      .split("Documented component controls: ")[1]
      ?.split("\n")[0];
  assert.match(controls("pill"), /`variant`/);
  assert.equal(controls("skeleton"), "`lines`, `disableAnimation`.");
  assert.match(controls("table"), /`stickyColumn`/);
  assert.doesNotMatch(controls("table"), /`feature`|`currentPage`/);
  assert.match(controls("data-grid"), /`stickyHeader`/);
  assert.doesNotMatch(controls("data-grid"), /playgroundPinnedColumns/);
  assert.doesNotMatch(
    skill("data-grid"),
    /filterable|FilterableSelect|@skillHidden/,
  );
  assert.doesNotMatch(skill("skeleton"), /^### Playground$/m);
});
