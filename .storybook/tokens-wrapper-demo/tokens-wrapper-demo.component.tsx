import React from "react";

import TokensWrapper from "../../src/components/tokens-wrapper";
import ModernisationWrapper from "../modernisation-wrapper";
import { useColorMode } from "../color-mode";

interface TokensWrapperDemoProps {
  children?: React.ReactNode;
  modernisation?: boolean;
}

const TokensWrapperDemo = ({
  children,
  modernisation = false,
}: TokensWrapperDemoProps) => {
  const { resolved } = useColorMode();
  return (
    <TokensWrapper modeSupportOptIn modeOverride={resolved}>
      {modernisation ? (
        <ModernisationWrapper>{children}</ModernisationWrapper>
      ) : (
        children
      )}
    </TokensWrapper>
  );
};

export default TokensWrapperDemo;
