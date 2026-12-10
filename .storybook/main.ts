// This file has been automatically migrated to valid ESM format by Storybook.
import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
import type { UserConfig } from "vite";

import react from "@vitejs/plugin-react";
import { viteStaticCopy } from "vite-plugin-static-copy";

import path, { dirname } from "path";

import glob from "glob";

import remarkGfm from "remark-gfm";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const projectRoot = path.resolve(__dirname, "../");
const ignoreTests = process.env.IGNORE_TESTS === "true";
const enableReactStrictMode = process.env.ENABLE_REACT_STRICT_MODE === "true";
const isChromatic = !ignoreTests;
const getStories = () =>
  glob.sync(`${projectRoot}/src/**/*.{mdx,stories.@(js|jsx|ts|tsx)}`, {
    ...(ignoreTests && {
      ignore: [
        `${projectRoot}/src/**/*-@(interaction|test).stories.@(js|jsx|ts|tsx)`,
        `${projectRoot}/src/__internals__/__stories__/*.*`,
        // Ignore stories in __internal__ directories, except for those in __stories__ directories
        `${projectRoot}/src/components/**/__internal__/**/*.{mdx,stories.@(js|jsx|ts|tsx)}`,
      ],
    }),
  });

const config: StorybookConfig = {
  env: (environment, { configType }) => ({
    ...environment,
    STORYBOOK_ENABLE_COLOR_MODE:
      configType === "DEVELOPMENT" ? "true" : "false",
  }),
  storySorts: [
    (first, second) => {
      const referenceSections = [
        "Documentation",
        "Contributing",
        "Getting Started",
        "Internals",
        "Popover Menu",
        "Deprecated",
      ];
      const sectionRank = (title = "") => {
        const section = title.split("/")[0];
        if (section === "Experimental") return 1;
        return referenceSections.includes(section) ? 2 : 0;
      };
      return sectionRank(first.title) - sectionRank(second.title);
    },
  ],
  framework: {
    name: "@storybook/react-vite",
    options: { strictMode: enableReactStrictMode },
  },

  features: {
    docgenServer: true,
  },

  experimental_docgenProvider: [
    {
      moduleSpecifier: path.join(
        projectRoot,
        "scripts/storybook/docgen-provider.mjs",
      ),
      options: { projectRoot },
    },
  ],

  stories: [
    "./welcome-page/welcome.mdx",
    "../docs/*.mdx",
    "../docs/*.stories.tsx",
    ...getStories(),
  ],

  core: {
    disableTelemetry: true,
    builder: "@storybook/builder-vite",
  },

  addons: [
    "@storybook/addon-a11y",
    {
      name: "@storybook/addon-docs",
      options: {
        mdxPluginOptions: {
          mdxCompileOptions: {
            remarkPlugins: [remarkGfm],
          },
        },
      },
    },
    "storybook-addon-pseudo-states",
    "@chromatic-com/storybook",
  ],

  staticDirs: ["../.assets", "../logo"],

  viteFinal: async (config: UserConfig, { configType }) => {
    const { mergeConfig } = await import("vite");

    return mergeConfig(config, {
      define: {
        "process.env.STORYBOOK_ENABLE_COLOR_MODE": JSON.stringify(
          configType === "DEVELOPMENT" ? "true" : "false",
        ),
      },
      plugins: [
        react({
          exclude: [/\.storybook\//],
        }),
        viteStaticCopy({
          targets: [
            {
              src: path.resolve(
                __dirname,
                "../node_modules/@sage/design-tokens/assets/fonts/*",
              ),
              dest: "static/media",
            },
            {
              src: path.resolve(__dirname, "../src/style/assets/*"),
              dest: "static/media",
            },
          ],
        }),
      ],
      resolve: {
        alias: {
          // Required to load font assets correctly from @sage/design-tokens package
          "~@sage": path.resolve(__dirname, "../node_modules/@sage/"),
        },
      },
      server: {
        watch: {
          ignored: ["**/coverage/**", "**/node_modules/**"],
        },
      },
      build: {
        rollupOptions: {
          output: {
            assetFileNames: "static/media/[name][extname]",
          },
        },
      },
    });
  },

  ...(isChromatic && {
    previewHead: (head: string | undefined) => `
      ${head || ""}
      <meta name="robots" content="noindex">
  `,
    managerHead: (head: string | undefined) => `
      ${head || ""}
      <meta name="robots" content="noindex">
  `,
  }),

  typescript: {
    check: false,
  },

  docs: {},
};

export default config;
