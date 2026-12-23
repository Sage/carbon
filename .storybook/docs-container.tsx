import React, { PropsWithChildren } from "react";
import {
  DocsContainer,
  DocsContainerProps,
} from "@storybook/addon-docs/blocks";
import TokensWrapper from "./tokens-wrapper-demo";
import lightTheme, { darkTheme } from "./sage-storybook-theme";
import { useColorMode } from "./color-mode";

const CarbonDocsContainer = ({
  children,
  ...props
}: PropsWithChildren<DocsContainerProps>) => {
  const { resolved } = useColorMode();

  return (
    <TokensWrapper>
      <DocsContainer
        {...props}
        theme={resolved === "dark" ? darkTheme : lightTheme}
      >
        {children}
      </DocsContainer>
    </TokensWrapper>
  );
};

export default CarbonDocsContainer;
