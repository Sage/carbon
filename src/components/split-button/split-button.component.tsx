import RefComposer from "../../__internal__/ref-composer/ref-composer.component";
import React, {
  useContext,
  useRef,
  forwardRef,
  useImperativeHandle,
  useEffect,
  useState,
  useCallback,
} from "react";
import { MarginProps } from "styled-system";
import Icon, { IconType } from "../icon";
import { getControlIconSize } from "../icon/icon.utils";
import Button from "../button/__next__";
import StyledSplitButton, {
  StyledPopoverMenuWrapper,
  StyledBackdrop,
} from "./split-button.style";
import StyledSplitButtonToggle from "./split-button-toggle.style";
import { PopoverMenu } from "../../__internal__/popover-menu";

import {
  filterStyledSystemMarginProps,
  filterOutStyledSystemSpacingProps,
} from "../../style/utils";
import useAdaptiveSidebarModalFocus from "../../hooks/__internal__/useAdaptiveSidebarModalFocus";
import SplitButtonContext from "./__internal__/split-button.context";
import useLocale from "../../hooks/__internal__/useLocale";
import { TagProps } from "../../__internal__/utils/helpers/tags";
import { TableBodyContext } from "../table/__internal__/contexts";

export interface SplitButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    MarginProps,
    TagProps {
  /**
   * @deprecated This prop is deprecated and has no effect. It will be removed in a future release.
   */
  align?: "left" | "right";
  /**
   * @deprecated This prop is deprecated and will be removed in a future release. Please use `variantType` instead.
   * SplitButton variant type. */
  buttonType?: "primary" | "secondary";
  /**
   * The variant type of the main and toggle buttons. Takes precedence over the deprecated `buttonType` prop.
   */
  variantType?: "primary" | "secondary";
  /** The additional button to display. */
  children: React.ReactNode;
  /** Prop to specify an aria-label for the component */
  "aria-label"?: string;
  /** Gives the button a disabled state. */
  disabled?: boolean;
  /** Defines an Icon position within the button: "before" | "after" */
  iconPosition?: "before" | "after";
  /** Defines an Icon type within the button */
  iconType?: IconType;
  /** Set the width of the menu. Defaults to the width of the SplitButton. */
  menuWidth?: string;
  /** The size of the buttons. */
  size?: "small" | "medium" | "large";
  /**
   * @deprecated This prop is no longer supported on this component.
   * Second text child, renders under main text, only when size is "large" */
  subtext?: string;
  /** The text to be displayed in the main button. */
  text: string;
  /**
   * @deprecated This prop is deprecated and will be removed in a future release.
   * Renders the white variant of the secondary split button */
  isWhite?: boolean;
  /**
   * @deprecated This prop is deprecated and will be removed in a future release.
   * Sets rendering position of menu. */
  position?: "left" | "right";
}

export type SplitButtonHandle = {
  /** Programmatically focus the main button */
  focusMainButton: () => void;
  /** Programmatically focus the toggle button. */
  focusToggleButton: () => void;
} | null;

