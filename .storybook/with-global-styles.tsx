import { Decorator } from "@storybook/react-vite";
import React from "react";
import GlobalStyle from "../src/style/global-style";
import { createGlobalStyle } from "styled-components";
import { ThemeVars } from "storybook/theming";
import lightTheme, { darkTheme } from "./sage-storybook-theme";
import { isColorModeEnabled, useColorMode } from "./color-mode";

const ModeGlobalStyle = createGlobalStyle<{
  $mode: "light" | "dark";
  $storybookTheme: ThemeVars;
}>`
  body {
    background: ${({ $storybookTheme }) => $storybookTheme.appContentBg};
    color: ${({ $storybookTheme }) => $storybookTheme.textColor};
    color-scheme: ${({ $mode }) => $mode};
  }
`;

const CanvasModeStyles = () => {
  const { resolved } = useColorMode();
  return isColorModeEnabled ? (
    <ModeGlobalStyle
      $mode={resolved}
      $storybookTheme={resolved === "dark" ? darkTheme : lightTheme}
    />
  ) : null;
};

const withGlobalStyles: Decorator = (Story) => (
  <>
    <GlobalStyle />
    <CanvasModeStyles />
    <Story />
  </>
);

export default withGlobalStyles;
