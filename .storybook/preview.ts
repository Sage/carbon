import { Preview } from "@storybook/react-vite";
import { configure } from "storybook/test";
import { sageTheme } from "../src/style/themes";

import "../src/style/fonts.css";

import isChromatic from "./isChromatic";
import sageStorybookTheme from "./sage-storybook-theme";
import withGlobalStyles from "./with-global-styles";
import withLocaleSelector from "./with-locale-selector";
import { withThemeProvider, globalThemeProvider } from "./withThemeProvider";
import withReducedMotion from "./with-reduced-motion";
import withFusionTokens from "./with-fusion-tokens";
import CarbonDocsContainer from "./docs-container";

// Configure the testIdAttribute to look for data-role when querying elements using `getByTestId`.
configure({ testIdAttribute: "data-role" });

const customViewports = {
  xsm: { name: "Extra small", styles: { width: "320px", height: "900px" } },
  sm: { name: "Small", styles: { width: "640px", height: "900px" } },
  md: { name: "Medium", styles: { width: "768px", height: "900px" } },
  lg: { name: "Large", styles: { width: "1024px", height: "900px" } },
  xl: { name: "Extra large", styles: { width: "1280px", height: "900px" } },
};

const parameters = {
  docs: {
    container: CarbonDocsContainer,
    canvas: { layout: "padded" },
    theme: sageStorybookTheme,
  },
  a11y: {
    // axe-core optionsParameter (https://github.com/dequelabs/axe-core/blob/develop/doc/API.md#options-parameter)
    options: {
      runOnly: {
        type: "tag",
        values: [
          "wcag2a", // WCAG 2.0 & WCAG 2.1 Level A
          "wcag2aa", // WCAG 2.0 & WCAG 2.1 Level AA
          "wcag21a", // WCAG 2.1 Level A
          "wcag21aa", // WCAG 2.1 Level AA
          "best-practice", // Best practices endorsed by Deque
        ],
      },
    },
  },
  chromatic: { disableSnapshot: false },
  viewport: { options: customViewports },
  viewMode: import.meta.env.STORYBOOK_VIEW_MODE,
};

const isModernisationEnabled =
  import.meta.env.STORYBOOK_ENABLE_MODERNISATION === "true";

const globalTypes = {
  ...(isModernisationEnabled && {
    modernisation: {
      name: "Modernisation",
      description: "Apply modernisation token overrides to story content",
      toolbar: {
        title: "Modernisation",
        icon: "paintbrush",
        dynamicTitle: true,
        items: [
          { value: "off", title: "Modernisation: Off" },
          { value: "on", title: "Modernisation: On" },
        ],
      },
    },
  }),
  locale: {
    name: "Locale",
    description: "Internationalization locale",
    toolbar: {
      title: "Locale",
      icon: "globe",
      items: [
        { value: "en-GB", right: "🇬🇧", title: "English" },
        { value: "de-DE", right: "🇩🇪", title: "Deutsch" },
        { value: "en-CA", right: "🇨🇦", title: "English - Canada" },
        { value: "en-US", right: "🇺🇸", title: "English - United States" },
        { value: "es-ES", right: "🇪🇸", title: "Español" },
        { value: "fr-FR", right: "🇫🇷", title: "Français" },
        { value: "fr-CA", right: "🇨🇦", title: "Français - Canada" },
        { value: "pt-PT", right: "🇵🇹", title: "Português - Portugal" },
      ],
    },
  },
  ...(globalThemeProvider as object),
} as Preview["globalTypes"];

const decorators = [
  withGlobalStyles,
  withThemeProvider,
  withLocaleSelector,
  withFusionTokens,
  withReducedMotion,
];

const loaders =
  // eslint-disable-next-line ssr-friendly/no-dom-globals-in-module-scope
  isChromatic() && document.fonts
    ? [
        // Wait for fonts to be ready before rendering the story
        async () => ({
          fonts: await document.fonts.ready,
        }),
      ]
    : [];

const preview: Preview = {
  initialGlobals: {
    modernisation: "off",
    locale: "en-GB",
    theme: sageTheme.name,
  },
  parameters,
  decorators,
  globalTypes,
  loaders,
};

export default preview;
