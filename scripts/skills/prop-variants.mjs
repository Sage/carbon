import { SyntaxKind } from "ts-morph";
import {
  extractDefaultsFromDeclaration,
  getLiteralUnionValues,
} from "./prop-extraction.mjs";

// For example, ProgressTracker renders ProgressTrackerBar and ProgressTrackerRing.
// Find the exported props type used by each and read its defaults from that
// component. Ignore exported types that aren't used by those components.
export default function discoverPropVariants(
  entryFile,
  componentName,
  // eslint-disable-next-line no-console -- Report skipped variant documentation during generation.
  warn = (message) => console.warn(message),
) {
  const exports = entryFile.getExportedDeclarations();
  const wrapper = (
    exports.get(componentName) ??
    exports.get("default") ??
    []
  ).find(
    (declaration) =>
      declaration.isKind(SyntaxKind.VariableDeclaration) ||
      declaration.isKind(SyntaxKind.FunctionDeclaration),
  );
  if (!wrapper) return [];
  const implementations = [
    ...wrapper.getDescendantsOfKind(SyntaxKind.JsxSelfClosingElement),
    ...wrapper.getDescendantsOfKind(SyntaxKind.JsxOpeningElement),
  ]
    .map((element) => element.getTagNameNode().getSymbol())
    .flatMap(
      (symbol) =>
        (symbol?.getAliasedSymbol() ?? symbol)?.getDeclarations() ?? [],
    )
    .filter(
      (node) =>
        node.isKind(SyntaxKind.VariableDeclaration) ||
        node.isKind(SyntaxKind.FunctionDeclaration),
    );
  const variants = [];
  for (const [name, declarations] of exports) {
    if (!name.startsWith(componentName) || !name.endsWith("Props")) continue;
    const node = declarations.find(
      (declaration) =>
        declaration.isKind(SyntaxKind.InterfaceDeclaration) ||
        declaration.isKind(SyntaxKind.TypeAliasDeclaration),
    );
    if (!node) continue;
    const matching = implementations.filter((implementation) => {
      if (implementation.getSourceFile() !== node.getSourceFile()) return false;
      const fn = implementation.isKind(SyntaxKind.VariableDeclaration)
        ? implementation.getInitializer()
        : implementation;
      const parameter =
        fn &&
        (fn.isKind(SyntaxKind.ArrowFunction) ||
          fn.isKind(SyntaxKind.FunctionDeclaration) ||
          fn.isKind(SyntaxKind.FunctionExpression))
          ? fn.getParameters()[0]
          : undefined;
      return parameter?.getTypeNode()?.getText() === node.getName();
    });
    if (matching.length !== 1) continue;
    variants.push({
      propsDefinition: { name, node },
      defaults: extractDefaultsFromDeclaration(matching[0]),
    });
  }
  if (variants.length < 2) return [];
  const candidates = variants[0].propsDefinition.node
    .getType()
    .getProperties()
    .map((symbol) => symbol.getName())
    .filter((name) => {
      const values = variants.map(({ propsDefinition }) => {
        const symbol = propsDefinition.node.getType().getProperty(name);
        if (!symbol) return undefined;
        const type = symbol.getTypeAtLocation(propsDefinition.node);
        const literals = getLiteralUnionValues(type);
        if (literals?.length === 1) return literals[0];
        return type.isStringLiteral() ? type.getLiteralValue() : undefined;
      });
      return (
        values.every((value) => typeof value === "string") &&
        new Set(values).size === variants.length
      );
    });
  if (candidates.length !== 1) {
    warn(
      `Skipping variant props tables for ${componentName}: cannot identify a unique variant selector (${candidates.join(", ") || "none found"}). Using the existing props table.`,
    );
    return [];
  }
  return variants.map((variant) => {
    const symbol = variant.propsDefinition.node
      .getType()
      .getPropertyOrThrow(candidates[0]);
    const type = symbol.getTypeAtLocation(variant.propsDefinition.node);
    const value = getLiteralUnionValues(type)?.[0] ?? type.getLiteralValue();
    return {
      ...variant,
      name: String(value).replace(/^./, (char) => char.toUpperCase()),
    };
  });
}
