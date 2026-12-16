import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import path from "node:path";

const examples = [
  {
    name: "object ref on a native element",
    jsx: "<input ref={inputRef} {...props} />",
    errors: 1,
  },
  {
    name: "callback ref on a component",
    jsx: "<Input ref={onRef} {...props} />",
    errors: 1,
  },
  {
    name: "inline callback ref",
    jsx: "<Input ref={node => { local.current = node; }} {...props} />",
    errors: 1,
  },
  {
    name: "composed ref",
    jsx: "<Input ref={combinedRef} {...props} />",
    errors: 1,
  },
  {
    name: "multiple later spreads",
    jsx: "<Input ref={ref} {...first} {...second} />",
    errors: 2,
  },
  {
    name: "a later spread separated by ordinary props",
    jsx: "<Input {...first} ref={ref} disabled {...second} />",
    errors: 1,
  },
  {
    name: "member component",
    jsx: "<UI.Input ref={ref} {...props} />",
    errors: 1,
  },
  {
    name: "independent nested violations",
    jsx: "<Outer ref={outer} {...outerProps}><Inner ref={inner} {...innerProps} /></Outer>",
    errors: 2,
  },
  {
    name: "only the nested element is invalid",
    jsx: "<Outer ref={outer}><Inner ref={inner} {...props} /></Outer>",
    errors: 1,
  },
  {
    name: "spread before ref",
    jsx: "<Input {...props} ref={ref} />",
    errors: 0,
  },
  {
    name: "multiple spreads before ref",
    jsx: "<Input {...first} {...second} ref={ref} />",
    errors: 0,
  },
  {
    name: "ordinary attributes after ref",
    jsx: "<input {...props} ref={ref} disabled />",
    errors: 0,
  },
  { name: "ref without spreads", jsx: "<Input ref={ref} />", errors: 0 },
  {
    name: "spreads without an explicit ref",
    jsx: "<Input {...first} {...second} />",
    errors: 0,
  },
  {
    name: "a child spread cannot overwrite its parent's ref",
    jsx: "<Outer ref={ref}><Inner {...props} /></Outer>",
    errors: 0,
  },
  {
    name: "an unrelated reference attribute",
    jsx: "<Input reference={ref} {...props} />",
    errors: 0,
  },
  {
    name: "a ref inside an object prop",
    jsx: "<Input options={{ ref }} {...props} />",
    errors: 0,
  },
];

const files = [
  "src/ref-order-example.jsx",
  "src/components/button/button.component.tsx",
  "src/components/button/button.stories.tsx",
  "src/components/button/button.test.tsx",
  "src/components/button/button.pw.tsx",
  "src/components/accordion/components.test-pw.tsx",
];
const cases = files.flatMap((file) =>
  examples.map((example) => ({ ...example, file })),
);
let results;

beforeAll(() => {
  // Load the real flat config natively: it imports ESM-only tooling. Keep this
  // syntax-only probe independent of unrelated rules and TypeScript programs.
  const script = `
    import fs from "node:fs";
    import { ESLint, Linter } from "eslint";
    const eslint = new ESLint();
    const linter = new Linter();
    const cases = JSON.parse(fs.readFileSync(0, "utf8"));
    const configs = new Map();
    const results = [];
    for (const entry of cases) {
      if (!configs.has(entry.file)) {
        configs.set(entry.file, await eslint.calculateConfigForFile(entry.file));
      }
      const config = configs.get(entry.file);
      if (!config) throw new Error("No ESLint configuration for " + entry.file);
      const rule = config.rules["no-restricted-syntax"];
      const messages = linter.verify("const example = " + entry.jsx + ";", [{
        files: ["**/*.{jsx,tsx}"],
        languageOptions: {
          ...config.languageOptions,
          parserOptions: { ...config.languageOptions.parserOptions, project: false },
        },
        rules: { "no-restricted-syntax": rule },
      }], { filename: entry.file });
      results.push({ rule, messages });
    }
    process.stdout.write(JSON.stringify(results));
  `;
  const result = spawnSync(
    process.execPath,
    ["--input-type=module", "-e", script],
    {
      cwd: path.resolve(__dirname, "../.."),
      input: JSON.stringify(cases),
      encoding: "utf8",
      timeout: 30000,
    },
  );
  assert.equal(result.error, undefined);
  assert.equal(result.stderr, "");
  assert.equal(result.status, 0, result.stderr);
  results = JSON.parse(result.stdout);
});

test.each(cases.map((entry, index) => ({ ...entry, index })))(
  "$file: $name",
  ({ errors, index }) => {
    const result = results[index];
    expect(result.rule[0]).toBe(2);
    expect(result.messages.some((message) => message.fatal)).toBe(false);
    expect(result.messages).toHaveLength(errors);
    result.messages.forEach((message) => {
      expect(message.ruleId).toBe("no-restricted-syntax");
      expect(message.severity).toBe(2);
      expect(message.message).toBe(
        "Spread props before the explicit ref so the ref cannot be overwritten.",
      );
      expect(message.nodeType).toBe("JSXSpreadAttribute");
      expect(message.fix).toBeUndefined();
      expect(message.suggestions).toBeUndefined();
    });
  },
);
