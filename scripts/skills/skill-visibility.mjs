// @ts-check
import { ts } from "ts-morph";

/** @param {import("ts-morph").Node} node */
export function isHiddenFromSkills(node) {
  return hasHiddenTag(node.compilerNode);
}

/** @param {ts.Node} node */
function hasHiddenTag(node) {
  return ts
    .getJSDocTags(node)
    .some((tag) => tag.tagName.text === "skillHidden");
}

/**
 * Detect hidden property use by type, so an unrelated property with the same
 * name can still be used in a consumer example.
 * @param {import("ts-morph").SourceFile} file
 */
export function findHiddenSkillPropertyUses(file) {
  return findSkillPropertyUses(
    file,
    (symbol) =>
      !!symbol?.declarations?.length && symbol.declarations.every(hasHiddenTag),
  );
}

/**
 * @param {import("ts-morph").SourceFile} file
 * @param {(reason: string, type: string) => (string | number | boolean)[]} deprecatedValues
 */
export function findDeprecatedSkillPropertyUses(file, deprecatedValues) {
  const checker = file.getProject().getTypeChecker().compilerObject;
  return findSkillPropertyUses(file, (symbol, valueType) => {
    if (!symbol) return false;
    const tags = symbol
      .getJsDocTags(checker)
      .filter(({ name }) => name === "deprecated");
    return tags.some(({ text }) => {
      const reason = ts.displayPartsToString(text);
      const declaration = symbol.valueDeclaration ?? symbol.declarations?.[0];
      const propertyType =
        declaration && checker.getTypeOfSymbolAtLocation(symbol, declaration);
      const values = deprecatedValues(
        reason,
        propertyType ? checker.typeToString(propertyType) : "",
      );
      if (!values.length) return true;
      const types = valueType?.isUnion()
        ? valueType.types
        : valueType
          ? [valueType]
          : [];
      return types.some((type) =>
        values.some((value) =>
          type.isLiteral()
            ? String(type.value) === String(value)
            : checker.typeToString(type) === String(value),
        ),
      );
    });
  });
}

/**
 * @param {import("ts-morph").SourceFile} file
 * @param {(symbol: ts.Symbol | undefined, value?: ts.Type) => boolean} matchesProperty
 */
function findSkillPropertyUses(file, matchesProperty) {
  const checker = file.getProject().getTypeChecker().compilerObject;
  /** @type {{ name: string, line: number }[]} */
  const matches = [];
  const source = file.compilerNode;

  /** @param {ts.Type | undefined} type @param {string} name @param {ts.Type} [value] */
  const hasProperty = (type, name, value) => {
    if (!type) return false;
    if (matchesProperty(checker.getPropertyOfType(type, name), value))
      return true;
    return (
      type.isUnionOrIntersection() &&
      type.types.some((part) => hasProperty(part, name, value))
    );
  };

  /** @param {ts.Node} node @param {string} name */
  const record = (node, name) => {
    const line =
      source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    matches.push({ name, line });
  };

  /** @param {ts.Node} node */
  function visit(node) {
    if (
      ts.isJsxAttribute(node) ||
      ts.isPropertyAssignment(node) ||
      ts.isShorthandPropertyAssignment(node)
    ) {
      const nameNode = node.name;
      if (ts.isIdentifier(nameNode) || ts.isStringLiteral(nameNode)) {
        const name = nameNode.text;
        const { initializer } = node;
        const value = initializer
          ? ts.isJsxExpression(initializer)
            ? initializer.expression
            : initializer
          : ts.isShorthandPropertyAssignment(node)
            ? nameNode
            : undefined;
        const valueType = value
          ? checker.getTypeAtLocation(value)
          : ts.isJsxAttribute(node)
            ? checker.getTrueType()
            : undefined;
        if (
          matchesProperty(checker.getSymbolAtLocation(nameNode), valueType) ||
          hasProperty(checker.getContextualType(node.parent), name, valueType)
        )
          record(node, name);
      }
    } else if (ts.isPropertyAccessExpression(node)) {
      if (matchesProperty(checker.getSymbolAtLocation(node.name)))
        record(node, node.name.text);
    } else if (
      ts.isBindingElement(node) &&
      ts.isObjectBindingPattern(node.parent) &&
      !node.dotDotDotToken
    ) {
      const key = node.propertyName ?? node.name;
      if (
        (ts.isIdentifier(key) || ts.isStringLiteral(key)) &&
        hasProperty(checker.getTypeAtLocation(node.parent), key.text)
      )
        record(node, key.text);
    } else if (
      ts.isElementAccessExpression(node) &&
      ts.isStringLiteral(node.argumentExpression)
    ) {
      const name = node.argumentExpression.text;
      if (hasProperty(checker.getTypeAtLocation(node.expression), name))
        record(node, name);
    } else if (ts.isJsxSpreadAttribute(node) || ts.isSpreadAssignment(node)) {
      const target = checker.getContextualType(node.parent);
      const spread = checker.getTypeAtLocation(node.expression);
      for (const property of spread.getProperties()) {
        if (
          hasProperty(
            target,
            property.getName(),
            checker.getTypeOfSymbolAtLocation(property, node.expression),
          )
        )
          record(node, property.getName());
      }
    }
    ts.forEachChild(node, visit);
  }

  visit(source);
  return matches;
}
