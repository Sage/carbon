import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { Project } from "ts-morph";
import collectStoryDependencies from "./story-dependencies.mjs";

function extract(code) {
  const project = new Project({ useInMemoryFileSystem: true });
  const file = project.createSourceFile("story.tsx", code);
  return collectStoryDependencies([
    file.getVariableDeclarationOrThrow("render").getInitializerOrThrow(),
  ]);
}

test("collects transitive bindings in source order and preserves import aliases", () => {
  const result = extract(`
    import { useState as useLocalState, useRef } from "react";
    import type { External } from "./types";
    type Item = { data?: External; child?: Item };
    const defaults: Item[] = [];
    const unused = useRef;
    const useItems = () => useLocalState(defaults);
    const render = () => {
      const [items] = useItems();
      const defaults = items;
      return { defaults };
    };
  `);
  assert.deepEqual(result.declarations, [
    "type Item = { data?: External; child?: Item };",
    "const defaults: Item[] = [];",
    "const useItems = () => useLocalState(defaults);",
  ]);
  assert.deepEqual(
    result.imports.map((node) => node.getText()),
    ["useState as useLocalState", "External"],
  );
});

test("reports unsupported module bindings", () => {
  assert.throws(
    () => extract("const one = 1, two = 2; const render = () => one;"),
    /Unsupported module declaration referenced by one/,
  );
});

test("reports direct circular initializers with the binding chain", () => {
  assert.throws(
    () =>
      extract(
        "const a: number = b; const b: number = a; const render = () => a;",
      ),
    /Circular initializer dependency: a -> b -> a/,
  );
});

test("keeps mutually recursive helpers and types", () => {
  const result = extract(`
    type A = { b?: B };
    type B = { a?: A };
    const a = (value: B) => value.a && b(value.a);
    const b = (value: A): unknown => value.b && a(value.b);
    const render = () => a({});
  `);
  assert.equal(result.declarations.length, 4);
});

test("rejects examples exceeding the local declaration limit", () => {
  const declarations = Array.from(
    { length: 81 },
    (_, index) => `const item${index} = ${index ? `item${index - 1}` : "0"};`,
  );
  assert.throws(
    () => extract(`${declarations.join("\n")} const render = () => item80;`),
    /exceeds 80 local declarations/,
  );
});

test("the generated Data Grid recipe includes helpers and public action bindings", () => {
  const markdown = readFileSync(
    new URL(
      "../../skills/carbon-react/examples/data-grid/validation-and-error-summary.md",
      import.meta.url,
    ),
    "utf8",
  );
  assert.match(markdown, /const useInvoiceColumns =/);
  assert.match(markdown, /const getDescriptionErrors =/);
  assert.match(
    markdown,
    /import \{[^\n]*ActionPopoverItem[^\n]*\} from "carbon-react\/lib\/components\/action-popover";/,
  );
  assert.doesNotMatch(markdown, /\.component["']|@storybook/);
});
