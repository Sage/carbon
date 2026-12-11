import assert from "node:assert/strict";
import test from "node:test";
import { Project } from "ts-morph";
import {
  findDeprecatedSkillPropertyUses,
  findHiddenSkillPropertyUses,
} from "./skill-visibility.mjs";

test("detects deprecated props on child JSX and deprecated literal values through variables and spreads", () => {
  const project = new Project({ useInMemoryFileSystem: true });
  const file = project.createSourceFile(
    "example.tsx",
    `
    declare namespace JSX { interface Element {} }
    interface ChildProps {
      /** @deprecated Use label. */
      legacyLabel?: string;
      label?: string;
      /** @deprecated \`old\` is deprecated. Use \`new\`. */
      variant?: "old" | "new";
    }
    declare function Child(props: ChildProps): JSX.Element;
    declare function Unrelated(props: { legacyLabel: string }): JSX.Element;
    const old = "old";
    const extra = { variant: old } as const;
    const parent = () => <Child legacyLabel="Legacy" variant={old} />;
    const spread = () => <Child {...extra} />;
    const supported = () => <Child variant="new" />;
    const unrelated = () => <Unrelated legacyLabel="Still supported" />;
  `,
  );
  assert.deepEqual(
    findDeprecatedSkillPropertyUses(file, (reason) =>
      reason.startsWith("`old` is deprecated") ? ["old"] : [],
    ).map(({ name }) => name),
    ["legacyLabel", "variant", "variant"],
  );
});

test("detects hidden JSX props, nested options, and spreads by their destination type", () => {
  const project = new Project({ useInMemoryFileSystem: true });
  const file = project.createSourceFile(
    "example.tsx",
    `
    declare namespace JSX {
      interface Element {}
    }
    interface Props {
      /** @skillHidden */
      internal?: boolean;
      columns?: ({ type: "text" } | {
        type: "dropdown";
        /** @skillHidden */
        filterable?: boolean;
      })[];
    }
    declare function Grid(props: Props): JSX.Element;
    const extra = { internal: true };
    const columnExtra = { filterable: true };
    const unrelated = { filterable: true };
    const example = <Grid internal columns={[{ type: "dropdown", filterable: true }]} />;
    const spread = <Grid {...extra} columns={[{ type: "dropdown", ...columnExtra }]} />;
    const unrelatedUse = unrelated.filterable;
  `,
  );
  assert.deepEqual(
    findHiddenSkillPropertyUses(file).map(({ name }) => name),
    ["internal", "filterable", "internal", "filterable"],
  );
});

test("detects hidden options on a generic mapped union like Data Grid columns", () => {
  const project = new Project({ useInMemoryFileSystem: true });
  project.createSourceFile(
    "grid.ts",
    `
    export type Column<T> = { [K in keyof T]: {
      field: K;
      /** @skillHidden */
      filterable?: boolean;
    } }[keyof T];
  `,
  );
  const file = project.createSourceFile(
    "example.tsx",
    `
    import type { Column } from "./grid";
    const hidden = { filterable: true };
    const columns: Column<{ description: string }>[] = [
      { field: "description", filterable: true },
      { field: "description", ...hidden },
    ];
    const { filterable } = columns[0];
    const value = columns[0].filterable;
  `,
  );
  assert.deepEqual(
    findHiddenSkillPropertyUses(file).map(({ name }) => name),
    ["filterable", "filterable", "filterable", "filterable"],
  );
});
