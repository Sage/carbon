import React, {
  useRef,
  useEffect,
  useContext,
  useCallback,
  useState,
} from "react";
import { MarginProps } from "styled-system";

import Icon, { IconType } from "../icon";
import tagComponent, { TagProps } from "../../__internal__/utils/helpers/tags";
import useCharacterCount from "../../hooks/useCharacterCount";
import guid from "../../__internal__/utils/helpers/guid";
import StyledTextarea, {
  StyledTextareaInput,
  LabelWrapper,
  InputWrapper,
  TextareaInputContainer,
  TextareaIconWrapper,
} from "./textarea.style";
import useInputAccessibility from "../../hooks/__internal__/useInputAccessibility";
import ErrorBorder from "../../__internal__/error-border/error-border.style";
import ValidationMessage from "../../__internal__/validation-message/__next__";
import Logger from "../../__internal__/utils/logger";
import { BorderRadiusType } from "../box/box.component";
import HintText from "../../__internal__/hint-text";
import {
  filterStyledSystemMarginProps,
  filterOutStyledSystemSpacingProps,
} from "../../style/utils";
import FieldsetContext from "../fieldset/__internal__/fieldset.context";
import Label from "../../__internal__/label";
import FieldsetValidationContext from "../../__internal__/fieldset-validation-context";
import useRegisterValidationToTabs from "../../hooks/__internal__/useRegisterValidationToTabs/useRegisterValidationToTabs";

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

const INPUT_WIDTH = 100;
const INLINE_INPUT_WIDTH = INPUT_WIDTH - 20;

export const getDefaultMinHeightBySize = (
  size: "small" | "medium" | "large",
) => {
  const rowHeight = textareaRowHeightBySize[size];
  const topPadding = textareaTopPaddingBySize[size];
  return 3 * rowHeight + 2 * topPadding;
};

