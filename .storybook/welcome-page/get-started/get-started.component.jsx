import React from "react";
import {
  Wrapper,
  GetStartedWrapper,
  Text,
  CheckoutText,
} from "./get-started.style";
import Button from "../../../src/components/button/__next__";

const GetStarted = () => (
  <Wrapper>
    <GetStartedWrapper>
      <Text>Ready to get started?</Text>
      <CheckoutText>
        Check out the GitHub repository or download Carbon
      </CheckoutText>
      <Button
        variantType="secondary"
        inverse
        href="https://github.com/Sage/carbon"
        size="large"
        target="_blank"
      >
        View on GitHub
      </Button>
      <Button
        variantType="primary"
        href="https://carbon.sage.com/?path=/docs/getting-started-installation--docs"
        size="large"
        target="_blank"
        ml={2}
      >
        Install Carbon
      </Button>
    </GetStartedWrapper>
  </Wrapper>
);

export default GetStarted;
