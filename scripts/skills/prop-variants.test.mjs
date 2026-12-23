import assert from "node:assert/strict";
import test from "node:test";
import { Project } from "ts-morph";
import discoverPropVariants from "./prop-variants.mjs";

function fixture(discriminator = "variantType") {
  const project = new Project({
    useInMemoryFileSystem: true,
    compilerOptions: { strict: true, jsx: 2 },
  });
  project.createSourceFile(
    "/repo/bar.tsx",
    `
    export interface WidgetProps { ${discriminator}?: "bar"; position?: "top" | "bottom" }
    export default function Bar({ position = "top" }: WidgetProps) { return null; }
  `,
  );
  project.createSourceFile(
    "/repo/ring.tsx",
    `
    export type WidgetRingProps = { ${discriminator}: "ring"; position?: "inside" | "outside" };
    const Ring = ({ position = "outside" }: WidgetRingProps) => null;
    export default Ring;
  `,
  );
  project.createSourceFile(
    "/repo/widget.tsx",
    `
    import Bar from "./bar";
    import Ring from "./ring";
    export const Widget = (props: any) => props.${discriminator} === "ring" ? <Ring /> : <Bar />;
    export default Widget;
  `,
  );
  return project.createSourceFile(
    "/repo/index.ts",
    `
    export { default } from "./widget";
    export type { WidgetProps } from "./bar";
    export type { WidgetRingProps } from "./ring";
  `,
  );
}

for (const discriminator of ["variantType", "variant"]) {
  test(`discovers variants using ${discriminator} and their implementation defaults`, () => {
    const result = discoverPropVariants(fixture(discriminator), "Widget");
    assert.deepEqual(
      result.map((variant) => [
        variant.name,
        variant.propsDefinition.name,
        variant.defaults.get("position"),
      ]),
      [
        ["Bar", "WidgetProps", '"top"'],
        ["Ring", "WidgetRingProps", '"outside"'],
      ],
    );
  });
}

test("does not treat unrelated exported props as variants", () => {
  const entry = fixture();
  entry.addExportDeclaration({
    namedExports: [{ name: "WidgetOtherProps", isTypeOnly: true }],
    moduleSpecifier: "./other",
  });
  entry
    .getProject()
    .createSourceFile(
      "/repo/other.ts",
      'export type WidgetOtherProps = { variantType: "other" };',
    );
  assert.equal(discoverPropVariants(entry, "Widget").length, 2);
});

test("warns and falls back when multiple properties select variants", () => {
  const entry = fixture();
  const project = entry.getProject();
  project
    .getSourceFileOrThrow("/repo/bar.tsx")
    .replaceWithText(
      'export interface WidgetProps { variantType?: "bar"; kind: "bar" }; export default function Bar({}: WidgetProps) { return null; }',
    );
  project
    .getSourceFileOrThrow("/repo/ring.tsx")
    .replaceWithText(
      'export type WidgetRingProps = { variantType: "ring"; kind: "ring" }; const Ring = ({}: WidgetRingProps) => null; export default Ring;',
    );
  const warnings = [];
  assert.deepEqual(
    discoverPropVariants(entry, "Widget", (message) => warnings.push(message)),
    [],
  );
  assert.match(warnings[0], /Widget.*variantType.*kind.*existing props table/);
});

test("warns and falls back when no property selects variants", () => {
  const entry = fixture();
  const project = entry.getProject();
  project
    .getSourceFileOrThrow("/repo/bar.tsx")
    .replaceWithText(
      'export interface WidgetProps { position?: "top" }; export default function Bar({}: WidgetProps) { return null; }',
    );
  project
    .getSourceFileOrThrow("/repo/ring.tsx")
    .replaceWithText(
      'export type WidgetRingProps = { position?: "top" }; const Ring = ({}: WidgetRingProps) => null; export default Ring;',
    );
  const warnings = [];
  assert.deepEqual(
    discoverPropVariants(entry, "Widget", (message) => warnings.push(message)),
    [],
  );
  assert.match(warnings[0], /Widget.*none found.*existing props table/);
});
