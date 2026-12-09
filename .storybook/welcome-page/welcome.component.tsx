import React from "react";
import { Source } from "@storybook/addon-docs/blocks";
import Button from "../../src/components/button/__next__";
import Link from "../../src/components/link";
import TokensWrapper from "../../src/components/tokens-wrapper";
import InvoiceWorkspace from "./invoice-workspace";
import ProfilePreview from "./profile-preview";
import MeetingPreview from "./meeting-preview";
import sageLogo from "./sage-logo.svg";
import {
  Page,
  Container,
  Hero,
  Masthead,
  Wordmark,
  Eyebrow,
  HeroHeading,
  HeroCopy,
  Actions,
  Section,
  SectionHeading,
  Introduction,
  ComponentGrid,
  CodeSection,
  CodeBlock,
  Footer,
} from "./welcome.style";

const code = `import { NextButton } from "carbon-react";

export default function YourNextIdea() {
  return (
    <NextButton variantType="primary">
      Make it happen
    </NextButton>
  );
}`;

const Welcome = () => (
  <Page>
    <TokensWrapper modeSupportOptIn modeOverride="light">
      <Hero>
        <Container>
          <Masthead>
            <Wordmark>
              Carbon <span aria-hidden="true">/</span> React
            </Wordmark>
            <Link
              href="https://github.com/Sage/carbon"
              target="_blank"
              rel="noreferrer"
              inverse
              icon="arrow_top_right_circle"
              iconAlign="right"
            >
              Open source, by Sage
            </Link>
          </Masthead>
          <Eyebrow>SAGE’S REACT COMPONENT LIBRARY</Eyebrow>
          <HeroHeading>
            Built for business.
            <br />
            <span>Made with Carbon.</span>
          </HeroHeading>
          <HeroCopy>
            Great software is in the details. Build yours with thoughtful,
            accessible components that work beautifully together.
          </HeroCopy>
          <Actions>
            <Button
              href="./?path=/docs/getting-started-installation--docs"
              target="_top"
              size="large"
            >
              Start building
            </Button>
            <Button
              href="#carbon-components"
              variantType="secondary"
              inverse
              size="large"
            >
              Explore components
            </Button>
          </Actions>
          <p>Real React components. Open source. Ready for your next idea.</p>
        </Container>
      </Hero>
    </TokensWrapper>

    <main>
      <Section id="carbon-showcase">
        <Container>
          <Introduction>
            <div>
              <Eyebrow>LESS IMAGINING. MORE INTERACTING.</Eyebrow>
              <SectionHeading>See the pieces come together.</SectionHeading>
            </div>
            <p>
              Not a screenshot. A little workspace built with Carbon. Search,
              filter, open an invoice, or create one of your own.
            </p>
          </Introduction>
          <InvoiceWorkspace />
          <p>
            An interactive Carbon example, not a Sage product. All data is
            fictional and changes stay in this page until you reload.
          </p>
        </Container>
      </Section>

      <Section id="carbon-components" $muted>
        <Container>
          <Eyebrow>GOOD ON THEIR OWN. BETTER TOGETHER.</Eyebrow>
          <SectionHeading>
            Your building blocks. Your possibilities.
          </SectionHeading>
          <ComponentGrid>
            <ProfilePreview />
            <MeetingPreview />
          </ComponentGrid>
        </Container>
      </Section>

      <Section>
        <Container>
          <CodeSection>
            <div>
              <Eyebrow>FROM YOUR FIRST BUTTON TO THE BIG PICTURE.</Eyebrow>
              <SectionHeading>
                A head start. For you and your agent.
              </SectionHeading>
              <p>
                You bring the idea. Carbon brings the building blocks. Explore
                working examples, inspect the props, and take the code into your
                own application.
              </p>
              <p>
                Give your agent Carbon’s component APIs, examples, and migration
                guidance. Install our agent skills to use them in your project.
                Reviewed guidance and example coverage are continuing to grow.
              </p>
              <Link
                href="https://github.com/Sage/carbon/tree/master/skills/carbon-react"
                target="_blank"
                rel="noreferrer"
                icon="arrow_top_right_circle"
                iconAlign="right"
              >
                Explore the agent skills
              </Link>
            </div>
            <CodeBlock>
              <figcaption>YOUR-NEXT-IDEA.TSX</figcaption>
              <Source code={code} language="tsx" dark />
              <h3>TERMINAL · INSTALL CARBON AGENT SKILLS</h3>
              <Source code="npx skills add Sage/carbon" language="bash" dark />
            </CodeBlock>
          </CodeSection>
        </Container>
      </Section>

      <Section $muted>
        <Container>
          <Eyebrow>BUILT AT SAGE. OPEN TO EVERYONE.</Eyebrow>
          <SectionHeading>Better software is a team effort.</SectionHeading>
          <p>
            Carbon is developed in the open by Sage. Whether you’re building an
            application, reporting a bug, or sharing an idea, you’re welcome
            here.
          </p>
          <Actions>
            <Button
              href="https://github.com/Sage/carbon"
              target="_blank"
              rel="noreferrer"
            >
              Explore GitHub
            </Button>
            <Button
              href="https://github.com/Sage/carbon/blob/master/CONTRIBUTING.md"
              target="_blank"
              rel="noreferrer"
              variantType="secondary"
            >
              Get involved
            </Button>
          </Actions>
        </Container>
      </Section>
    </main>
    <Footer>
      <Container>
        <a href="https://www.sage.com/" aria-label="Sage homepage">
          <img src={sageLogo} alt="Sage" width="72" height="32" />
        </a>
        <span>Carbon React · Open source under Apache 2.0</span>
        <a
          href="https://www.npmjs.com/package/carbon-react"
          target="_blank"
          rel="noreferrer"
        >
          <img
            src="https://img.shields.io/npm/v/carbon-react?label=latest%20npm%20release&color=00D639&labelColor=1b1b1b"
            alt="Latest published carbon-react version on npm"
            height="20"
          />
        </a>
      </Container>
    </Footer>
  </Page>
);

export default Welcome;
