/* eslint-disable jsx-a11y/no-noninteractive-tabindex */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import React, {
  useCallback,
  useLayoutEffect,
  useEffect,
  useRef,
  useState,
  useMemo,
  useImperativeHandle,
  forwardRef,
  useContext,
} from "react";
import { PaddingProps } from "styled-system";
import { CSSTransition } from "react-transition-group";
import { flip, offset, shift } from "@floating-ui/react-dom";

import useMediaQuery from "../../hooks/useMediaQuery";
import {
  PopoverContainerWrapperStyle,
  PopoverContainerHeaderStyle,
  PopoverContainerHeaderContentStyle,
  PopoverContainerContentStyle,
  PopoverContainerTitleStyle,
} from "./popover-container.style";
import Icon from "../icon";
import Popover from "../../__internal__/popover";
import createGuid from "../../__internal__/utils/helpers/guid";
import { filterStyledSystemPaddingProps } from "../../style/utils";
import useClickAwayListener from "../../hooks/__internal__/useClickAwayListener";
import Events from "../../__internal__/utils/helpers/events";
import FocusTrap from "../../__internal__/focus-trap";
import ModalContext from "../../__internal__/modal/modal.context";
import TopModalContext from "../carbon-provider/__internal__/top-modal.context";
import useFocusPortalContent, {
  nextElementToFocus,
} from "../../hooks/__internal__/useFocusPortalContent";
import tagComponent, {
  TagProps,
} from "../../__internal__/utils/helpers/tags/tags";
import { BoxProps } from "../box";
import { useGlobalHeader } from "../global-header/__internal__/global-header.context";
import MenuContext from "../menu/__internal__/menu.context";
import Button from "../button/__next__";
import useLocale from "../../hooks/__internal__/useLocale";
import { TableBodyContext } from "../table/__internal__/contexts";

type Size = "small" | "medium" | "large";

export interface RenderOpenProps {
  /**
   * @deprecated
   * The tabIndex prop is no longer required for the open button.
   */
  tabIndex?: number;
  isOpen?: boolean;
  "data-element"?: string;
  onClick: (
    ev: React.KeyboardEvent<HTMLElement> | React.MouseEvent<HTMLElement>,
  ) => void;
  ref: Readonly<React.RefObject<HTMLButtonElement | null>>;
  "aria-label"?: string;
  id?: string;
  "aria-expanded": boolean;
  "aria-haspopup": "dialog";
  "data-popover-container-button"?: string;
  children: React.ReactNode;
  size: Size;
}

export const renderOpen = ({
  onClick,
  "data-element": dataElement,
  ref,
  id,
  "aria-expanded": ariaExpanded,
  "aria-haspopup": ariaHasPopup,
  children,
  isOpen,
  size,
}: RenderOpenProps) => {
  return (
    <Button
      onClick={onClick}
      data-element={dataElement}
      ref={ref}
      aria-haspopup={ariaHasPopup}
      aria-expanded={ariaExpanded}
      id={id}
      variantType="secondary"
      className={isOpen ? "active" : ""}
      size={size}
    >
      {children}
    </Button>
  );
};

