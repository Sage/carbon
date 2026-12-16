import React from "react";
import Button from "../../../src/components/button/__next__";
import Link from "../../../src/components/link";
import { Wrapper } from "../common.style";
import {
  HeadingBackgroundWrapper,
  HeadingContentWrapper,
  CodeButtonWrapper,
  NpmLinkWrapper,
} from "./header.style";

const Header = () => (
  <HeadingBackgroundWrapper>
    <Wrapper>
      <HeadingContentWrapper>
        <div>
          <h1>
            Carbon is a library of React components for building great web
            applications
          </h1>
          <h2>
            Carbon is open source. It's hosted, developed, and maintained on
            GitHub.
          </h2>
        </div>
        <CodeButtonWrapper>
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
        </CodeButtonWrapper>
        <NpmLinkWrapper>
          <Link href="https://www.npmjs.com/package/carbon-react" inverse>
            View package on npm
            <img
              src="https://img.shields.io/npm/v/carbon-react.svg?label=version&color=00811f"
              alt="Latest published version"
            />
          </Link>
        </NpmLinkWrapper>
      </HeadingContentWrapper>
    </Wrapper>
  </HeadingBackgroundWrapper>
);

export default Header;
