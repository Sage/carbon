// @ts-check
import { Node, SyntaxKind } from "ts-morph";

const declarationLimit = 80;

/**
 * Collect module-scope dependencies by binding, preserving source order.
 * Recursive references are allowed: visiting a declaration twice does not
 * imply that it is evaluated twice or that a type cycle is invalid.
 * @param {import("ts-morph").Node[]} roots
 */
export default function collectStoryDependencies(roots) {
  const source = roots[0].getSourceFile();
  /** @type {Set<import("ts-morph").Node>} */
  const declarations = new Set();
  /** @type {Set<import("ts-morph").Node>} */
  const imports = new Set();
  /** @type {Map<import("ts-morph").Node, Map<import("ts-morph").Node, string>>} */
  const eagerDependencies = new Map();
  const queue = [...roots];
  for (const node of queue) {
    for (const identifier of node
      .getDescendantsOfKind(SyntaxKind.Identifier)
      .concat(Node.isIdentifier(node) ? [node] : [])) {
      const parent = identifier.getParent();
      const symbol = Node.isShorthandPropertyAssignment(parent)
        ? parent.getValueSymbol()
        : identifier.getSymbol();
      for (const declaration of symbol?.getDeclarations() ?? []) {
        if (declaration.getSourceFile() !== source) continue;
        if (
          Node.isImportClause(declaration) ||
          Node.isImportSpecifier(declaration) ||
          Node.isNamespaceImport(declaration)
        ) {
          imports.add(declaration);
          continue;
        }
        const statement =
          declaration
            .getParentIfKind(SyntaxKind.VariableDeclarationList)
            ?.getParent() ?? declaration;
        if (
          statement.getParent() !== source ||
          roots.some((root) => root === statement)
        )
          continue;
        if (
          isEagerInitializerReference(node, identifier) &&
          Node.isVariableStatement(statement)
        ) {
          const edges = eagerDependencies.get(node) ?? new Map();
          edges.set(statement, identifier.getText());
          eagerDependencies.set(node, edges);
        }
        if (declarations.has(statement)) continue;
        if (
          !(
            Node.isVariableStatement(statement) ||
            Node.isFunctionDeclaration(statement) ||
            Node.isInterfaceDeclaration(statement) ||
            Node.isTypeAliasDeclaration(statement) ||
            Node.isClassDeclaration(statement) ||
            Node.isEnumDeclaration(statement)
          ) ||
          (Node.isVariableStatement(statement) &&
            statement.getDeclarations().length !== 1)
        ) {
          throw new Error(
            `Unsupported module declaration referenced by ${identifier.getText()}`,
          );
        }
        declarations.add(statement);
        if (declarations.size > declarationLimit) {
          throw new Error(
            `Example exceeds ${declarationLimit} local declarations; select a smaller story`,
          );
        }
        queue.push(statement);
      }
    }
  }
  assertNoInitializationCycles(eagerDependencies);
  return {
    declarations: [...declarations]
      .sort((a, b) => a.getStart() - b.getStart())
      .map((node) => node.getText()),
    imports: [...imports].sort((a, b) => a.getStart() - b.getStart()),
  };
}

/** @param {import("ts-morph").Node} statement @param {import("ts-morph").Node} reference */
function isEagerInitializerReference(statement, reference) {
  if (!Node.isVariableStatement(statement)) return false;
  const initializer = statement.getDeclarations()[0]?.getInitializer();
  if (!initializer) return false;
  let node = reference;
  while (node !== statement) {
    if (Node.isFunctionLikeDeclaration(node) || Node.isTypeNode(node))
      return false;
    if (node === initializer) return true;
    const parent = node.getParent();
    if (!parent) break;
    node = parent;
  }
  return false;
}

/** @param {Map<import("ts-morph").Node, Map<import("ts-morph").Node, string>>} graph */
function assertNoInitializationCycles(graph) {
  const visited = new Set();
  const active = new Set();
  /** @param {import("ts-morph").Node} node @param {string[]} chain */
  function visit(node, chain) {
    if (active.has(node)) {
      throw new Error(
        `Circular initializer dependency: ${chain.join(" -> ")}. Move the shared value into an independent declaration or defer its evaluation.`,
      );
    }
    if (visited.has(node)) return;
    active.add(node);
    for (const [target, name] of graph.get(node) ?? [])
      visit(target, [...chain, name]);
    active.delete(node);
    visited.add(node);
  }
  for (const node of graph.keys()) {
    const name =
      node
        .asKind(SyntaxKind.VariableStatement)
        ?.getDeclarations()[0]
        ?.getName() ?? "(initializer)";
    visit(node, [name]);
  }
}
