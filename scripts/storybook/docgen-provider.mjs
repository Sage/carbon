import { readFileSync } from "node:fs";
import path from "node:path";
import ts from "typescript";

const isDocumentedProp = (prop) => {
  const parentFile = prop?.parent?.fileName?.replaceAll("\\", "/");
  return (
    !parentFile ||
    (!parentFile.includes(".storybook") &&
      !/(^|\/)node_modules\//.test(parentFile))
  );
};

const readDeprecations = (fileName) => {
  const source = ts.createSourceFile(
    fileName,
    readFileSync(fileName, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
  const declarations = new Map();
  const visit = (node, owner) => {
    const declaration =
      ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)
        ? node.name.text
        : owner;
    if (ts.isPropertySignature(node)) {
      const tag = ts.getJSDocDeprecatedTag(node);
      if (tag && declaration) {
        const props = declarations.get(declaration) ?? new Map();
        props.set(
          node.name.getText(source).replace(/^["']|["']$/g, ""),
          ts.getTextOfJSDocComment(tag.comment)?.trim() ||
            "This prop is deprecated.",
        );
        declarations.set(declaration, props);
      }
      return;
    }
    ts.forEachChild(node, (child) => visit(child, declaration));
  };
  visit(source);
  return declarations;
};

/**
 * Adapt the native React docgen payload, without replacing extraction or story
 * argTypes. The provider API is experimental; recheck it on Storybook upgrades.
 * @type {import("storybook/internal/types").DocgenWorkerModule<{ projectRoot: string }>["createDocgenProvider"]}
 */
// eslint-disable-next-line import/prefer-default-export -- Storybook's worker requires this named export.
export const createDocgenProvider =
  ({ projectRoot }) =>
  (next) =>
  async (input) => {
    const payload = await next(input);
    if (!payload) return payload;

    // Per-query caching shares reads across props/tabs without stale tags in dev.
    const files = new Map();
    const adapt = (component) => {
      const props = component.reactComponentMeta?.props;
      if (!props || !component.argTypes) return component;

      const argTypes = Object.fromEntries(
        Object.entries(component.argTypes)
          .filter(([name]) => isDocumentedProp(props[name]))
          .map(([name, argType]) => {
            const prop = props[name];
            const declarations =
              prop?.declarations ?? (prop?.parent ? [prop.parent] : []);
            let deprecated;
            for (const declaration of declarations) {
              const fileName = path.resolve(projectRoot, declaration.fileName);
              if (!files.has(fileName)) {
                files.set(fileName, readDeprecations(fileName));
              }
              deprecated = files.get(fileName).get(declaration.name)?.get(name);
              if (deprecated) break;
            }
            return [
              name,
              deprecated
                ? {
                    ...argType,
                    table: {
                      ...argType.table,
                      jsDocTags: {
                        ...argType.table?.jsDocTags,
                        deprecated,
                      },
                    },
                  }
                : argType,
            ];
          }),
      );
      return { ...component, argTypes };
    };

    return {
      ...adapt(payload),
      ...(payload.subcomponents && {
        subcomponents: Object.fromEntries(
          Object.entries(payload.subcomponents).map(([name, component]) => [
            name,
            adapt(component),
          ]),
        ),
      }),
    };
  };
