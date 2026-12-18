import useCombinedRefs from "../../../hooks/__internal__/useCombinedRefs";
import type {
  SelectOptionElement,
  SelectOptionProps,
} from "../__internal__/utils/option-element.types";
import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  useMemo,
} from "react";
import isEqual from "lodash/isEqual";
import type { HTMLAttributes } from "react";

import {
  filterOutStyledSystemSpacingProps,
  filterStyledSystemMarginProps,
} from "../../../style/utils";
import StyledSelect from "../select.style";
import SelectTextbox, {
  FormInputPropTypes,
} from "../__internal__/select-textbox";
import { CommonTextboxProps } from "../../textbox";
import { NON_FUNCTIONING_PROPS } from "../../textbox/textbox.component";
import type { TextInputProps } from "../../textbox/__internal__/__next__/text-input.component";
import filterPropsByName from "../../../__internal__/utils/helpers/filter-props";
import { ListPlacement } from "../__internal__/select-list/select-list.component";
import NextSelectList, {
  SelectListOnSelectData,
} from "../__internal__/select-list/__next__";
import RefComposer from "../../../__internal__/ref-composer/ref-composer.component";
import useIdPolyfill from "../../../hooks/__internal__/useIdPolyfill";
import getNextChildByText from "../__internal__/utils/get-next-child-by-text";
import isExpectedOption from "../__internal__/utils/is-expected-option";
import isExpectedValue from "../__internal__/utils/is-expected-value";
import isNavigationKey from "../__internal__/utils/is-navigation-key";
import ActionOption from "../action-option";
import Option from "../option";
import OptionGroupHeader from "../option-group-header";
import useInputAccessibility from "../../../hooks/__internal__/useInputAccessibility/useInputAccessibility";
import useAdaptiveSidebarModalFocus from "../../../hooks/__internal__/useAdaptiveSidebarModalFocus";

export interface CustomSelectChangeEvent
  extends React.ChangeEvent<HTMLInputElement> {
  selectionConfirmed?: boolean;
}