export interface TextareaProps
  extends MarginProps,
    Omit<React.TextareaHTMLAttributes<HTMLTextAreaElement>, "size">,
    TagProps {
  /** Prop to specify the aria-labelledby property of the component */
  "aria-labelledby"?: string;
  /** id of the input */
  id?: string;
  /**
   * [Legacy] The default value alignment on the input.
   * @deprecated This prop is no longer supported.
   */
  align?: "left" | "right";
  /**
   * [Legacy] Specify a custom border radius for the input.
   * @deprecated This prop is no longer supported.
   */
  inputBorderRadius?: BorderRadiusType | BorderRadiusType[];
  /**
   * [Legacy] Id of the validation icon.
   * @deprecated This prop is no longer supported.
   */
  validationIconId?: string;
  /**
   * Breakpoint for adaptive label (inline labels change to top aligned).
   * @deprecated This prop is no longer supported. Implement responsive label behavior in the consuming application.
   */
  adaptiveLabelBreakpoint?: number;
  /** Automatically focus the input on component mount */
  autoFocus?: boolean;
  /** Character limit of the textarea */
  characterLimit?: number;
  /**
   * Type of the icon that will be rendered next to the input.
   * @deprecated This prop is no longer supported.
   */
  children?: React.ReactNode;
  /** If true, the component will be disabled */
  disabled?: boolean;
  /** Indicates that an error has occurred. */
  error?: boolean | string;
  /** Allows the textarea's height to change based on user input */
  expandable?: boolean;
  /** Specifies the maximum number of visible text lines. When set, the textarea expands with its content up to this height. The textarea is never smaller than 3 rows. */
  maxRows?: number;
  /** A hint string rendered before the input but after the label. Intended to describe the purpose or content of the input. */
  inputHint?: string;
  /**
   * [Legacy] Help content to be displayed under an input.
   * @deprecated This prop is no longer supported. Use `inputHint` instead.
   */
  fieldHelp?: React.ReactNode;
  /**
   * [Legacy] Aria label for rendered help component.
   * @deprecated This prop is no longer supported.
   */
  helpAriaLabel?: string;
  /**
   * [Legacy] Indicate additional information.
   * @deprecated This prop is no longer supported.
   */
  info?: boolean | string;
  /**
   * <a href="https://brand.sage.com/d/NdbrveWvNheA/foundations#/icons/icons" target="_blank">List of supported icons</a>
   * Icon to display inside of the Textarea
   */
  inputIcon?: IconType;
  /** The width of the input as a percentage */
  inputWidth?: number;
  /**
   * Prop for specifying the max width of the input.
   * Leaving the `maxWidth` prop with no value will default the width to '100%'
   */
  maxWidth?: string;
  /** The content of the label for the input */
  label?: string;
  /**
   * Label alignment.
   * @deprecated This prop is no longer supported.
   */
  labelAlign?: "left" | "right";
  /**
   * [Legacy] Text applied to label help tooltip.
   * @deprecated This prop is no longer supported. Use `inputHint` instead.
   */
  labelHelp?: React.ReactNode;
  /** When true, the label is placed inline with the textarea */
  labelInline?: boolean;
  /**
   * [Legacy] Spacing between label and a field for inline label, given number will be multiplied by base spacing unit (8).
   * @deprecated This prop is no longer supported.
   */
  labelSpacing?: 1 | 2;
  /**
   * [Legacy] Width of a label in percentage.
   * @deprecated This prop is no longer supported.
   */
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
   * [Legacy] Flag to configure component as optional.
   * @deprecated This prop is no longer supported.
   */
  isOptional?: boolean;
  /** The number of visible text lines for the control. When set, this determines the height of the textarea, and the minHeight property is ignored. */
  rows?: number;
  /**
   * [Legacy] Overrides the default tooltip position.
   * @deprecated This prop is no longer supported.
   */
  tooltipPosition?: "top" | "bottom" | "left" | "right";
  /**
   * [Legacy] When true, validation icon will be placed on label instead of being placed on the input.
   * @deprecated This prop is no longer supported.
   */
  validationOnLabel?: boolean;
  /** The value of the Textarea */
  value: string;
  /** Indicates that a warning has occurred. */
  warning?: boolean | string;
  /**
   * Specify a custom border radius for the component.
   * @deprecated This prop is no longer supported.
   */
  borderRadius?: BorderRadiusType | BorderRadiusType[];
  /**
   * Hides the borders for the component.
   * @deprecated This prop is no longer supported.
   */
  hideBorders?: boolean;
  /** Specify the minimum height. This property is only applied if rows is not set. */
  minHeight?: number;
  /** Set to false if the validation message should be rendered below the textarea. */
  validationMessagePositionTop?: boolean;
  /**
   * Override the variant component.
   * @deprecated This prop is no longer supported.
   */
  as?: React.ElementType;
  /** Specify the resize behavior of the textarea */
  resize?: "none" | "both" | "horizontal" | "vertical";
  /** Size of the textarea. */
  size?: "small" | "medium" | "large";
}

