import resolve from "@rollup/plugin-node-resolve";
import json from "@rollup/plugin-json";
import url from "@rollup/plugin-url";
import terser from "@rollup/plugin-terser";
import fs from "node:fs";
import path from "path";
import glob from "glob";
import postcss from "rollup-plugin-postcss";
import swc from "rollup-plugin-swc3";
import copy from "rollup-plugin-copy";
import { visualizer } from "rollup-plugin-visualizer";
import packageJson from "./package.json" with { type: "json" };

const isDevelopment = process.env.NODE_ENV === "development";
const sanitizeForCSS = (str) => str.replace(/[^a-zA-Z0-9]/g, "_");
const sourceDir = path.resolve("src");
const styledComponentsAdapter = path.join(
  sourceDir,
  "__internal__/styled-components-adapter.ts",
);
const shouldUseStyledComponentsAdapter = (id, importer) =>
  id === "styled-components" &&
  importer?.startsWith(`${sourceDir}${path.sep}`) &&
  importer !== styledComponentsAdapter;

const explicitExternalPath = (id) => {
  if (/^lodash\/[^/]+$/.test(id) && !id.endsWith(".js")) {
    return `${id}.js`;
  }

  const match = id.match(
    /^(@atlaskit\/pragmatic-drag-and-drop(?:-hitbox)?)\/(.+)$/,
  );
  if (!match) return id;

  const [, packageName, subpath] = match;
  const entryPackageJson = path.resolve("node_modules", id, "package.json");
  // Atlaskit's ESM files contain extensionless relative imports that native
  // Node cannot resolve. Its published CommonJS entry works through Node's
  // ESM interop and stays external to Carbon's ESM output.
  const { main } = JSON.parse(fs.readFileSync(entryPackageJson, "utf8"));
  return `${packageName}/${path.posix.normalize(path.posix.join(subpath, main))}`;
};

export default {
  input: Object.fromEntries(
    glob
      .sync("src/**/*.{ts,tsx}", {
        ignore: [
          "**/*.types.ts",
          /** This is just a type file so ignored to avoid an empty chunk */
          "**/icon-type.ts",
          /** This is just a type file so ignored to avoid an empty chunk */
          "**/locale.ts",
          "**/*.test.ts",
          "**/*.spec.ts",
          "**/*.stories.ts",
          "**/*.test.tsx",
          "**/*.spec.tsx",
          "**/*.stories.tsx",
          "**/*.pw.tsx",
          "**/*.test-pw.tsx",
          "**/*.d.ts",
          /* Ignores SVGs, they are moved in post-build */
          "**/*.svg",
          "**/test-utils.ts",
          /* We only want to include the mocks and spec helpers intended for public use */
          "**/__spec_helper__/__internal__/**",
          /* ignoring the preview component as it's just for docs */
          "**/tokens-wrapper/__internal__/preview/**",
          /* don't build the TextEditor instance used in unit tests (TestEditor) */
          "**/text-editor/__internal__/TestEditor.component.tsx",
        ],
      })
      .map((file) => {
        // Normalize path separators for cross-platform compatibility
        const normalizedFile = file.replace(/\\/g, "/");

        return [
          /**
           * Removes `src/` as well as the file extension from each file
           * e.g. src/components/foo.js becomes components/foo
           * */
          path.posix.relative(
            "src",
            normalizedFile.slice(
              0,
              normalizedFile.length - path.extname(normalizedFile).length,
            ),
          ),
          /**
           * This creates absolute paths using path.resolve for cross-platform compatibility
           * */
          path.resolve(file),
        ];
      }),
  ),
  external: (id, importer) => {
    // Keep the peer external in the adapter itself; redirect Carbon's imports.
    if (id === "styled-components") {
      return !shouldUseStyledComponentsAdapter(id, importer);
    }

    // Don't externalise entry modules (resolved absolute paths)
    if (path.isAbsolute(id)) {
      return false;
    }

    // Don't externalise relative paths
    if (id.startsWith("./") || id.startsWith("../")) {
      return false;
    }

    // Externalise node_modules
    if (id.includes("node_modules")) {
      return true;
    }

    // Externalise specific packages
    if (["@swc/helpers", "react", "react-dom"].includes(id)) {
      return true;
    }

    // Externalise bare module imports (packages from node_modules)
    // This regex matches imports that don't start with ./ or ../ or /
    if (/^[^./]/.test(id)) {
      return true;
    }

    return false;
  },
  plugins: [
    {
      name: "styled-components-adapter",
      resolveId(id, importer) {
        if (shouldUseStyledComponentsAdapter(id, importer)) {
          return styledComponentsAdapter;
        }

        return null;
      },
    },
    resolve({
      extensions: [".js", ".jsx", ".ts", ".tsx"],
      preferBuiltins: true,
      browser: true,
      moduleDirectories: ["node_modules"],
      exportConditions: ["node", "default"],
    }),
    json(),
    url({ include: "**/*.svg" }),
    postcss({
      extract: true,
      minimize: !isDevelopment,
    }),
    swc({
      jsc: {
        parser: {
          syntax: "typescript",
          tsx: true,
          decorators: true,
        },
        transform: {
          react: {
            runtime: "automatic",
          },
          legacyDecorator: true,
          decoratorVersion: "2022-03",
        },
        externalHelpers: false,
        experimental: {
          plugins: [
            [
              "@swc/plugin-styled-components",
              {
                displayName: true,
                ssr: true,
                fileName: true,
                minify: !isDevelopment,
                transpileTemplateLiterals: true,
                namespace: sanitizeForCSS(`carbon-v${packageJson.version}`),
              },
            ],
          ],
        },
      },
    }),
    !isDevelopment &&
      terser({
        maxWorkers: 4,
        compress: {
          /* Keep console.error and console.warn */
          pure_funcs: ["console.log", "console.info", "console.debug"],
          passes: 2,
          unused: true,
          dead_code: true,
        },
        mangle: true,
        format: {
          comments: false,
        },
        /* Matches es6 target in tsconfig */
        ecma: 2015,
        toplevel: true,
      }),
    copy({
      targets: [
        { src: "src/style/assets/**/*", dest: "lib/style/assets" },
        {
          src: "src/components/icon/fonts/*.{woff,woff2}",
          dest: "lib/components/icon/fonts",
        },
        { src: "src/style/fonts.css", dest: "lib/style/" },
        { src: "src/global.d.ts", dest: "lib/" },
      ],
    }),
    visualizer({
      filename: "bundle-stats/index.html",
      gzipSize: true,
      brotliSize: true,
      template: "sunburst",
      title: "Carbon Bundle Stats",
    }),
  ],
  output: {
    dir: "lib",
    format: "esm",
    preserveModules: true,
    preserveModulesRoot: "src",
    entryFileNames: "[name].js",
    /* Preserves the folder structure of the source files */
    chunkFileNames: ({ name }) => `${name}.js`,
    paths: explicitExternalPath,
  },
};