export interface SimpleSelectProps
  extends Omit<
    FormInputPropTypes,
    | "align"
    | "defaultValue"
    | "value"
    | "leftChildren"
    | "inert"
    | "onChangeDeferred"
    | "deferTimeout"
    | "iconOnClick"
    | "iconOnMouseDown"
    | "iconTabIndex"
    | "inputIcon"
    | "fieldHelp"
    | "labelHelp"
    | "labelInline"
    | "labelWidth"
    | "placeholder"
    | "info"
  > {
  /** Prop to specify the aria-describedby property of the component input */
  "aria-describedby"?: string;
  /** Prop to specify the aria-label attribute of the component input */
  "aria-label"?: string;
  /** Prop to specify the aria-labelledby property of the component input */
  "aria-labelledby"?: string;
  /** Option children, with optional OptionGroupHeaders, for the SelectList */
  children: React.ReactNode;
  /** If true the loader animation is displayed in the option list */
  isLoading?: boolean;
  /** @deprecated `info` no longer has any effect in SimpleSelect. */
  info?: CommonTextboxProps["info"];
  /** @deprecated `fieldHelp` no longer has any effect in SimpleSelect. Use `inputHint` instead. */
  fieldHelp?: CommonTextboxProps["fieldHelp"];
  /** @deprecated `labelHelp` no longer has any effect in SimpleSelect. Use `inputHint` instead. */
  labelHelp?: CommonTextboxProps["labelHelp"];
  /** When true label is inline */
  labelInline?: boolean;
  /** @deprecated `labelWidth` no longer has any effect in SimpleSelect. */
  labelWidth?: CommonTextboxProps["labelWidth"];
  /** @deprecated `placeholder` no longer has any effect in SimpleSelect. */
  placeholder?: FormInputPropTypes["placeholder"];
  /** @deprecated `onChangeDeferred` is no longer called by SimpleSelect. */
  onChangeDeferred?: CommonTextboxProps["onChangeDeferred"];
  /** @deprecated `deferTimeout` no longer has any effect in SimpleSelect. */
  deferTimeout?: CommonTextboxProps["deferTimeout"];
  /** @deprecated `iconOnClick` is no longer called by SimpleSelect. */
  iconOnClick?: CommonTextboxProps["iconOnClick"];
  /** @deprecated `iconOnMouseDown` is no longer called by SimpleSelect. */
  iconOnMouseDown?: CommonTextboxProps["iconOnMouseDown"];
  /** @deprecated `iconTabIndex` no longer has any effect in SimpleSelect. */
  iconTabIndex?: CommonTextboxProps["iconTabIndex"];
  /** @deprecated `inputIcon` no longer has any effect in SimpleSelect. */
  inputIcon?: CommonTextboxProps["inputIcon"];
  /** @deprecated `align` no longer has any effect in SimpleSelect. */
  align?: TextInputProps["align"];
  /** @deprecated `leftChildren` no longer has any effect in SimpleSelect. */
  leftChildren?: TextInputProps["leftChildren"];
  /** @deprecated `inert` is no longer applied by SimpleSelect. */
  inert?: HTMLAttributes<HTMLInputElement>["inert"];
  /** @deprecated `multiColumn` no longer enables multi-column options in SimpleSelect. */
  multiColumn?: boolean;
  /** A callback that is triggered when a user scrolls to the bottom of the list */
  onListScrollBottom?: () => void;
  /** A custom callback for when the dropdown menu opens */
  onOpen?: () => void;
  /** If true the Component opens on focus */
  openOnFocus?: boolean;
  /** @deprecated `tableHeader` is no longer rendered by SimpleSelect. */
  tableHeader?: React.ReactNode;
  /**
   * @deprecated `transparent` has been deprecated. Use `variant="subtle"` instead.
   * Retained as a compatibility alias for the subtle variant.
   */
  transparent?: boolean;
  /** The visual variant of the component */
  variant?: "typical" | "subtle";
  /** The selected value(s) */
  value: string | Record<string, unknown>;
  /** @deprecated `tooltipPosition` no longer has any effect in SimpleSelect. */
  tooltipPosition?: "top" | "bottom" | "left" | "right";
  /** Maximum list height in pixels. Defaults to five and a half options for the selected size. */
  listMaxHeight?: number;
  /** @deprecated `listPlacement` no longer has any effect; the list is positioned automatically. */
  listPlacement?: ListPlacement;
  /** Use the opposite list placement if the set placement does not fit */
  flipEnabled?: boolean;
  /** Set this prop to enable a virtualised list of options. If it is not used then all options will be in the
   * DOM at all times, which may cause performance problems on very large lists */
  enableVirtualScroll?: boolean;
  /** The number of options to render into the DOM at once, either side of the currently-visible ones.
   * Higher values make for smoother scrolling but may impact performance.
   * Only used if the `enableVirtualScroll` prop is set. */
  virtualScrollOverscan?: number;
  /** The time in milliseconds before the typeahead keyboard buffer is cleared. Defaults to 1500. */
  typeaheadTimeout?: number;
  /** @deprecated `isRequired` no longer has any effect in SimpleSelect. Use `required` instead. */
  isRequired?: boolean;
  /** Specify a callback triggered on change */
  onChange: (
    ev: CustomSelectChangeEvent | React.ChangeEvent<HTMLInputElement>,
  ) => void;
  /** @deprecated `listWidth` no longer has any effect in SimpleSelect. */
  listWidth?: number;
}

const LOCAL_NON_FUNCTIONING_PROPS = new Set([
  "align",
  "onChangeDeferred",
  "deferTimeout",
  "iconOnClick",
  "iconOnMouseDown",
  "iconTabIndex",
  "inputIcon",
  "inert",
  "multiColumn",
  "tableHeader",
  "isRequired",
  "listPlacement",
  "listWidth",
  "fieldHelp",
  "labelHelp",
  "placeholder",
  "leftChildren",
]);

const inheritedNonFunctioningProps = Array.from(NON_FUNCTIONING_PROPS);

const TYPEAHEAD_TIMEOUT = 1500;

const SIMPLE_SELECT_NON_FUNCTIONING_PROPS = new Set([
  ...inheritedNonFunctioningProps,
  ...LOCAL_NON_FUNCTIONING_PROPS,
]);

export const SimpleSelect = React.forwardRef<
  HTMLInputElement,
  SimpleSelectProps