export const Textarea = React.forwardRef(
  (
    {
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedByProp,
      autoFocus,
      inputHint,
      fieldHelp: _fieldHelp,
      label,
      children,
      characterLimit,
      onChange,
      onFocus,
      onBlur,
      disabled = false,
      labelInline = false,
      labelAlign: _labelAlign,
      labelHelp,
      labelSpacing: _labelSpacing,
      inputIcon,
      id: idProp,
      error,
      warning,
      info: _info,
      name,
      readOnly = false,
      placeholder,
      expandable = false,
      rows,
      validationOnLabel: _validationOnLabel,
      adaptiveLabelBreakpoint: _adaptiveLabelBreakpoint,
      inputWidth,
      maxWidth,
      labelWidth: _labelWidth,
      tooltipPosition: _tooltipPosition,
      value,
      "data-element": dataElement,
      "data-role": dataRole,
      helpAriaLabel: _helpAriaLabel,
      borderRadius: _borderRadius,
      hideBorders: _hideBorders,
      required,
      isOptional: _isOptional,
      minHeight,
      validationMessagePositionTop = true,
      resize = "none",
      size = "medium",
      maxRows,
      as: _as,
      align: _align,
      inputBorderRadius: _inputBorderRadius,
      validationIconId: _validationIconId,
      ...rest
    }: TextareaProps,
    ref: React.ForwardedRef<HTMLTextAreaElement>,
  ) => {
    const {
      size: fieldsetSize,
      hasError: fieldsetError,
      required: fieldsetRequired,
    } = useContext(FieldsetContext);
    const { disableErrorBorder } = useContext(FieldsetValidationContext);
    const actualSize = fieldsetSize || size;
    const hasError = !!error || !!fieldsetError;
    const hasValidationFailure = !!(error || warning);

    const [textareaMinHeight, setTextareaMinHeight] = useState(
      getDefaultMinHeightBySize(actualSize),
    );

    const { current: id } = useRef(idProp || guid());

    const internalRef = useRef<HTMLTextAreaElement | null>(null);

    const callbackRef = useCallback(
      (inputElement: HTMLTextAreaElement | null) => {
        internalRef.current = inputElement;

        if (!ref) {
          return;
        }

        if ("current" in ref) {
          ref.current = inputElement;
        } else {
          ref(inputElement);
        }
      },
      [ref],
    );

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
    const handleFocus = (ev: React.FocusEvent<HTMLTextAreaElement>) => {
      if (characterLimit) setCharacterCountAriaLive("polite");
      onFocus?.(ev);
    };

    // This block of code has been covered in a Playwright test.
    // istanbul ignore next
    const handleBlur = (ev: React.FocusEvent<HTMLTextAreaElement>) => {
      if (characterLimit) setCharacterCountAriaLive("off");
      onBlur?.(ev);
    };

    const maxRowsHeight = maxRows
      ? maxRows * textareaRowHeightBySize[actualSize] +
        2 * textareaTopPaddingBySize[actualSize]
      : undefined;
    const shouldExpand = expandable || !!maxRows;

    const expandTextarea = useCallback(() => {
      const textarea = internalRef.current;
      if (textarea?.scrollHeight) {
        // need to reset scroll position of the nearest parent which scrolls
        let scrollElement: HTMLElement | null = textarea;
        // istanbul ignore next: scroll restoration relies on real layout, covered in Playwright
        while (scrollElement && !scrollElement?.scrollTop) {
          scrollElement = scrollElement?.parentElement || null;
        }

        const scrollPosition = scrollElement?.scrollTop;

        // Reset height to allow shrinking when lines are removed
        textarea.style.height = "auto";
        // Set the height so all content is shown, up to the maxRows height
        const contentHeight = Math.min(
          textarea.scrollHeight,
          maxRowsHeight ?? textarea.scrollHeight,
        );
        textarea.style.height = `${Math.max(contentHeight, textareaMinHeight)}px`;

        // istanbul ignore next: scroll restoration relies on real layout, covered in Playwright
        if (scrollElement && scrollPosition) {
          scrollElement.scrollTop = scrollPosition;
        }
      }
    }, [textareaMinHeight, maxRowsHeight]);

    const { labelId, validationId, ariaDescribedBy } = useInputAccessibility({
      id,
      validationRedesignOptIn: true,
      error,
      warning,
      label,
    });

    useRegisterValidationToTabs(!!error, !!warning, id);

    const [characterCount, visuallyHiddenHintId] = useCharacterCount(
      value,
      characterLimit,
      characterCountAriaLive,
      actualSize,
      disabled,
    );

    useEffect(() => {
      if (rows) {
        setTextareaMinHeight(internalRef?.current?.scrollHeight || 0);
      } else {
        if (!minHeight) {
          setTextareaMinHeight(getDefaultMinHeightBySize(actualSize));
          return;
        }

        setTextareaMinHeight(
          minHeight > getDefaultMinHeightBySize(actualSize)
            ? minHeight
            : getDefaultMinHeightBySize(actualSize),
        );
      }
    }, [minHeight, rows, actualSize]);

    useEffect(() => {
      if (shouldExpand) {
        expandTextarea();
      }
    });

    useEffect(() => {
      if (shouldExpand) {
        window.addEventListener("resize", expandTextarea);
        // Measure the base height without any height already applied for the initial content
        const textarea = internalRef.current as HTMLTextAreaElement;
        const { height } = textarea.style;
        textarea.style.height = "";
        setTextareaMinHeight(textarea.clientHeight);
        textarea.style.height = height;
        // need to also run expandTextarea when the Sage UI font completes loading, to prevent strange scroll
        // behaviour when it only loads after the component is rendered
        document.fonts?.addEventListener("loadingdone", expandTextarea);
      }

      return () => {
        if (shouldExpand) {
          window.removeEventListener("resize", expandTextarea);
          document.fonts?.removeEventListener("loadingdone", expandTextarea);
        }
      };
    }, [expandTextarea, shouldExpand]);

    const resolvedInputWidth =
      inputWidth ?? (labelInline ? INLINE_INPUT_WIDTH : INPUT_WIDTH);

    const hintId = useRef(guid());
    const hasHint = !!(inputHint || labelHelp);
    const inputHintId = hasHint ? hintId.current : undefined;

    const combinedAriaDescribedBy = [
      inputHintId,
      ariaDescribedBy,
      visuallyHiddenHintId,
      ariaDescribedByProp,
    ]
      .filter(Boolean)
      .join(" ");

    const validationMessage = hasValidationFailure && !disableErrorBorder && (
      <ValidationMessage
        id={validationId}
        size={actualSize}
        error={error}
        warning={warning}
      />
    );

    const errorBorder = hasValidationFailure && !disableErrorBorder && (
      <ErrorBorder data-role="error-border" $warning={!!(!error && warning)} />
    );

    return (
      <StyledTextarea
        $labelInline={labelInline}
        $size={actualSize}
        {...filterStyledSystemMarginProps(rest)}
        {...tagComponent("textarea", {
          "data-element": dataElement,
          "data-role": dataRole,
        })}
      >
        {(label || hasHint) && (
          <LabelWrapper
            data-role="label-wrapper"
            $labelInline={labelInline}
            $size={actualSize}
            $labelWrapperWidth={
              labelInline ? 100 - resolvedInputWidth : undefined
            }
          >
            {label && (
              <Label
                id={labelId}
                htmlFor={id}
                size={actualSize}
                isRequired={required}
                disabled={disabled}
                readOnly={readOnly}
              >
                {label}
              </Label>
            )}
            {hasHint && (
              <HintText id={inputHintId} size={actualSize} disabled={disabled}>
                {inputHint || labelHelp}
              </HintText>
            )}
          </LabelWrapper>
        )}
        <InputWrapper
          data-role="input-wrapper"
          $maxWidth={maxWidth}
          $inputWidth={resolvedInputWidth}
        >
          {validationMessagePositionTop && validationMessage}
          <TextareaInputContainer
            data-role="textarea-input-container"
            $disabled={disabled}
            $error={hasError}
            $readOnly={readOnly}
            $hasValidation={!!error || !!warning}
            $validationTop={validationMessagePositionTop}
            $resize={resize}
            $size={actualSize}
          >
            <StyledTextareaInput
              aria-invalid={hasError}
              aria-labelledby={ariaLabelledBy}
              aria-describedby={combinedAriaDescribedBy}
              autoFocus={autoFocus}
              name={name}
              value={value}
              ref={callbackRef}
              onChange={onChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              disabled={disabled}
              readOnly={readOnly}
              placeholder={disabled ? "" : placeholder}
              rows={rows}
              id={id}
              data-element="input"
              data-role="input"
              required={required || fieldsetRequired}
              {...filterOutStyledSystemSpacingProps(rest)}
              $disabled={disabled}
              $hasIcon={!!inputIcon}
              $minHeight={textareaMinHeight}
              $maxHeight={maxRowsHeight}
              $readOnly={readOnly}
              $resize={resize}
              $size={actualSize}
            />
            {inputIcon && (
              <TextareaIconWrapper
                aria-hidden="true"
                data-element="textarea-input-icon"
                $size={actualSize}
              >
                <Icon type={inputIcon} disabled={disabled || readOnly} />
              </TextareaIconWrapper>
            )}
          </TextareaInputContainer>
          {!validationMessagePositionTop && validationMessage}
          {errorBorder}
          {characterCount}
        </InputWrapper>
      </StyledTextarea>
    );
  },
);

Textarea.displayName = "Textarea";

export { Textarea as OriginalTextarea };
export default Textarea;
