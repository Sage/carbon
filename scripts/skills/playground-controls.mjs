// @ts-check
import { ts } from "ts-morph";

/**
 * Read explicit Storybook Controls allowlists from MDX. Only recognize literal
 * lists and namespace story imports. Dynamic expressions are left to Storybook.
 * @param {string} mdx
 */
export default function extractDocumentedControls(mdx) {
  const source = mdx.replace(/^```[^\n]*\n[\s\S]*?^```[^\n]*$/gm, "");
  const imports = new Map(
    Array.from(
      source.matchAll(
        /^import\s+\*\s+as\s+(\w+)\s+from\s+["'](\.[^"']+)["']/gm,
      ),
      ([, alias, module]) => [alias, module],
    ),
  );
  const controls = [];
  for (const [block] of source.matchAll(/<Controls\b[\s\S]*?\/>/g)) {
    const reference = block.match(/\bof=\{\s*(\w+)\.(\w+)\s*\}/);
    const include = block.match(/\binclude=\{\s*(\[[\s\S]*?\])\s*\}/);
    if (!reference || !include || /\bexclude\s*=/.test(block)) continue;
    const module = imports.get(reference[1]);
    if (!module) continue;
    const file = ts.createSourceFile(
      "controls.ts",
      include[1],
      ts.ScriptTarget.Latest,
    );
    const statement = file.statements[0];
    if (!statement || !ts.isExpressionStatement(statement)) continue;
    const list = statement.expression;
    if (
      !ts.isArrayLiteralExpression(list) ||
      !list.elements.every(ts.isStringLiteral)
    )
      continue;
    controls.push({
      module,
      story: reference[2],
      names: list.elements.map((item) => item.text),
    });
  }
  return controls;
}