>(
  (
    {
      "aria-describedby": ariaDescribedBy,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledby,
      value,
      id,
      label,
      name,
      disabled,
      readOnly,
      size = "medium",
      children,
      transparent,
      openOnFocus = false,
      variant = "typical",
      onOpen,
      onChange,
      onClick,
      onFocus,
      onKeyDown,
      onBlur,
      isLoading,
      listMaxHeight,
      onListScrollBottom,
      tableHeader,
      "data-element": dataElement,
      "data-role": dataRole,
      flipEnabled = true,
      enableVirtualScroll,
      virtualScrollOverscan,
      typeaheadTimeout = TYPEAHEAD_TIMEOUT,
      required,
      listWidth,
      validationMessagePositionTop = true,
      ...props
    },
    ref,
  ) => {
    const selectListId = useIdPolyfill();
    const [containerElement, setContainerElement] =
      useState<HTMLDivElement | null>(null);
    const filterTimer = useRef<number | undefined>(undefined);
    const isMouseDownReported = useRef<boolean | undefined>(undefined);
    const isTimerCounting = useRef<boolean | undefined>(undefined);
    const filterText = useRef<string | undefined>(undefined);
    const suppressRefocusOnSelect = useRef<boolean>(false);
    const [textboxRef, setTextboxRef] = useState<HTMLInputElement>();
    const [isOpen, setOpenState] = useState(false);
    const [textValue, setTextValue] = useState<string | undefined>("");
    const [wrappedOptions, setWrappedOptions] = useState<
      (SelectListOnSelectData & {
        disabled?: boolean;
        order?: number;
        nestedOrder: number;
        action?: boolean;
      })[]
    >([]);
    const [selectedValue, setSelectedValue] = useState<
      string | Record<string, unknown> | undefined
    >(value);
    const selectedValueRef = useRef<
      string | Record<string, unknown> | undefined
    >(value);
    selectedValueRef.current = value !== undefined ? value : selectedValue;
    const generatedInputId = useIdPolyfill();
    const inputId = id || generatedInputId;
    const { labelId } = useInputAccessibility({
      id: inputId,
      label,
    });
    const focusTimer = useRef<number | undefined>(undefined);
    const openOnFocusFlagBlock = useRef<boolean>(false);

    const childOptions = useMemo(
      () => React.Children.toArray(children),
      [children],
    ) as SelectOptionElement[];

    const onWrappedOptionRender = useCallback(
      (
        option: SelectListOnSelectData & {
          disabled?: boolean;
          order?: number;
          nestedOrder?: number;
          action?: boolean;
        },
      ) => {
        const wrappedOption = {
          ...option,
          nestedOrder: Number(option.nestedOrder),
        };
        setWrappedOptions((current) => {
          const previousIndex = current.findIndex(
            (entry) => entry.id === wrappedOption.id,
          );
          const previous = current[previousIndex];
          if (
            previous &&
            previous.text === wrappedOption.text &&
            isEqual(previous.value, wrappedOption.value) &&
            previous.disabled === wrappedOption.disabled &&
            previous.order === wrappedOption.order &&
            previous.nestedOrder === wrappedOption.nestedOrder &&
            previous.action === wrappedOption.action
          ) {
            if (
              previous.value !== wrappedOption.value &&
              selectedValueRef.current !== undefined &&
              isExpectedValue(wrappedOption.value, selectedValueRef.current)
            ) {
              return current.map((entry, index) =>
                index === previousIndex ? wrappedOption : entry,
              );
            }
            return current;
          }
          if (previousIndex === -1) return [...current, wrappedOption];
          return current.map((entry, index) =>
            index === previousIndex ? wrappedOption : entry,
          );
        });
      },
      [],
    );

    const onWrappedOptionRemove = useCallback((optionId: string) => {
      setWrappedOptions((current) =>
        current.some((option) => option.id === optionId)
          ? current.filter((option) => option.id !== optionId)
          : current,
      );
    }, []);

    const typeaheadOptions = useMemo(() => {
      const options: SelectOptionElement[] = [];
      let order = 0;

      const visit = (nodes: React.ReactNode) => {
        React.Children.forEach(nodes, (child) => {
          if (!React.isValidElement<React.PropsWithChildren<unknown>>(child)) {
            return;
          }
          if (child.type === React.Fragment) {
            visit(child.props.children);
            return;
          }
          if (child.type === OptionGroupHeader) return;
          if (typeof child.type === "string") return;

          const childOrder = order;
          order += 1;
          if (child.type === Option) {
            const option = child as SelectOptionElement;
            if (!option.props.disabled) {
              options.push(option);
            }
            return;
          }
          if (child.type === ActionOption) {
            const option = child as SelectOptionElement;
            if (!option.props.disabled && option.props.onClick === undefined) {
              options.push(option);
            }
            return;
          }
          wrappedOptions
            .filter(
              (option) =>
                option.order === childOrder &&
                !option.disabled &&
                !option.action &&
                option.value !== undefined,
            )
            .sort((first, second) => first.nestedOrder - second.nestedOrder)
            .forEach((option) =>
              options.push(
                <Option
                  key={option.id}
                  text={option.text}
                  value={option.value}
                />,
              ),
            );
        });
      };

      visit(children);
      return options;
    }, [children, wrappedOptions]);

    const createCustomEvent = useCallback(
      (
        newValue?: string | Record<string, unknown>,
        selectionConfirmed = false,
      ) => {
        const customEvent = {
          target: {
            ...(name && { name }),
            ...(id && { id }),
            value: newValue,
          },
          selectionConfirmed,
        };

        return customEvent as CustomSelectChangeEvent;
      },
      [name, id],
    );

    const selectValueStartingWithText = useCallback(
      (newFilterText: string) => {
        const previousIndex = typeaheadOptions.findIndex(
          (child) =>
            React.isValidElement<SelectOptionProps>(child) &&
            isExpectedOption(child, selectedValue),
        );
        const match = getNextChildByText(
          newFilterText,
          typeaheadOptions,
          previousIndex,
        );

        if (match?.props.value !== undefined) {
          onChange(createCustomEvent(match.props.value));
        }
      },
      [typeaheadOptions, createCustomEvent, onChange, selectedValue],
    );

    const triggerFilterChange = useCallback(
      (newCharacter: string) => {
        if (isTimerCounting.current) {
          const newVal = filterText.current + newCharacter;

          filterText.current = newVal;
          selectValueStartingWithText(newVal);
          window.clearTimeout(filterTimer.current);
        } else {
          filterText.current = newCharacter;
          selectValueStartingWithText(newCharacter);
        }

        isTimerCounting.current = true;
        window.clearTimeout(filterTimer.current);

        filterTimer.current = window.setTimeout(() => {
          isTimerCounting.current = false;
          filterText.current = "";
        }, typeaheadTimeout);
      },
      [selectValueStartingWithText, typeaheadTimeout],
    );

    const handleTextboxKeydown = useCallback(
      (event: React.KeyboardEvent<HTMLInputElement>) => {
        const { key } = event;

        onKeyDown?.(event);

        if (readOnly) return;

        if (
          !isOpen &&
          (key === " " || key === "Enter" || isNavigationKey(key))
        ) {
          event.preventDefault();
          suppressRefocusOnSelect.current = false;

          setOpenState(() => {
            onOpen?.();

            return true;
          });

          return;
        }

        if (isOpen && key === "Tab") {
          suppressRefocusOnSelect.current = true;

          return;
        }

        if (isOpen && (key === " " || isNavigationKey(key))) {
          event.preventDefault();

          return;
        }

        if (key.length === 1 && !event.metaKey && !event.ctrlKey) {
          triggerFilterChange(key);
        }
      },
      [isOpen, triggerFilterChange, onKeyDown, onOpen, readOnly],
    );

    const handleGlobalClick = useCallback(() => {
      isMouseDownReported.current = false;
    }, []);

    useEffect(() => {
      setSelectedValue(value);
    }, [value]);

    useEffect(() => {
      const matchingOption = childOptions.find((child) =>
        isExpectedOption(child, selectedValue),
      );
      let newText: string | undefined = "";

      if (matchingOption) {
        newText = matchingOption.props.text;
      } else if (selectedValue !== undefined) {
        newText =
          wrappedOptions.find(
            (option) =>
              option.value !== undefined &&
              isExpectedOption(<Option value={option.value} />, selectedValue),
          )?.text ??
          childOptions.find(
            (child) =>
              React.isValidElement<SelectOptionProps>(child) &&
              child.props.value !== undefined &&
              isExpectedOption(
                <Option value={child.props.value} />,
                selectedValue,
              ),
          )?.props.text;
      }

      setTextValue(newText);
    }, [selectedValue, childOptions, wrappedOptions]);

    useEffect(() => {
      const clickEvent = "click";

      window.addEventListener(clickEvent, handleGlobalClick);

      return function cleanup() {
        window.removeEventListener(clickEvent, handleGlobalClick);
      };
    }, [handleGlobalClick]);

    useEffect(() => {
      return function cleanup() {
        window.clearTimeout(filterTimer.current);
        window.clearTimeout(focusTimer.current);
      };
    }, []);

    function handleTextboxClick(event: React.MouseEvent<HTMLInputElement>) {
      isMouseDownReported.current = false;

      onClick?.(event);

      setOpenState((isAlreadyOpen) => {
        openOnFocusFlagBlock.current = isAlreadyOpen;

        if (isAlreadyOpen) {
          return false;
        }

        onOpen?.();

        return true;
      });
    }

    function handleTextboxBlur(event: React.FocusEvent<HTMLInputElement>) {
      if (isMouseDownReported.current) {
        return;
      }
      onBlur?.(event);
    }

    useAdaptiveSidebarModalFocus(() => setOpenState(false));

    function handleTextboxMouseDown() {
      isMouseDownReported.current = true;
    }

    function handleTextboxFocus(event: React.FocusEvent<HTMLInputElement>) {
      onFocus?.(event);

      if (isMouseDownReported.current) {
        isMouseDownReported.current = false;

        return;
      }

      if (openOnFocus) {
        window.clearTimeout(focusTimer.current);

        if (openOnFocusFlagBlock.current) {
          openOnFocusFlagBlock.current = false;
          return;
        }

        // we need to use a timeout here as there is a race condition when rendered in a modal
        // whereby the select list isn't visible when the select is auto focused straight away
        focusTimer.current = window.setTimeout(() => {
          setOpenState((isAlreadyOpen) => {
            if (isAlreadyOpen) {
              return true;
            }

            onOpen?.();

            return true;
          });
        });
      }
    }

    const onSelectOption = (optionData: SelectListOnSelectData) => {
      const { value: newValue } = optionData;

      onChange(createCustomEvent(newValue, true));
      setOpenState(false);

      if (suppressRefocusOnSelect.current) {
        suppressRefocusOnSelect.current = false;
        return;
      }

      textboxRef?.focus();
    };

    const onSelectListClose = useCallback(() => {
      setOpenState(false);
    }, []);

    const assignInput = useCombinedRefs(ref, setTextboxRef);

    function getTextboxProps() {
      return {
        id: inputId,
        name,
        disabled,
        readOnly,
        selectedValue,
        formattedValue: textValue,
        onClick: handleTextboxClick,
        label,
        labelId,
        onMouseDown: handleTextboxMouseDown,
        onFocus: handleTextboxFocus,
        onKeyDown: handleTextboxKeydown,
        onBlur: handleTextboxBlur,
        required,
        variant: transparent ? "subtle" : variant,
        ...filterPropsByName(
          filterOutStyledSystemSpacingProps(props) as Record<string, unknown>,
          SIMPLE_SELECT_NON_FUNCTIONING_PROPS,
        ),
        "data-component": undefined,
      };
    }

    const marginProps = filterStyledSystemMarginProps(props);

    const mappedInputWidth = props.inputWidth;

    return (
      <StyledSelect
        className="simple-select"
        $labelInline={props.labelInline}
        $size={size}
        disabled={disabled}
        readOnly={readOnly}
        data-component="simple-select"
        data-role={dataRole}
        data-element={dataElement}
        isOpen={isOpen}
        {...marginProps}
      >
        <NextSelectList
          open={isOpen}
          id={selectListId}
          labelId={labelId}
          size={size}
          maxHeight={
            listMaxHeight !== undefined ? `${listMaxHeight}px` : undefined
          }
          selectedValue={selectedValue}
          listboxAriaLabel={ariaLabel}
          controlElement={containerElement}
          enableVirtualScroll={enableVirtualScroll}
          virtualScrollOverscan={virtualScrollOverscan}
          flipEnabled={flipEnabled}
          onListScrollBottom={onListScrollBottom}
          isLoading={isLoading}
          selectOnSpaceAndTab
          controlWrapperStyle={{ width: "100%" }}
          onSelect={onSelectOption}
          onOptionRender={onWrappedOptionRender}
          onOptionRemove={onWrappedOptionRemove}
          onClose={onSelectListClose}
          popoverControl={(controlRef, controlProps) => (
            <RefComposer refs={[assignInput, controlRef]}>
              {(combinedRef) => (
                <SelectTextbox
                  containerRef={setContainerElement}
                  ariaLabel={ariaLabel}
                  ariaLabelledby={ariaLabelledby}
                  aria-describedby={ariaDescribedBy}
                  isOpen={isOpen}
                  value={textValue}
                  size={size}
                  selectType="simple"
                  {...getTextboxProps()}
                  {...controlProps}
                  ref={combinedRef}
                  inputWidth={mappedInputWidth}
                  validationMessagePositionTop={validationMessagePositionTop}
                  onChange={() => {}}
                />
              )}
            </RefComposer>
          )}
        >
          {children}
        </NextSelectList>
      </StyledSelect>
    );
  },
);

export default SimpleSelect;
