import assert from "node:assert/strict";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createDocgenProvider as createReactProvider } from "@storybook/react/internal/docgen-worker";
import { createDocgenProvider } from "./docgen-provider.mjs";

const fixture = (t) => {
  const projectRoot = mkdtempSync(path.join(os.tmpdir(), "carbon-docgen-"));
  t.after(() => rmSync(projectRoot, { recursive: true, force: true }));
  const file = path.join(projectRoot, "props.tsx");
  writeFileSync(
    file,
    `interface Props {
      /** @deprecated Use replacement instead. */
      old?: string;
      required: string;
    }
    interface OtherProps { old?: string; }`,
  );
  const prop = (name = "Props", fileName = "props.tsx") => ({
    parent: { name, fileName },
    declarations: [{ name, fileName }],
  });
  const component = {
    name: "Example",
    reactComponentMeta: {
      props: {
        old: prop(),
        required: prop(),
        other: prop("OtherProps"),
        marginTop: prop(
          "SpaceProps",
          "node_modules/@types/styled-system/index.d.ts",
        ),
        padding: prop(
          "SpaceProps",
          "C:\\project\\node_modules\\styled-system\\index.d.ts",
        ),
        helper: prop("StoryProps", ".storybook/props.ts"),
      },
    },
    argTypes: {
      old: { table: { category: "API", jsDocTags: { example: ["value"] } } },
      required: { type: { name: "string", required: true } },
      other: { description: "Local inherited prop" },
      custom: { description: "No declaration" },
      marginTop: {},
      padding: {},
      helper: {},
    },
  };
  return { projectRoot, file, component };
};

test("filters dependency/story props, retains local props and preserves metadata", async (t) => {
  const { projectRoot, component } = fixture(t);
  const payload = { ...component, id: "example", futureField: { keep: true } };
  const provide = createDocgenProvider({ projectRoot })(async () => payload);
  const result = await provide({});
  assert.deepEqual(Object.keys(result.argTypes), [
    "old",
    "required",
    "other",
    "custom",
  ]);
  assert.deepEqual(result.argTypes.old.table, {
    category: "API",
    jsDocTags: {
      example: ["value"],
      deprecated: "Use replacement instead.",
    },
  });
  assert.strictEqual(result.argTypes.required, component.argTypes.required);
  assert.strictEqual(result.argTypes.other, component.argTypes.other);
  assert.strictEqual(result.reactComponentMeta, component.reactComponentMeta);
  assert.strictEqual(result.futureField, payload.futureField);
  assert.equal(payload.argTypes.old.table.jsDocTags.deprecated, undefined);
  assert.ok(payload.argTypes.marginTop);
});

test("adapts subcomponents even when the main component has no props", async (t) => {
  const { projectRoot, component } = fixture(t);
  const payload = { id: "example", subcomponents: { Child: component } };
  const result = await createDocgenProvider({ projectRoot })(
    async () => payload,
  )({});
  assert.equal(result.subcomponents.Child.argTypes.marginTop, undefined);
  assert.equal(
    result.subcomponents.Child.argTypes.old.table.jsDocTags.deprecated,
    "Use replacement instead.",
  );
});

test("matches the declaring interface and refreshes tags between queries", async (t) => {
  const { projectRoot, file, component } = fixture(t);
  component.reactComponentMeta.props.old.parent.name = "OtherProps";
  component.reactComponentMeta.props.old.declarations[0].name = "OtherProps";
  const provide = createDocgenProvider({ projectRoot })(async () => component);
  assert.equal(
    (await provide({})).argTypes.old.table.jsDocTags.deprecated,
    undefined,
  );
  writeFileSync(
    file,
    "interface OtherProps {\n /** @deprecated New guidance. */\n old?: string; }",
  );
  assert.equal(
    (await provide({})).argTypes.old.table.jsDocTags.deprecated,
    "New guidance.",
  );
});

test("passes through basic/absent payloads and propagates extraction failures", async () => {
  const middleware = createDocgenProvider({ projectRoot: process.cwd() });
  assert.equal(await middleware(async () => undefined)({}), undefined);
  const basic = {
    id: "example",
    jsDocTags: { deprecated: ["Component guidance"] },
  };
  assert.deepEqual(await middleware(async () => basic)({}), basic);
  await assert.rejects(
    middleware(async () => {
      throw new Error("Extraction failed");
    })({}),
    /Extraction failed/,
  );
});

test("adapts actual native Button, RadioButton and OptionTile subcomponent payloads", async () => {
  const native = (await createReactProvider())(async () => undefined);
  const provide = createDocgenProvider({ projectRoot: process.cwd() })(native);
  const entry = (id, importPath) => ({
    id: `${id}--default`,
    title: `Components/${id}`,
    name: "Default",
    type: "story",
    importPath,
    tags: [],
  });
  const button = await provide({
    entry: entry(
      "button",
      "./src/components/button/__next__/button.stories.tsx",
    ),
  });
  assert.equal(button.argTypes.marginTop, undefined);
  assert.equal(
    button.argTypes.buttonType.table.jsDocTags.deprecated,
    "Please use `variantType` prop instead.",
  );
  assert.equal(
    button.argTypes.variantType.table.defaultValue.summary,
    '"primary"',
  );
  assert.ok(button.argTypes.variantType.type.value.includes("subtle"));

  const radio = await provide({
    entry: entry(
      "radio-button",
      "./src/components/radio-button/radio-button.stories.tsx",
    ),
  });
  const child = radio.subcomponents.RadioButton;
  assert.ok(child.argTypes.id);
  assert.equal(child.argTypes.marginTop, undefined);
  assert.ok(child.argTypes.error.table.jsDocTags.deprecated);

  const optionTile = await provide({
    entry: entry(
      "option-tile",
      "./src/components/option-tile/option-tile.stories.tsx",
    ),
  });
  const group = optionTile.subcomponents.OptionTileGroup;
  assert.ok(group.argTypes.legend);
  assert.equal(group.argTypes.selectionType.type.required, true);
  assert.deepEqual(group.argTypes.selectionType.type.value, [
    "single",
    "multiple",
  ]);
  assert.ok(group.argTypes["aria-label"]);
});
