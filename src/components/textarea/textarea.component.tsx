import useCombinedRefs from "../../hooks/__internal__/useCombinedRefs";
import React, {
  useRef,
  useEffect,
  useContext,
  useCallback,
  useState,
} from "react";
import { MarginProps } from "styled-system";

import { IconType } from "../icon";
import { ValidationProps } from "../../__internal__/validations";
import tagComponent, { TagProps } from "../../__internal__/utils/helpers/tags";
import { InputPresentation } from "../../__internal__/legacy-input";
import useCharacterCount from "../../hooks/useCharacterCount";

import {
  InputBehaviour,
  InputContext,
  InputGroupContext,
} from "../../__internal__/input-behaviour";
import InputIconToggle from "../../__internal__/input-icon-toggle";
import guid from "../../__internal__/utils/helpers/guid";
import StyledTextarea, {
  StyledTextareaFieldLine,
  StyledTextareaInput,
  StyledTextareaLabelContainer,
  StyledTextareaValidationContainer,
} from "./textarea.style";
import { TooltipProvider } from "../../__internal__/tooltip-provider";
import useInputAccessibility from "../../hooks/__internal__/useInputAccessibility";
import ErrorBorder from "../../__internal__/error-border/error-border.style";
import ValidationMessage from "../../__internal__/validation-message";
import Logger from "../../__internal__/utils/logger";
import { BorderRadiusType } from "../box/box.component";
import HintText from "../../__internal__/hint-text";
import { filterStyledSystemMarginProps } from "../../style/utils";
import FieldsetContext from "../fieldset/__internal__/fieldset.context";
import Label from "../../__internal__/label";

import {
  globalFontStaticCompRegularS,
  globalFontStaticCompRegularM,
  globalFontStaticCompRegularL,
  globalSpaceCompXs,
  globalSpaceCompS,
  globalSpaceCompM,
} from "./__internal__/tokens";

export const parseValueUnit = (str: string): number => {
  const match = str.match(/^(-?\d*\.?\d+)(px|em|rem|%)$/);
  if (!match) {
    Logger.warn(`Unexpected value/unit format: "${str}"`);
    return 0;
  }
  return parseFloat(match[1]);
};

const textareaRowHeightBySize = {
  small:
    parseFloat(globalFontStaticCompRegularS.lineHeight.toString()) *
    parseValueUnit(globalFontStaticCompRegularS.fontSize),
  medium:
    parseFloat(globalFontStaticCompRegularM.lineHeight.toString()) *
    parseValueUnit(globalFontStaticCompRegularM.fontSize),
  large:
    parseFloat(globalFontStaticCompRegularL.lineHeight.toString()) *
    parseValueUnit(globalFontStaticCompRegularL.fontSize),
};

const textareaTopPaddingBySize = {
  small: parseValueUnit(globalSpaceCompXs),
  medium: parseValueUnit(globalSpaceCompS),
  large: parseValueUnit(globalSpaceCompM),
};

export const getDefaultMinHeightBySize = (
  size: "small" | "medium" | "large",
) => {
  const rowHeight = textareaRowHeightBySize[size];
  const topPadding = textareaTopPaddingBySize[size];
  return 3 * rowHeight + 2 * topPadding;
};