export interface RenderCloseProps {
  "data-element"?: string;
  /**
   * @deprecated
   * The tabIndex prop is no longer required for the close button.
   */
  tabIndex?: number;
  onClick: (
    ev: React.KeyboardEvent<HTMLElement> | React.MouseEvent<HTMLElement>,
  ) => void;
  ref: Readonly<React.RefObject<HTMLButtonElement | null>>;
  "aria-label": string;
  closeButtonDataProps?: Pick<TagProps, "data-role" | "data-element">;
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const NO_ROOT_ELEMENTS: HTMLElement[] = [];

const haveSameElements = (a: HTMLElement[], b: HTMLElement[]) =>
  a.length === b.length && a.every((element, index) => element === b[index]);

export const renderClose = ({
  "data-element": dataElement,
  onClick,
  ref,
  "aria-label": ariaLabel,
  closeButtonDataProps,
}: RenderCloseProps) => {
  return (
    <Button
      onClick={onClick}
      ref={ref}
      aria-label={ariaLabel}
      variantType="subtle"
      size="small"
      {...tagComponent("close", {
        "data-element": dataElement,
        ...closeButtonDataProps,
      })}
      py={0}
      px={2}
    >
      <Icon type="cross" size="medium" />
    </Button>
  );
};

type Position =
  | "left"
  | "right"
  /** @deprecated "center" is deprecated and will be removed in a future release */
  | "center";

export interface PopoverContainerProps extends PaddingProps, TagProps {
  /**
   * A function that will render the open component.
   *
   * Please note that tabIndex is deprecated and no longer required for the open button.
   *
   * `({isOpen, data-element, onClick, ref, aria-label}) => ()`
   *
   */
  renderOpenComponent?: (args: RenderOpenProps) => React.JSX.Element;
  /**
   * A function that will render the close component.
   *
   * Please note that tabIndex is deprecated and no longer required for the close button.
   *
   * `({data-element, tabIndex, onClick, ref, aria-label}) => ()`
   */
  renderCloseComponent?: (args: RenderCloseProps) => React.JSX.Element;
  /** The content of the popover-container */
  children?: React.ReactNode;
  /**
   * Sets rendering position of dialog.
   * Please note the 'center' position is deprecated.
   * */
  position?: Position;
  /** The popover offset from the reference element */
  offset?: number;
  /** Sets the popover container dialog header name */
  title?: string;
  /**
   * Sets the border radius of the popover container
   * @deprecated the `borderRadius` prop is being deprecated and will be removed in a future release.
   * */
  borderRadius?: BoxProps["borderRadius"];
  /** Callback fires when close icon clicked */
  onClose?: (
    ev:
      | React.KeyboardEvent<HTMLElement>
      | React.MouseEvent<HTMLElement>
      | React.FocusEvent<HTMLElement>
      | Event,
  ) => void;
  /** if `true` the popover-container is open */
  open?: boolean;
  /** Callback fires when open component is clicked */
  onOpen?: (
    ev: React.KeyboardEvent<HTMLElement> | React.MouseEvent<HTMLElement>,
  ) => void;
  /** if `true` the popover-container will cover open button */
  shouldCoverButton?: boolean;
  /** The id of the element that describe the dialog. */
  ariaDescribedBy?: string;
  /**
   * @deprecated
   * Accessible label passed to custom open button renderers. The default open button is named by its visible text.
   * Please note this prop is no longer passed as the default button has text. If you are using an icon only button,
   * set the aria-label on your custom button instead.
   * */
  openButtonAriaLabel?: string;
  /**
   * Close button aria label
   * */
  closeButtonAriaLabel?: string;
  /**
   * Data tag prop bag for close Button
   */
  closeButtonDataProps?: Pick<TagProps, "data-role" | "data-element">;
  /** Container aria label */
  containerAriaLabel?: string;
  /** Disables the animation for the component */
  disableAnimation?: boolean;
  /** Flag to enable fullWidth Button styles */
  hasFullWidth?: boolean;
  /** Sets the roundness of the popover container corners*/
  roundness?: "moderate" | "curved";
  /** Sets the size of the popover container. */
  size?: Size;
}

export type PopoverContainerHandle = {
  focusButton: () => void;
} | null;

function usePopoverMiddleware(
  shouldCoverButton: boolean,
  isCentered: boolean,
  popoverOffset: number,
) {
  return useMemo(
    () => [
      offset(
        shouldCoverButton
          ? ({ rects }) => ({ mainAxis: -rects.reference.height })
          : popoverOffset,
      ),
      flip({
        fallbackStrategy: "initialPlacement",
      }),
      ...(isCentered ? [shift()] : []),
    ],
    [shouldCoverButton, isCentered, popoverOffset],
  );
}

export const PopoverContainer = forwardRef<
  PopoverContainerHandle,
  PopoverContainerProps
>(
  (
    {
      children,
      title,
      borderRadius,
      position = "right",
      offset = 6,
      open,
      onOpen,
      onClose,
      renderOpenComponent = renderOpen,
      renderCloseComponent = renderClose,
      shouldCoverButton = false,
      ariaDescribedBy,
      openButtonAriaLabel,
      closeButtonAriaLabel = "close",
      containerAriaLabel,
      closeButtonDataProps,
      disableAnimation = false,
      hasFullWidth = false,
      roundness = "moderate",
      size = "medium",
      ...rest
    },
    ref,
  ) => {
    const isControlled = open !== undefined;
    const [isOpenInternal, setIsOpenInternal] = useState(false);
    const closeButtonRef = useRef<HTMLButtonElement>(null);
    const openButtonRef = useRef<HTMLButtonElement>(null);
    const handledEscapeRef = useRef(false);
    const [popoverReference, setPopoverReference] =
      useState<HTMLElement | null>(null);
    const [markerElement, setMarkerElement] =
      useState<HTMLTemplateElement | null>(null);
    const [endMarkerElement, setEndMarkerElement] =
      useState<HTMLTemplateElement | null>(null);
    const [rootElements, setRootElements] =
      useState<HTMLElement[]>(NO_ROOT_ELEMENTS);
    const [altTarget, setAltTarget] = useState<HTMLElement | null>(null);
    const guid = useRef(createGuid());
    const popoverContentNodeRef = useRef<HTMLDivElement>(null);
    const popoverContainerId = title
      ? `PopoverContainer_${guid.current}`
      : undefined;
    const { inMenu, inMenuItem } = useContext(MenuContext);
    const isMenuListItem = !!inMenu && !inMenuItem;
    const { topModal } = useContext(TopModalContext);
    // as a menu list item there is no wrapper, so the start marker is used
    const escapeAnchor = isMenuListItem ? markerElement : popoverReference;
    const ownsEscape = useCallback(
      () => !topModal || topModal.contains(escapeAnchor),
      [topModal, escapeAnchor],
    );
    const locale = useLocale();
    const isOpen = isControlled ? open : isOpenInternal;
    // as a menu list item, the open component's own root elements are the ones
    // between the two markers. The first one is the positioning reference.
    const reference = isMenuListItem
      ? (rootElements[0] ?? null)
      : popoverReference;

    const reduceMotion = !useMediaQuery(
      "screen and (prefers-reduced-motion: no-preference)",
    );

    const popoverMiddleware = usePopoverMiddleware(
      shouldCoverButton,
      position === "center",
      offset,
    );
    const { isInTable } = useContext(TableBodyContext);

    const getPlacement = () => {
      if (position === "center") {
        return "bottom";
      }
      return position === "right" ? "bottom-start" : "bottom-end";
    };

    const closePopover = useCallback(
      (
        ev:
          | React.MouseEvent<HTMLElement>
          | React.KeyboardEvent<HTMLElement>
          | React.FocusEvent<HTMLElement>
          | KeyboardEvent,
      ) => {
        /* istanbul ignore else */
        if (!isControlled) setIsOpenInternal(false);

        onClose?.(ev);
      },
      [isControlled, onClose],
    );

    const handleEscKey = useCallback(
      (ev: KeyboardEvent) => {
        const eventIsFromSelectInput = Events.composedPath(ev).find(
          (element) => {
            return (
              element instanceof HTMLElement &&
              element.getAttribute("data-element") === "input" &&
              element.getAttribute("aria-expanded") === "true"
            );
          },
        );

        if (
          !eventIsFromSelectInput &&
          isOpen &&
          Events.isEscKey(ev) &&
          ownsEscape()
        ) {
          handledEscapeRef.current = true;
          closePopover(ev);
          openButtonRef.current?.focus({ preventScroll: true });
        }
      },
      [closePopover, isOpen, ownsEscape],
    );

    const handleKeyDownCapture = useCallback(
      (ev: KeyboardEvent | React.KeyboardEvent<HTMLElement>) => {
        if (Events.isEscKey(ev) && !ev.repeat) handledEscapeRef.current = false;
      },
      [],
    );

    const handleKeyUpCapture = useCallback(
      (ev: KeyboardEvent | React.KeyboardEvent<HTMLElement>) => {
        if (handledEscapeRef.current && Events.isEscKey(ev)) {
          handledEscapeRef.current = false;
          // Modal dismissal runs on keyup. The popover already handled this
          // press on keydown and moved focus back to its trigger.
          if (ownsEscape()) ev.stopPropagation();
        }
      },
      [ownsEscape],
    );

    useEffect(() => {
      document.addEventListener("keydown", handleEscKey);

      return () => {
        document.removeEventListener("keydown", handleEscKey);
      };
    }, [handleEscKey]);

    // as a menu list item there is no wrapper to capture the Escape key events
    useEffect(() => {
      if (!isMenuListItem) return undefined;

      document.addEventListener("keydown", handleKeyDownCapture, true);
      document.addEventListener("keyup", handleKeyUpCapture, true);

      return () => {
        document.removeEventListener("keydown", handleKeyDownCapture, true);
        document.removeEventListener("keyup", handleKeyUpCapture, true);
      };
    }, [isMenuListItem, handleKeyDownCapture, handleKeyUpCapture]);

    useEffect(() => {
      if (!shouldCoverButton && isOpen) {
        popoverContentNodeRef.current?.focus({ preventScroll: true });
      }
    }, [isOpen, shouldCoverButton, popoverContentNodeRef]);

    const handleOpenButtonClick = (
      e: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>,
    ) => {
      /* istanbul ignore else */
      if (!isControlled) setIsOpenInternal(!isOpen);

      // We want the open button to close the popover if it is already open
      if (!isOpen) onOpen?.(e);
      else onClose?.(e);
    };

    const handleCloseButtonClick = (
      e: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>,
    ) => {
      closePopover(e);
      openButtonRef.current?.focus({ preventScroll: true });
    };

    useFocusPortalContent(
      shouldCoverButton ? undefined : popoverContentNodeRef,
      shouldCoverButton ? undefined : openButtonRef,
      closePopover,
    );

    const renderOpenComponentProps = {
      tabIndex: 0,
      "aria-expanded": isOpen,
      "aria-haspopup": "dialog" as const,
      isOpen,
      "data-element": "popover-container-open-component",
      onClick: handleOpenButtonClick,
      ref: openButtonRef,
      id: isOpen ? undefined : popoverContainerId,
      "data-popover-container-button": "true",
      children: (
        <>
          {locale.popoverContainer.openButton.text()}
          <Icon type="ellipsis_vertical" />
        </>
      ),
      size,
    };

    const renderCloseComponentProps = {
      "data-element": "popover-container-close-component",
      tabIndex: 0,
      onClick: handleCloseButtonClick,
      ref: closeButtonRef,
      "aria-label": closeButtonAriaLabel,
      closeButtonDataProps,
    };

    const handleClickAway = (e: Event) => {
      if (isMenuListItem) {
        const target = e.target as Node;
        const backdrop = popoverContentNodeRef.current?.closest(
          '[data-role="popup-backdrop"]',
        );
        if (
          rootElements.some((element) => element.contains(target)) ||
          (backdrop && backdrop === target)
        ) {
          return;
        }
      }

      if (!isControlled) setIsOpenInternal(false);
      if (isOpen) onClose?.(e);
    };

    const handleClick = useClickAwayListener(handleClickAway, "mousedown");
    const [isAnimationComplete, setIsAnimationComplete] = useState(false);

    const { isWithinGlobalHeader } = useGlobalHeader();

    useImperativeHandle<PopoverContainerHandle, PopoverContainerHandle>(
      ref,
      () => ({
        focusButton() {
          openButtonRef.current?.focus();
        },
      }),
      [],
    );

    const popover = () => (
      <PopoverContainerContentStyle
        data-element="popover-container-content"
        role="dialog"
        aria-labelledby={popoverContainerId}
        aria-label={containerAriaLabel}
        aria-describedby={ariaDescribedBy}
        $popoverOffset={offset}
        $roundness={roundness}
        $borderRadius={borderRadius}
        $size={size}
        ref={popoverContentNodeRef}
        tabIndex={-1}
        disableAnimation={disableAnimation || reduceMotion}
        zIndex={isWithinGlobalHeader ? 10000 : 2000}
        $inMenu={inMenu}
        onMouseDown={isMenuListItem ? handleClick : undefined}
        {...filterStyledSystemPaddingProps(rest)}
      >
        <MenuContext.Provider value={{ inMenu: false }}>
          <PopoverContainerHeaderStyle
            onKeyDown={(e) => {
              if (
                !shouldCoverButton &&
                e.key === "Tab" &&
                e.shiftKey &&
                closeButtonRef.current === document.activeElement
              ) {
                e.preventDefault();
                closePopover(e);
                openButtonRef.current?.focus();
              }
            }}
          >
            {!title && renderCloseComponent(renderCloseComponentProps)}
            {title ? (
              <PopoverContainerTitleStyle
                id={popoverContainerId}
                data-element="popover-container-title"
              >
                {title}
              </PopoverContainerTitleStyle>
            ) : (
              <PopoverContainerHeaderContentStyle>
                {children}
              </PopoverContainerHeaderContentStyle>
            )}
            {title && renderCloseComponent(renderCloseComponentProps)}
          </PopoverContainerHeaderStyle>
          {title && children}
        </MenuContext.Provider>
      </PopoverContainerContentStyle>
    );

    const childrenToRender = () =>
      shouldCoverButton ? (
        <ModalContext.Provider value={{ isAnimationComplete }}>
          <FocusTrap wrapperRef={popoverContentNodeRef} isOpen={isOpen}>
            {popover()}
          </FocusTrap>
        </ModalContext.Provider>
      ) : (
        <>
          {popover()}
          <div
            data-element="tab-guard-bottom"
            data-focus-guard
            tabIndex={0}
            onFocus={(ev) => {
              /* istanbul ignore else */
              if (isOpen) {
                closePopover(ev);
                const { current: button } = openButtonRef;
                const { current: container } = popoverContentNodeRef;

                /* istanbul ignore else */
                if (button && container) {
                  const nextElement =
                    nextElementToFocus(button, container) ?? button;
                  (nextElement as HTMLElement).focus();
                }
              }
            }}
          />
        </>
      );

    // as a menu list item there is no wrapper to attach a ref to, so the open
    // component's roots are the elements between the two markers. They are
    // tracked with an observer, as the open component can replace its own root
    // without this component re-rendering.
    useIsomorphicLayoutEffect(() => {
      const parent = markerElement?.parentElement;
      if (!isMenuListItem || !markerElement || !endMarkerElement || !parent) {
        return undefined;
      }

      const updateRootElements = () => {
        const elements: HTMLElement[] = [];
        let node = markerElement.nextElementSibling;
        while (node && node !== endMarkerElement) {
          elements.push(node as HTMLElement);
          node = node.nextElementSibling;
        }

        const next = node ? elements : [];
        setRootElements((current) =>
          haveSameElements(current, next) ? current : next,
        );
      };

      updateRootElements();
      const observer = new MutationObserver(updateRootElements);
      observer.observe(parent, { childList: true });
      return () => observer.disconnect();
    }, [isMenuListItem, markerElement, endMarkerElement]);

    useIsomorphicLayoutEffect(() => {
      const anchor = isMenuListItem ? markerElement : popoverReference;
      const closestHeader = inMenu
        ? (anchor?.closest(
            "[data-component='global-header']",
          ) as HTMLElement | null)
        : null;
      const closestMenu = inMenu
        ? (anchor?.closest("[data-component='menu']")
            ?.parentElement as HTMLElement | null)
        : null;
      const tokensWrapper = anchor?.closest(
        "[data-component='tokens-wrapper']",
      ) as HTMLElement | null;

      setAltTarget(
        closestHeader ??
          closestMenu ??
          tokensWrapper ??
          /* istanbul ignore next */ null,
      );
    }, [inMenu, isMenuListItem, markerElement, popoverReference]);

    // Prefer the closest global header or menu, then a tokens wrapper, before
    // falling back to the popover reference itself. As a menu list item, the
    // fallback is the list, so the popup is not placed inside the open component.
    const popoverTarget =
      altTarget ??
      (isMenuListItem
        ? (markerElement?.parentElement ?? null)
        : popoverReference);

    const popoverElement = (
      <CSSTransition
        nodeRef={popoverContentNodeRef}
        timeout={{ exit: disableAnimation ? 0 : 300 }}
        in={isOpen}
        unmountOnExit
        onEntered={
          shouldCoverButton
            ? /* istanbul ignore next */ () => setIsAnimationComplete(true)
            : undefined
        }
        onExiting={
          shouldCoverButton
            ? /* istanbul ignore next */ () => setIsAnimationComplete(false)
            : undefined
        }
      >
        <Popover
          reference={reference}
          placement={getPlacement()}
          popoverStrategy={
            disableAnimation || reduceMotion ? "fixed" : "absolute"
          }
          middleware={popoverMiddleware}
          childRefOverride={popoverContentNodeRef}
          disableBackgroundUI={isInTable}
          portalTarget={popoverTarget}
        >
          {childrenToRender()}
        </Popover>
      </CSSTransition>
    );

    if (isMenuListItem) {
      // no wrapper elements, so the open component's list item stays a direct
      // child of the menu list. A template element is permitted inside a list.
      // The two markers delimit the open component's root elements.
      return (
        <>
          <template
            ref={setMarkerElement}
            {...tagComponent("popover-container", rest)}
          />
          {renderOpenComponent(renderOpenComponentProps)}
          <template ref={setEndMarkerElement} />
          {popoverElement}
        </>
      );
    }

    return (
      <PopoverContainerWrapperStyle
        onMouseDown={handleClick}
        onKeyDownCapture={handleKeyDownCapture}
        onKeyUpCapture={handleKeyUpCapture}
        $hasFullWidth={hasFullWidth}
        {...tagComponent("popover-container", rest)}
      >
        <div className="popover-open-component" ref={setPopoverReference}>
          {renderOpenComponent(renderOpenComponentProps)}
        </div>
        {popoverElement}
      </PopoverContainerWrapperStyle>
    );
  },
);

export default PopoverContainer;
