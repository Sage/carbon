import React from "react";
import SplitButton from "../split-button";
import Button from "../button/button.component";
import NextButton from "../button/__next__";

import { Accordion, AccordionProps } from ".";
import AccordionGroup from "./accordion-group/accordion-group.component";

export const AccordionComponent = (props: Partial<AccordionProps>) => {
  return (
    <Accordion title="Title" {...props}>
      <div>Content</div>
      <div>Content</div>
      <div>Content</div>
    </Accordion>
  );
};

export const AccordionWithCustomButton = () => (
  <Accordion
    title="Title"
    variant="simple"
    renderButton={(buttonProps) => (
      <NextButton variantType="subtle" {...buttonProps} />
    )}
  >
    <div>Content</div>
  </Accordion>
);

export const AccordionWithSplitButton = () => {
  return (
    <Accordion expanded title="Accordion">
      <SplitButton text="Split Button">
        <Button>Button 1</Button>
        <Button>Button 2</Button>
        <Button>Button 3</Button>
      </SplitButton>
    </Accordion>
  );
};

const GroupRefLifecycle = () => {
  const [generation, setGeneration] = React.useState(0);
  const [reordered, setReordered] = React.useState(false);
  const [removed, setRemoved] = React.useState(false);
  const counts = React.useRef({ attachments: 0, cleanups: 0 });
  const output = React.useRef<HTMLOutputElement>(null);
  const publish = React.useCallback(() => {
    if (output.current)
      output.current.textContent = `${counts.current.attachments}:${counts.current.cleanups}`;
  }, []);
  const consumerRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return;
      counts.current.attachments += 1;
      publish();
      return () => {
        counts.current.cleanups += 1;
        publish();
      };
    },
    [publish],
  );
  React.useLayoutEffect(publish);
  const names = (reordered ? ["Second", "First"] : ["First", "Second"]).filter(
    (name) => !removed || name !== "First",
  );
  return (
    <>
      <button onClick={() => setGeneration((value) => value + 1)}>
        Rerender parent
      </button>
      <button onClick={() => setReordered((value) => !value)}>
        Reorder accordions
      </button>
      <button onClick={() => setRemoved(true)}>Remove first accordion</button>
      <output ref={output} aria-label="Ref lifecycle" />
      <span>Generation {generation}</span>
      <AccordionGroup>
        {names.map((name) => (
          <Accordion
            key={name}
            title={name}
            ref={name === "First" ? consumerRef : undefined}
          >
            {name} content
          </Accordion>
        ))}
      </AccordionGroup>
    </>
  );
};

export const AccordionGroupRefLifecycle = () => (
  <React.StrictMode>
    <GroupRefLifecycle />
  </React.StrictMode>
);
