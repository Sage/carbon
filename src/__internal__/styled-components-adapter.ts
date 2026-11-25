import styledImport from "styled-components";

// Node loads styled-components v5 through its CommonJS entry, whose default
// value contains the styled function under `.default`. Bundlers may load the
// styled function directly from the package's ESM entry.
const styled: typeof styledImport =
  typeof styledImport === "function"
    ? styledImport
    : (styledImport as { default: typeof styledImport }).default;

export default styled;
export * from "styled-components";