export interface TextareaProps
  extends ValidationProps,
    MarginProps,
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "size">,
    TagProps {
  /** Prop to specify the aria-labelledby property of the component */
  "aria-labelledby"?: string;
  /** id of the input */
  id?: string;
  /** @deprecated [Legacy] The default value alignment on the input. This property is deprecated and will be removed in future versions. */
  align?: "left" | "right";
  /**
   * @deprecated [Legacy] Specify a custom border radius for the input. This prop is retained for
   * backwards compatibility but no longer has any effect (use `borderRadius` instead).
   * This property is deprecated and will be removed in future versions.
   */
  inputBorderRadius?: BorderRadiusType | BorderRadiusType[];
  /**
   * @deprecated [Legacy] Id of the validation icon. This prop no longer has any effect as the
   * legacy validation icon has been removed. This property is deprecated and will be removed
   * in future versions.
   */
  validationIconId?: string;
  /**
   * @deprecated Breakpoint for adaptive label (inline labels change to top aligned).
   * This prop no longer has any effect - responsive label behaviour should be handled by
   * the implementing team. It is retained for backwards compatibility and will be removed
   * in future versions.
   **/
  adaptiveLabelBreakpoint?: number;
  /** Automatically focus the input on component mount */
  autoFocus?: boolean;
  /** Character limit of the textarea */
  characterLimit?: number;
  /** Type of the icon that will be rendered next to the input */
  children?: React.ReactNode;
  /** If true, the component will be disabled */
  disabled?: boolean;
  /**
   * Indicate that error has occurred.
   * Pass string to display icon, tooltip and red border.
   * Pass true boolean to only display red border.
   */
  error?: boolean | string;
  /** Allows the Textareas Height to change based on user input */
  expandable?: boolean;
  /** Specifies the number of visible text lines. When set, the textarea expands up to this maximum height. */
  maxRows?: number;
  /** A hint string rendered before the input but after the label. Intended to describe the purpose or content of the input. */
  inputHint?: string;
  /** @deprecated [Legacy] Help content to be displayed under an input. This property is deprecated and will be removed in future versions. */
  fieldHelp?: React.ReactNode;
  /** @deprecated [Legacy] Aria label for rendered help component. This property is deprecated and will be removed in future versions. */
  helpAriaLabel?: string;
  /**
   * @deprecated [Legacy] Indicate additional information.
   * Pass string to display icon, tooltip and blue border.
   * Pass true boolean to only display blue border.
   * This property is deprecated and will be removed in future versions.
   */
  info?: boolean | string;
  /**
   * <a href="https://brand.sage.com/d/NdbrveWvNheA/foundations#/icons/icons" target="_blank">List of supported icons</a>
   *
   * Icon to display inside of the Textarea
   */
  inputIcon?: IconType;
  /** @deprecated [Legacy] Width of an input in percentage. Works only when labelInline is true. This property is deprecated and will be removed in future versions. */
  inputWidth?: number;
  /**
   * Prop for specifying the max width of the input.
   * Leaving the `maxWidth` prop with no value will default the width to '100%'
   */
  maxWidth?: string;
  /** The content of the label for the input */
  label?: string;
  /** @deprecated Label alignment. This property is deprecated and will be removed in future versions. */
  labelAlign?: "left" | "right";
  /**
   * @deprecated [Legacy] Text applied to label help tooltip. When opted into new design validations
   * it will render as a hint above the input, unless an `inputHint`
   * prop is also passed. This property is deprecated and will be removed in future versions.
   */
  labelHelp?: React.ReactNode;
  /** When true, label is placed in line an input */
  labelInline?: boolean;
  /** @deprecated [Legacy] Spacing between label and a field for inline label, given number will be multiplied by base spacing unit (8). This property is deprecated and will be removed in future versions. */
  labelSpacing?: 1 | 2;
  /** @deprecated [Legacy] Width of a label in percentage. Works only when labelInline is true. This property is deprecated and will be removed in future versions. */
  labelWidth?: number;
  /** Name of the input */
  name?: string;
  /** Callback fired when the user types in the Textarea */
  onChange: (ev: React.ChangeEvent<HTMLTextAreaElement>) => void;
  /** Placeholder text for the component */
  placeholder?: string;
  /** Adds readOnly property */
  readOnly?: boolean;
  /**
   * @deprecated [Legacy] Flag to configure component as optional. If the value of this component is not required, use the `required` prop and set it to false instead. This property is deprecated and will be removed in future versions.
   */
  isOptional?: boolean;
  /** The number of visible text lines for the control. When set, this determines the height of the textarea, and the minHeight property is ignored. */
  rows?: number;
  /** @deprecated [Legacy] Overrides the default tooltip position. This property is deprecated and will be removed in future versions. */
  tooltipPosition?: "top" | "bottom" | "left" | "right";
  /** @deprecated [Legacy] When true, validation icon will be placed on label instead of being placed on the input. This property is deprecated and will be removed in future versions. */
  validationOnLabel?: boolean;
  /** The value of the Textbox */
  value: string;
  /**
   * Indicate that warning has occurred.
   * Pass string to display icon, tooltip and orange border.
   * Pass true boolean to only display orange border.
   */
  warning?: boolean | string;
  /** @deprecated Specify a custom border radius for the component. Any valid border-radius design token, or an array of border-radius design tokens. This property is deprecated and will be removed in future versions.*/
  borderRadius?: BorderRadiusType | BorderRadiusType[];
  /** @deprecated Hides the borders for the component. Please note that validation and focus styling will still be applied. This property is deprecated and will be removed in future versions. */
  hideBorders?: boolean;
  /** Specify the minimum height. This property is only applied if rows is not set. */
  minHeight?: number;
  /** Render the ValidationMessage above the Textarea when validationRedesignOptIn flag is set */
  validationMessagePositionTop?: boolean;
  /** @deprecated Override the variant component. This property is deprecated and will be removed in future versions. */
  as?: React.ElementType;
  /** Specify the resize behavior of the textarea */
  resize?: "none" | "both" | "horizontal" | "vertical";
  /** Size of the textarea. */
  size?: "small" | "medium" | "large";
}