export const SplitButton = forwardRef<SplitButtonHandle, SplitButtonProps>(
  (
    {
      align: _align,
      position = "right",
      buttonType,
      variantType,
      children,
      disabled = false,
      iconPosition = "before",
      iconType,
      menuWidth,
      onClick,
      size = "medium",
      subtext: _subtext,
      text,
      "data-element": dataElement,
      "data-role": dataRole,
      "aria-label": ariaLabel,
      isWhite,
      ...rest
    },
    ref,
  ) => {
    const locale = useLocale();
    const [showAdditionalButtons, setShowAdditionalButtons] = useState(false);

    const mainButtonRef = useRef<HTMLButtonElement>(null);
    const toggleButtonRef = useRef<HTMLButtonElement>(null);
    const [buttonElement, setButtonElement] = useState<HTMLDivElement | null>(
      null,
    );
    const toggleWrapperRef = useRef<HTMLDivElement>(null);

    const { isInTable } = useContext(TableBodyContext);

    const actualVariant = variantType ?? buttonType ?? "primary";

    const shouldRenderIsWhiteVariant = actualVariant === "secondary" && isWhite;

    useImperativeHandle<SplitButtonHandle, SplitButtonHandle>(
      ref,
      () => ({
        focusMainButton() {
          mainButtonRef.current?.focus();
        },
        focusToggleButton() {
          toggleButtonRef.current?.focus();
        },
      }),
      [],
    );

    const hideButtons = useCallback(() => {
      setShowAdditionalButtons(false);
    }, []);

    const showButtons = useCallback(() => {
      setShowAdditionalButtons(true);
    }, []);

    useEffect(() => {
      if (!isInTable) return;

      const handleClickOnPopupBackdrop = (ev: MouseEvent) => {
        if (
          ev.target instanceof HTMLElement &&
          ev.target.dataset.role === "popup-backdrop" &&
          showAdditionalButtons
        ) {
          hideButtons();
        }
      };

      document.addEventListener("click", handleClickOnPopupBackdrop);

      return () => {
        document.removeEventListener("click", handleClickOnPopupBackdrop);
      };
    }, [hideButtons, isInTable, showAdditionalButtons]);

    const handleMainClick = (
      ev: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>,
    ) => {
      onClick?.(ev as React.MouseEvent<HTMLButtonElement>);
      if (showAdditionalButtons) {
        hideButtons();
      }
    };

    const handleToggleClick = () => {
      if (showAdditionalButtons) {
        hideButtons();
      } else {
        showButtons();
      }
    };

    const handleChildButtonClick = useCallback(
      (
        childOnClick?: React.MouseEventHandler<
          HTMLButtonElement | HTMLAnchorElement
        >,
      ) =>
        (ev: React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>) => {
          childOnClick?.(ev);
          hideButtons();
          toggleButtonRef.current?.focus();
        },
      [hideButtons],
    );

    useAdaptiveSidebarModalFocus(() => hideButtons());

    const contextValue = {
      inSplitButton: true,
      onChildButtonClick: handleChildButtonClick,
    };

    return (
      <StyledSplitButton
        data-component="split-button"
        data-element={dataElement}
        data-role={dataRole}
        $variantType={actualVariant}
        ref={setButtonElement}
        {...filterStyledSystemMarginProps(rest)}
      >
        {isInTable && showAdditionalButtons && (
          <StyledBackdrop
            data-role="popup-backdrop"
            data-testid="popup-backdrop"
          />
        )}
        <Button
          data-element="main-button"
          ref={mainButtonRef}
          size={size}
          iconType={iconType}
          disabled={disabled}
          variantType={actualVariant}
          iconPosition={iconPosition}
          onClick={handleMainClick}
          isWhite={shouldRenderIsWhiteVariant}
          {...filterOutStyledSystemSpacingProps(rest)}
        >
          {text}
        </Button>
        <SplitButtonContext.Provider value={contextValue}>
          <StyledPopoverMenuWrapper ref={toggleWrapperRef}>
            <PopoverMenu<HTMLButtonElement>
              open={showAdditionalButtons}
              onOpen={showButtons}
              onClose={hideButtons}
              size={size}
              placement={
                position === "left"
                  ? /* istanbul ignore next */ "bottom-start"
                  : "bottom-end"
              }
              isButtonMenu
              disablePortal={!isInTable}
              controlElement={buttonElement}
              matchReferenceWidth
              popoverStrategy="fixed"
              width={menuWidth}
              popoverControl={(ref, props) => (
                <RefComposer refs={[ref, toggleButtonRef]}>
                  {(combinedRef) => (
                    <StyledSplitButtonToggle
                      {...props}
                      aria-label={ariaLabel || locale.splitButton.ariaLabel()}
                      data-element="toggle-button"
                      type="button"
                      ref={combinedRef}
                      disabled={disabled}
                      $displayed={showAdditionalButtons}
                      $size={size}
                      $variant="default"
                      $variantType={actualVariant}
                      onClick={handleToggleClick}
                      isWhite={shouldRenderIsWhiteVariant}
                    >
                      <Icon type="dropdown" size={getControlIconSize(size)} />
                    </StyledSplitButtonToggle>
                  )}
                </RefComposer>
              )}
            >
              {children}
            </PopoverMenu>
          </StyledPopoverMenuWrapper>
        </SplitButtonContext.Provider>
      </StyledSplitButton>
    );
  },
);

export default SplitButton;
