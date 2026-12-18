import React, { useState } from "react";
import Button from "../../src/components/button/__next__";
import Card from "../../src/components/card";
import Message from "../../src/components/message";
import {
  Table,
  TableHead,
  TableBody,
  TableRow,
  TableHeader,
  TableCell,
} from "../../src/components/table";
import Textbox from "../../src/components/textbox";
import { Checkbox } from "../../src/components/checkbox";
import {
  ButtonToggle,
  ButtonToggleGroup,
} from "../../src/components/button-toggle";
import Link from "../../src/components/link";
import sageLogo from "./footer/sage_logo.svg";
import carbonLogo from "../../logo/carbon-logo.png";
import Page from "./welcome.style";

const installation = "./?path=/docs/getting-started-installation--docs";
const buttonDocs = "./?path=/docs/button--docs";

const GalleryControl = ({ label, value, onChange, options }) => (
  <div className="gallery-control">
    <ButtonToggleGroup
      id={`gallery-${label.toLowerCase().replace(/\s+/g, "-")}`}
      label={label}
      value={value}
      onChange={(_, selectedValue) => onChange(selectedValue)}
      size="small"
    >
      {options.map(([optionValue, text]) => (
        <ButtonToggle key={optionValue} value={optionValue}>
          {text}
        </ButtonToggle>
      ))}
    </ButtonToggleGroup>
  </div>
);

