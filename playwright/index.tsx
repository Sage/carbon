import React from "react";
import { beforeMount } from "@playwright/experimental-ct-react/hooks";
import GlobalStyle from "../src/style/global-style";
import CarbonProvider from "../src/components/carbon-provider/carbon-provider.component";
import I18nProvider from "../src/components/i18n-provider/i18n-provider.component";
import TokensWrapper from "../src/components/tokens-wrapper";
import { noTheme, sageTheme } from "../src/style/themes";
import enGB from "../src/locales/en-gb";
import "../src/style/fonts.css";

export type HooksConfig = {
  validationRedesignOptIn?: boolean;
  theme?: string;
  withoutCarbonProvider?: boolean;
  withoutTokensWrapper?: boolean;
};

const mountedTheme = (theme: string) => {
  switch (theme) {
    case "sage":
      return sageTheme;
    case "noMountedTheme":
      return noTheme;
    default:
      return sageTheme;
  }
};

// Setup required providers on mounted component before running test. See https://playwright.dev/docs/test-components#hooks
beforeMount<HooksConfig>(async ({ App, hooksConfig }) => {
  const {
    theme = "sage",
    validationRedesignOptIn,
    withoutCarbonProvider = false,
    withoutTokensWrapper = false,
  } = hooksConfig || {};
  const content = (
    <>
      <GlobalStyle />
      <I18nProvider locale={enGB}>
        <App />
      </I18nProvider>
    </>
  );
  const providedContent = withoutCarbonProvider ? (
    content
  ) : (
    <CarbonProvider
      theme={mountedTheme(theme)}
      validationRedesignOptIn={validationRedesignOptIn}
    >
      {content}
    </CarbonProvider>
  );
  return withoutTokensWrapper ? (
    providedContent
  ) : (
    <TokensWrapper>{providedContent}</TokensWrapper>
  );
});
