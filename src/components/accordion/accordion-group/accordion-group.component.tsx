import React, { useMemo, useCallback, useRef } from "react";
import { MarginProps } from "styled-system";
import invariant from "invariant";

import Events from "../../../__internal__/utils/helpers/events";
import Accordion, {
  AccordionInternalProps,
  AccordionProps,
} from "../accordion.component";
import { StyledAccordionGroup } from "../accordion.style";
import tagComponent, {
  TagProps,
} from "../../../__internal__/utils/helpers/tags";
import Logger from "../../../__internal__/utils/logger";
import getElementRef from "../../../__internal__/utils/helpers/get-element-ref";
import useCombinedRefs from "../../../hooks/__internal__/useCombinedRefs";

type AccordionGroupChild =
  | React.ReactElement
  | boolean
  | null
  | undefined
  | Array<AccordionGroupChild>;

/**
 * @deprecated This component is deprecated and will be removed in a future release. Wrapping a group of Accordions in AccordionGroup is no longer required.
 */
export interface AccordionGroupProps extends MarginProps, TagProps {
  /** An Accordion or list of Accordion components to be rendered inside the AccordionGroup */
  children?: AccordionGroupChild;
}

type GroupNavigationProps = {
  index: number;
  handleKeyboardAccessibility: (
    ev: React.KeyboardEvent<HTMLElement>,
    index: number,
  ) => void;
};

type AccordionGroupItemProps = GroupNavigationProps & {
  child: React.ReactElement;
  childKey: string;
  registerHeader: (key: string, node: HTMLDivElement | null) => void;
};

const AccordionGroupItem = ({
  child,
  childKey,
  index,
  handleKeyboardAccessibility,
  registerHeader,
}: AccordionGroupItemProps) => {
  const registerRef = useCallback(
    (node: HTMLDivElement | null) => registerHeader(childKey, node),
    [childKey, registerHeader],
  );
  const combinedRef = useCombinedRefs(
    registerRef,
    getElementRef<HTMLDivElement>(child),
  );

  return React.cloneElement(
    child as React.ReactElement<
      AccordionProps &
        GroupNavigationProps &
        React.RefAttributes<HTMLDivElement>
    >,
    { ref: combinedRef, index, handleKeyboardAccessibility },
  );
};

let deprecatedWarnTriggered = false;

export const AccordionGroup = ({ children, ...rest }: AccordionGroupProps) => {
  if (!deprecatedWarnTriggered) {
    deprecatedWarnTriggered = true;
    Logger.deprecate(
      "`AccordionGroup` is deprecated and will be removed in a future release. Wrapping a group of Accordions in AccordionGroup is no longer required.",
    );
  }

  const hasProperChildren = useMemo(() => {
    let hasAccordionChildren = true;

    React.Children.toArray(children).forEach((child) => {
      if (
        typeof child === "string" ||
        (React.isValidElement(child) &&
          (child.type as React.FunctionComponent).displayName !== "Accordion")
      ) {
        hasAccordionChildren = false;
      }
    });

    return hasAccordionChildren;
  }, [children]);

  invariant(
    hasProperChildren,
    `AccordionGroup accepts only children of type \`${Accordion.displayName}\`.`,
  );

  const filteredChildren = useMemo(
    () =>
      React.Children.toArray(children).filter((child) => {
        return React.isValidElement(child);
      }) as React.FunctionComponentElement<
        AccordionProps & AccordionInternalProps
      >[],
    [children],
  );

  const headers = useRef(new Map<string, HTMLDivElement>());
  const registerHeader = useCallback(
    (key: string, node: HTMLDivElement | null) => {
      if (node) headers.current.set(key, node);
      else headers.current.delete(key);
    },
    [],
  );

  const focusAccordion = useCallback(
    (ev: React.KeyboardEvent<HTMLElement>, index: number) => {
      ev.preventDefault();
      let targetIndex = index;
      if (index === -1) targetIndex = filteredChildren.length - 1;
      else if (index === filteredChildren.length) targetIndex = 0;
      headers.current.get(String(filteredChildren[targetIndex].key))?.focus();
    },
    [filteredChildren],
  );

  const handleKeyboardAccessibility = useCallback(
    (ev: React.KeyboardEvent<HTMLElement>, index: number) => {
      if (Events.isUpKey(ev)) {
        focusAccordion(ev, index - 1);
      }
      if (Events.isDownKey(ev)) {
        focusAccordion(ev, index + 1);
      }
      if (Events.isHomeKey(ev)) {
        focusAccordion(ev, 0);
      }
      if (Events.isEndKey(ev)) {
        focusAccordion(ev, filteredChildren.length - 1);
      }
    },
    [focusAccordion, filteredChildren.length],
  );

  return (
    <StyledAccordionGroup {...rest} {...tagComponent("accordion-group", rest)}>
      {filteredChildren.map((child, index) => (
        <AccordionGroupItem
          key={String(child.key)}
          childKey={String(child.key)}
          child={child}
          index={index}
          registerHeader={registerHeader}
          handleKeyboardAccessibility={handleKeyboardAccessibility}
        />
      ))}
    </StyledAccordionGroup>
  );
};

AccordionGroup.displayName = "AccordionGroup";

export default AccordionGroup;