let deprecateOptionalWarnTriggered = false;
let warnBorderRadiusArrayTooLarge = false;

// Read the InputBehaviour ref from inside its provider while keeping the
// native textarea ref stable across ordinary parent and context rerenders.
const TextareaInput = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentPropsWithoutRef<typeof StyledTextareaInput>
>((props, ref) => {
  const { inputRef } = useContext(InputContext);
  const assignInput = useCallback(
    (element: HTMLTextAreaElement | null) => {
      inputRef?.({ current: element });
    },
    [inputRef],
  );
  const combinedRef = useCombinedRefs(ref, assignInput);
  return <StyledTextareaInput {...props} ref={combinedRef} />;
});

export const Textarea = React.forwardRef(
  (
    {
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedByProp,
      autoFocus,
      inputHint,
      fieldHelp,
      label,
      children,
      characterLimit,
      onChange,
      onFocus,
      onBlur,
      disabled = false,
      labelInline,
      labelAlign,
      labelHelp,
      labelSpacing,
      inputIcon,
      id: idProp,
      error,
      warning,
      info,
      name,
      readOnly = false,
      placeholder,
      expandable = false,
      rows,
      validationOnLabel = false,
      adaptiveLabelBreakpoint: _adaptiveLabelBreakpoint,
      inputWidth,
      maxWidth,
      labelWidth = 30,
      tooltipPosition,
      value,
      "data-element": dataElement,
      "data-role": dataRole,
      helpAriaLabel,
      borderRadius,
      hideBorders = false,
      required,
      isOptional,
      minHeight,
      validationMessagePositionTop = true,
      resize = "none",
      size = "medium",
      maxRows,
      as: _as,
      align,
      inputBorderRadius: _inputBorderRadius,
      validationIconId: _validationIconId,
      ...rest
    }: TextareaProps,
    ref: React.ForwardedRef<HTMLTextAreaElement>,
  ) => {
    if (!deprecateOptionalWarnTriggered && isOptional) {
      deprecateOptionalWarnTriggered = true;
      Logger.deprecate(
        "`isOptional` is deprecated in TextArea and support will soon be removed. If the value of this component is not required, use the `required` prop and set it to false instead.",
      );
    }

    // should also consume size from context when this size added to textarea
    const { hasError: fieldsetError, required: fieldsetRequired } =
      useContext(FieldsetContext);
    const inlineLabel = labelInline;

    const [textareaMinHeight, setTextareaMinHeight] = useState(
      getDefaultMinHeightBySize(size),
    );

    const { current: id } = useRef(idProp || guid());

    const internalRef = useRef<HTMLTextAreaElement | null>(null);

    const callbackRef = useCombinedRefs(internalRef, ref);

    const [characterCountAriaLive, setCharacterCountAriaLive] = useState<
      "off" | "polite"
    >("off");

    useEffect(() => {
      const textarea = internalRef.current;

      /* istanbul ignore if */
      if (!textarea) return;

      const check = () => {
        textarea.classList.toggle(
          "has-scrollbar",
          textarea.scrollHeight > textarea.clientHeight,
        );
      };
      check();

      textarea.addEventListener("input", check);
      const ro = new ResizeObserver(check);

      ro.observe(textarea);

      return () => {
        textarea.removeEventListener("input", check);
        ro.disconnect();
      };
    }, []);

    // This block of code has been covered in a Playwright test.
    // istanbul ignore next
    const handleFocus = (
      ev: React.FocusEvent<HTMLTextAreaElement>,
      inputOnFocus?: () => void,
      groupOnFocus?: () => void,
    ) => {
      if (characterLimit) setCharacterCountAriaLive("polite");
      onFocus?.(ev);
      inputOnFocus?.();
      groupOnFocus?.();
    };

    // This block of code has been covered in a Playwright test.
    // istanbul ignore next
    const handleBlur = (
      ev: React.FocusEvent<HTMLTextAreaElement>,
      inputOnBlur?: () => void,
      groupOnBlur?: () => void,
    ) => {
      if (characterLimit) setCharacterCountAriaLive("off");
      onBlur?.(ev);
      inputOnBlur?.();
      groupOnBlur?.();
    };

    if (
      Array.isArray(borderRadius) &&
      borderRadius.length > 4 &&
      !warnBorderRadiusArrayTooLarge
    ) {
      Logger.warn(
        "The `borderRadius` prop in `Textarea` component only supports up to 4 values.",
      );
      warnBorderRadiusArrayTooLarge = true;
    }

    const expandTextarea = useCallback(() => {
      let maxRowsHeight: number | undefined;
      if (maxRows) {
        maxRowsHeight =
          maxRows * textareaRowHeightBySize[size] +
          2 * textareaTopPaddingBySize[size];
      }

      const textarea = internalRef.current;
      if (
        textarea?.scrollHeight &&
        textarea?.scrollHeight > textareaMinHeight &&
        textarea?.scrollHeight <= (maxRowsHeight ?? textarea.scrollHeight)
      ) {
        // need to reset scroll position of the nearest parent which scrolls
        let scrollElement: HTMLElement | null = textarea;
        while (scrollElement && !scrollElement?.scrollTop) {
          scrollElement = scrollElement?.parentElement || null;
        }

        const scrollPosition = scrollElement?.scrollTop;

        // Reset height to allow shrinking when lines are removed
        textarea.style.height = "auto";
        // Set the height so all content is shown
        textarea.style.height = `${Math.max(
          textarea.scrollHeight,
          textareaMinHeight,
        )}px`;

        if (scrollElement && scrollPosition) {
          scrollElement.scrollTop = scrollPosition;
        }
      }
    }, [textareaMinHeight, maxRows, size]);

    const { labelId, validationId, ariaDescribedBy } = useInputAccessibility({
      id,
      validationRedesignOptIn: true,
      error,
      warning,
      info,
      label,
      fieldHelp,
    });

    const [characterCount, visuallyHiddenHintId] = useCharacterCount(
      value,
      characterLimit,
      characterCountAriaLive,
      size,
      disabled,
    );

    useEffect(() => {
      if (rows) {
        setTextareaMinHeight(internalRef?.current?.scrollHeight || 0);
      } else {
        if (!minHeight) {
          setTextareaMinHeight(getDefaultMinHeightBySize(size));
          return;
        }

        setTextareaMinHeight(
          minHeight > getDefaultMinHeightBySize(size)
            ? minHeight
            : getDefaultMinHeightBySize(size),
        );
      }
    }, [minHeight, rows, size]);

    useEffect(() => {
      if (expandable) {
        expandTextarea();
      }
    });

    useEffect(() => {
      if (expandable) {
        window.addEventListener("resize", expandTextarea);
        setTextareaMinHeight(internalRef?.current?.clientHeight || 0);
        // need to also run expandTextarea when the Sage UI font completes loading, to prevent strange scroll
        // behaviour when it only loads after the component is rendered
        document.fonts?.addEventListener("loadingdone", expandTextarea);
      }

      return () => {
        if (expandable) {
          window.removeEventListener("resize", expandTextarea);
          document.fonts?.removeEventListener("loadingdone", expandTextarea);
        }
      };
    }, [expandTextarea, expandable]);

    const hasIconInside = !!(inputIcon || (validationId && !validationOnLabel));

    const hintId = useRef(guid());
    const inputHintId = inputHint ? hintId.current : undefined;

    const describedByArray = validationMessagePositionTop
      ? [ariaDescribedBy, inputHintId]
      : [inputHintId, ariaDescribedBy];
    const combinedAriaDescribedBy = [
      ...describedByArray,
      visuallyHiddenHintId,
      ariaDescribedByProp,
    ]
      .filter(Boolean)
      .join(" ");

    const input = (
      <InputPresentation // TODO: `InputPresentation` is a legacy component and should be replaced as part of FE-7735
        disabled={disabled}
        readOnly={readOnly}
        inputWidth={
          typeof inputWidth === "number" ? inputWidth : 100 - labelWidth
        }
        maxWidth={maxWidth}
        error={error || fieldsetError}
        warning={warning}
        info={info}
        borderRadius={borderRadius}
        hideBorders={hideBorders}
      >
        <InputGroupContext.Consumer>
          {({ onFocus: groupOnFocus, onBlur: groupOnBlur }) => (
            <InputContext.Consumer>
              {({ onFocus: inputOnFocus, onBlur: inputOnBlur }) => (
                <TextareaInput
                  aria-invalid={!!error || fieldsetError}
                  aria-labelledby={ariaLabelledBy}
                  aria-describedby={combinedAriaDescribedBy}
                  autoFocus={autoFocus}
                  name={name}
                  value={value}
                  ref={callbackRef}
                  onChange={onChange}
                  onFocus={(ev: React.FocusEvent<HTMLTextAreaElement>) =>
                    handleFocus(ev, inputOnFocus, groupOnFocus)
                  }
                  onBlur={(ev: React.FocusEvent<HTMLTextAreaElement>) =>
                    handleBlur(ev, inputOnBlur, groupOnBlur)
                  }
                  disabled={disabled}
                  readOnly={readOnly}
                  placeholder={disabled ? "" : placeholder}
                  rows={rows}
                  id={id}
                  data-element="input"
                  data-role="input"
                  required={required || fieldsetRequired}
                  {...rest}
                />
              )}
            </InputContext.Consumer>
          )}
        </InputGroupContext.Consumer>
        {children}
        <InputIconToggle
          disabled={disabled}
          readOnly={readOnly}
          inputIcon={inputIcon}
          error={error}
          warning={warning}
          info={info}
        />
      </InputPresentation>
    );

    const marginProps = filterStyledSystemMarginProps(rest);

    return (
      <TooltipProvider
        tooltipPosition={tooltipPosition}
        helpAriaLabel={helpAriaLabel}
      >
        <InputBehaviour>
          <StyledTextarea
            labelInline={inlineLabel}
            hasIcon={hasIconInside}
            minHeight={textareaMinHeight}
            {...marginProps}
            {...tagComponent("textarea", {
              "data-element": dataElement,
              "data-role": dataRole,
            })}
            $resize={resize}
            $maxWidth={maxWidth}
            $size={size}
            $readOnly={readOnly}
            $hasHint={!!inputHint}
            $isRequired={required}
            $disabled={disabled}
            $hasWarning={!!warning}
            $hasError={!!error}
            borderRadius={borderRadius}
            $labelSpacing={labelSpacing}
            $labelWidth={labelWidth}
            $hideBorders={hideBorders}
            $labelAlign={labelAlign}
            $labelInline={inlineLabel}
            $align={align}
          >
            <StyledTextareaFieldLine $labelInline={inlineLabel}>
              {label && (
                <StyledTextareaLabelContainer
                  data-role="textarea-label-container"
                  $labelInline={inlineLabel}
                  $labelAlign={labelAlign}
                  $labelSpacing={labelSpacing}
                  $size={size}
                >
                  <Label
                    id={labelId}
                    htmlFor={id}
                    size={size}
                    isRequired={required}
                    disabled={disabled}
                    readOnly={readOnly}
                  >
                    {label}
                  </Label>
                </StyledTextareaLabelContainer>
              )}
              {(inputHint || labelHelp) && (
                <HintText
                  size={size}
                  id={inputHintId}
                  data-element="input-hint"
                >
                  {inputHint || labelHelp}
                </HintText>
              )}

              <StyledTextareaValidationContainer
                labelInline={inlineLabel}
                $inputWidth={inputWidth}
                $labelWidth={labelWidth}
              >
                {validationMessagePositionTop && (
                  <>
                    <ValidationMessage
                      error={error}
                      validationId={validationId}
                      warning={warning}
                      validationMessagePositionTop={
                        validationMessagePositionTop
                      }
                    />
                    {(error || warning) && (
                      <ErrorBorder $warning={!!(!error && warning)} />
                    )}
                  </>
                )}
                {input}
                {!validationMessagePositionTop && (
                  <>
                    <ValidationMessage
                      error={error}
                      validationId={validationId}
                      warning={warning}
                      validationMessagePositionTop={
                        validationMessagePositionTop
                      }
                    />
                    {(error || warning) && (
                      <ErrorBorder $warning={!!(!error && warning)} />
                    )}
                  </>
                )}
                {characterCount}
              </StyledTextareaValidationContainer>
            </StyledTextareaFieldLine>
          </StyledTextarea>
        </InputBehaviour>
      </TooltipProvider>
    );
  },
);

Textarea.displayName = "Textarea";

export { Textarea as OriginalTextarea };
export default Textarea;