const Welcome = () => {
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);
  const [updates, setUpdates] = useState(false);
  const [buttonVariant, setButtonVariant] = useState("primary");
  const [messageVariant, setMessageVariant] = useState("success");
  const [textboxState, setTextboxState] = useState("default");
  const [checkboxState, setCheckboxState] = useState("default");
  const [tableVariant, setTableVariant] = useState("prominent");
  const [cardVariant, setCardVariant] = useState("standard");

  return (
    <Page>
      <div className="shell">
        <header className="topbar">
          <a
            className="brand"
            href="https://www.sage.com"
            aria-label="Sage home"
          >
            <img src={sageLogo} alt="" />
            <span className="brand-divider" />
            <span>Carbon</span>
          </a>
          <nav aria-label="Welcome page navigation">
            <Link href={installation} target="_top">
              Documentation
            </Link>
            <Link href="https://github.com/Sage/carbon">GitHub ↗</Link>
          </nav>
        </header>

        <main>
          <section className="hero" aria-labelledby="hero-title">
            <div className="hero-copy">
              <p className="eyebrow">
                <span className="status-dot" /> THE REACT COMPONENT LIBRARY BY
                SAGE
              </p>
              <h1 id="hero-title">
                <em>Carbon</em> is a library of React components for building
                great web applications<em>.</em>
              </h1>
              <p className="hero-description">
                Open source. Hosted, developed, and maintained on GitHub. Built
                with React. Made by Sage.
              </p>
              <div className="hero-actions">
                <Button
                  variantType="primary"
                  size="large"
                  href={installation}
                  target="_top"
                >
                  Get started
                </Button>
                <Button
                  variantType="secondary"
                  size="large"
                  href={buttonDocs}
                  target="_top"
                >
                  Explore components
                </Button>
              </div>
            </div>
            <div className="hero-logo">
              <img
                src={carbonLogo}
                alt="Carbon logo"
                width="200"
                height="200"
              />
            </div>
          </section>

          <section className="intro section" aria-labelledby="intro-title">
            <div>
              <p className="eyebrow">01 / THE BUILDING BLOCKS</p>
              <h2 id="intro-title">
                Great products deserve
                <br />
                <em>foundations.</em>
              </h2>
            </div>
            <p>
              From the first proof of concept to the finishing touches, Carbon
              helps teams build with confidence and focus on the people using
              their products.
            </p>
          </section>

          <section
            className="showcase section"
            aria-labelledby="showcase-title"
          >
            <div className="showcase-copy">
              <p className="eyebrow">02 / MADE TO BE USED</p>
              <h2 id="showcase-title">
                The building blocks of creating awesome
                <br />
                <em>UI.</em>
              </h2>
              <p>
                Powerful components, flexible configurations, easy code, and
                amazing user experience - all working together to build your
                incredible web application.
              </p>
              <Link
                href={buttonDocs}
                target="_top"
                icon="arrow"
                iconAlign="right"
                inverse
                bold
              >
                Explore component documentation
              </Link>
            </div>
            <div
              className="component-gallery"
              aria-label="Carbon component examples"
            >
              <article className="gallery-item">
                <div className="gallery-panel">
                  <GalleryControl
                    label="Button variant"
                    value={buttonVariant}
                    onChange={setButtonVariant}
                    options={[
                      ["primary", "Primary"],
                      ["secondary", "Secondary"],
                      ["tertiary", "Tertiary"],
                      ["subtle", "Subtle"],
                    ]}
                  />
                  <div className="gallery-surface">
                    <Button
                      variantType={buttonVariant}
                      onClick={() => setSaved(!saved)}
                    >
                      {saved ? "Added" : "Add to project"}
                    </Button>
                  </div>
                </div>
                <h3>Button</h3>
              </article>
              <article className="gallery-item">
                <div className="gallery-panel">
                  <GalleryControl
                    label="Message variant"
                    value={messageVariant}
                    onChange={setMessageVariant}
                    options={[
                      ["success", "Success"],
                      ["info", "Info"],
                      ["warning", "Warning"],
                      ["error", "Error"],
                    ]}
                  />
                  <div className="gallery-surface">
                    <Message variant={messageVariant}>
                      {
                        {
                          success: "Your changes are ready.",
                          info: "There is an update available.",
                          warning: "Review your changes.",
                          error: "Something went wrong.",
                        }[messageVariant]
                      }
                    </Message>
                  </div>
                </div>
                <h3>Message</h3>
              </article>
              <article className="gallery-item">
                <div className="gallery-panel">
                  <GalleryControl
                    label="Textbox state"
                    value={textboxState}
                    onChange={setTextboxState}
                    options={[
                      ["default", "Default"],
                      ["error", "Error"],
                      ["disabled", "Disabled"],
                    ]}
                  />
                  <div className="gallery-surface">
                    <Textbox
                      label="Project name"
                      placeholder="My next idea"
                      disabled={textboxState === "disabled"}
                      error={
                        textboxState === "error"
                          ? "Enter a project name"
                          : undefined
                      }
                      value={name}
                      onChange={(event) => setName(event.target.value)}
                    />
                  </div>
                </div>
                <h3>Textbox</h3>
              </article>
              <article className="gallery-item">
                <div className="gallery-panel">
                  <GalleryControl
                    label="Checkbox state"
                    value={checkboxState}
                    onChange={setCheckboxState}
                    options={[
                      ["default", "Default"],
                      ["disabled", "Disabled"],
                      ["indeterminate", "Indeterminate"],
                    ]}
                  />
                  <div className="gallery-surface">
                    <Checkbox
                      label="Include project updates"
                      checked={updates}
                      disabled={checkboxState === "disabled"}
                      indeterminate={checkboxState === "indeterminate"}
                      onChange={(event) => {
                        setUpdates(event.target.checked);
                        if (checkboxState === "indeterminate")
                          setCheckboxState("default");
                      }}
                    />
                  </div>
                </div>
                <h3>Checkbox</h3>
              </article>
              <article className="gallery-item">
                <div className="gallery-panel">
                  <GalleryControl
                    label="Table variant"
                    value={tableVariant}
                    onChange={setTableVariant}
                    options={[
                      ["prominent", "Prominent"],
                      ["subtle-white", "Subtle white"],
                      ["subtle-grey", "Subtle grey"],
                    ]}
                  />
                  <div className="gallery-surface gallery-table">
                    <Table
                      aria-label="Example project status"
                      size="small"
                      variant={tableVariant}
                    >
                      <TableHead>
                        <TableRow>
                          <TableHeader>Project</TableHeader>
                          <TableHeader>Status</TableHeader>
                        </TableRow>
                      </TableHead>
                      <TableBody>
                        <TableRow>
                          <TableCell>Planning</TableCell>
                          <TableCell>Ready</TableCell>
                        </TableRow>
                        <TableRow>
                          <TableCell>Design</TableCell>
                          <TableCell>In progress</TableCell>
                        </TableRow>
                      </TableBody>
                    </Table>
                  </div>
                </div>
                <h3>Table</h3>
              </article>
              <article className="gallery-item">
                <div className="gallery-panel">
                  <GalleryControl
                    label="Card variant"
                    value={cardVariant}
                    onChange={setCardVariant}
                    options={[
                      ["standard", "Standard"],
                      ["outlined", "Outlined"],
                    ]}
                  />
                  <div className="gallery-surface">
                    <Card
                      width="100%"
                      m={0}
                      spacing="medium"
                      variant={cardVariant}
                    >
                      <strong>Built to work together.</strong>
                      <p>Discover more components in the documentation.</p>
                      <Link
                        href={buttonDocs}
                        target="_top"
                        icon="arrow"
                        iconAlign="right"
                      >
                        Explore components
                      </Link>
                    </Card>
                  </div>
                </div>
                <h3>Card</h3>
              </article>
            </div>
          </section>

          <section
            className="principles section"
            aria-labelledby="principles-title"
          >
            <div className="principles-heading">
              <div>
                <p className="eyebrow">03 / WHY CARBON</p>
                <h2 id="principles-title">
                  Considered in every <em>detail.</em>
                </h2>
              </div>
            </div>
            <div className="principle-grid">
              <article>
                <span>01</span>
                <h3>Build with clarity.</h3>
                <p>
                  Reusable React components give teams a shared foundation for
                  everyday product experiences.
                </p>
              </article>
              <article>
                <span>02</span>
                <h3>Design with purpose.</h3>
                <p>
                  Consistent patterns help create experiences that feel coherent
                  across your applications.
                </p>
              </article>
              <article>
                <span>03</span>
                <h3>Grow together.</h3>
                <p>
                  Open source and maintained by Sage, Carbon evolves with the
                  teams who use it.
                </p>
              </article>
            </div>
          </section>

          <section className="closing" aria-labelledby="closing-title">
            <div>
              <p className="eyebrow">Ready to get started?</p>
              <h2 id="closing-title">
                Sage Loves <span>Carbon.</span>
              </h2>
              <p>Everything you need to start building with Carbon.</p>
            </div>
            <Button
              variantType="secondary"
              inverse
              size="large"
              href={installation}
              target="_top"
            >
              Get started
            </Button>
          </section>
        </main>
        <footer>
          <div className="footer-brand">
            <img src={sageLogo} alt="Sage" />
            <span className="brand-divider" aria-hidden="true" />
            <span>Carbon</span>
          </div>
          <p>
            © The Sage Group plc. {new Date().getFullYear()}. Licensed under
            Apache 2.0.
          </p>
          <div className="footer-links">
            <Link inverse href="https://github.com/Sage/carbon">
              GitHub ↗
            </Link>
            <Link inverse href="https://www.npmjs.com/package/carbon-react">
              npm ↗
            </Link>
          </div>
        </footer>
      </div>
    </Page>
  );
};

export default Welcome;
