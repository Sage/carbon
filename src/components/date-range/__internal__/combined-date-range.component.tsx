import React, { useContext, useRef, useState } from "react";

import DatePicker from "../../date/__internal__/date-picker";
import useDatePickerState from "../../date/__internal__/hooks/useDatePickerState";
import {
  checkISOFormatAndLength,
  parseISODate,
} from "../../date/__internal__/utils/utils";
import Icon from "../../icon";
import Label from "../../../__internal__/label";
import HintText from "../../../__internal__/hint-text";
import ValidationMessage from "../../../__internal__/validation-message/__next__";
import ErrorBorder from "../../../__internal__/error-border/error-border.style";
import FieldsetValidationContext from "../../../__internal__/fieldset-validation-context";
import {
  LabelWrapper,
  InputWrapper,
} from "../../textbox/__internal__/__next__/text-input.style";
import FieldsetContext from "../../fieldset/__internal__/fieldset.context";
import useLocale from "../../../hooks/__internal__/useLocale";
import useUniqueId from "../../../hooks/__internal__/useUniqueId";
import useClickAwayListener from "../../../hooks/__internal__/useClickAwayListener";
import useInputAccessibility from "../../../hooks/__internal__/useInputAccessibility/useInputAccessibility";
import useRegisterValidationToTabs from "../../../hooks/__internal__/useRegisterValidationToTabs/useRegisterValidationToTabs";
import combineRefs from "../../../__internal__/utils/helpers/combine-refs";
import guid from "../../../__internal__/utils/helpers/guid";
import tagComponent from "../../../__internal__/utils/helpers/tags/tags";
import { filterStyledSystemMarginProps } from "../../../style/utils";
import {
  StyledCombinedField,
  StyledTextInput,
  StyledCombinedTrigger,
  StyledCombinedTriggerIcon,
  StyledCombinedTriggerText,
} from "../date-range.style";
import useDateParsing from "./hooks/useDateParsing";
import useDraftRange from "./hooks/useDraftRange";
import toRangeChangeEvent from "./to-range-change-event";
import type {
  CombinedDateRangeProps,
  DateInputValue,
  DateRangeChangeEvent,
} from "../date-range.component";

export const CombinedDateRange = ({
  variant: _variant,
  allowEmptyValue,
  value,
  onChange,
  onBlur,
  id,
  name,
  required,
  size,
  dateFormatOverride,
  label,
  error,
  warning,
  inputHint,
  disabled,
  minDate,
  maxDate,
  pickerProps,
  triggerRef,
  ...rest
}: CombinedDateRangeProps) => {
  const { rangeText } = useLocale().date;
  const { format, toDisplayValue, toDate, toDateInputValue } = useDateParsing({
    dateFormatOverride,
  });

  const {
    size: fieldsetSize,
    required: fieldsetRequired,
    hasError: fieldsetError,
  } = useContext(FieldsetContext);
  const { disableErrorBorder } = useContext(FieldsetValidationContext);
  const actualSize = fieldsetSize || size || "medium";
  const hasError = !!error || !!fieldsetError;

  const [triggerId] = useUniqueId(id);
  const [{ hintId, pickerId }] = useState(() => ({
    hintId: guid(),
    pickerId: `date-picker-${guid()}`,
  }));
  const valueId = `${triggerId}-value`;
  const { labelId, validationId } = useInputAccessibility({
    id: triggerId,
    validationRedesignOptIn: true,
    error,
    warning,
    label,
  });
  useRegisterValidationToTabs(!!error, !!warning, triggerId);

  const localTriggerRef = useRef<HTMLButtonElement>(null);
  const [triggerElement, setTriggerElement] =
    useState<HTMLButtonElement | null>(null);
  const combinedTriggerRef = combineRefs(
    triggerRef,
    localTriggerRef,
    setTriggerElement,
  );
  const { open, setOpen, openPicker, closePicker } = useDatePickerState({});

  if (disabled && open) setOpen(false);

  const committedValue = (input: string): DateInputValue => {
    const formatted = toDisplayValue(input);
    const parsed = toDateInputValue(formatted, { allowEmptyValue });
    return checkISOFormatAndLength(input)
      ? { ...parsed, rawValue: input }
      : parsed;
  };
  const committed: [DateInputValue, DateInputValue] = [
    committedValue(value[0] ?? ""),
    committedValue(value[1] ?? ""),
  ];

  const draftRange = useDraftRange({
    isPickerOpen: open,
    committed,
    format,
    toDate,
    allowEmptyValue,
  });
  const [selectedStartFormatted, selectedEndFormatted] =
    draftRange.selectedRangeFormatted;
  // With only a start or end date, the locale's template leaves a stray space,
  // for example "15/07/2025 to ". Collapse and trim it.
  const selectedRangeText =
    selectedStartFormatted || selectedEndFormatted
      ? (
          rangeText?.(selectedStartFormatted, selectedEndFormatted) ??
          `${selectedStartFormatted} ${selectedEndFormatted}`
        )
          .replace(/\s+/g, " ")
          .trim()
      : "";

  const toChangeEvent = (start: DateInputValue, end: DateInputValue) =>
    toRangeChangeEvent(start, end, { id, name });

  // Closes without Apply. The event holds the committed value, for reporting onBlur.
  const cancelAndClose = () => {
    closePicker();
    return toChangeEvent(committed[0], committed[1]);
  };

  // Leaving the field: an outside click or a focus change cancels the draft, closes the calendar
  // and reports onBlur. Both can report the same exit, so onBlur is sent once until focus returns
  // to the field or the calendar is opened again.
  const blurReported = useRef(false);
  const reportBlur = (event: DateRangeChangeEvent) => {
    if (blurReported.current) return;

    blurReported.current = true;
    onBlur?.(event);
  };

  const handleFocus = () => {
    blurReported.current = false;
  };

  const handleClickAway = () => {
    if (!open) return;

    reportBlur(cancelAndClose());
  };

  const handleClickInside = useClickAwayListener(handleClickAway, "mousedown");

  const handleBlur = (ev: React.FocusEvent<HTMLDivElement>) => {
    const focusMovedTo = ev.relatedTarget as Node | null;

    // Still inside this component, for example from the button to a date in the calendar.
    if (ev.currentTarget.contains(focusMovedTo)) return;

    // While open, focus can move to nothing, or to a container of the field such as a Dialog, when a
    // part of the calendar that cannot take focus is pressed, or `blur()` is called. That is not a real
    // exit, so the field stays open. A press outside the field is reported by handleClickAway.
    const focusedNothing = !focusMovedTo;
    const focusedContainer = focusMovedTo?.contains(ev.currentTarget);
    if (open && (focusedNothing || focusedContainer)) return;

    reportBlur(cancelAndClose());
  };

  const handleTriggerClick = () => {
    if (open) {
      // Some browsers (Safari) don't focus a clicked button, so focus would be lost with the calendar.
      localTriggerRef.current?.focus();
      cancelAndClose();
      return;
    }

    // Reset here too, because some browsers (Safari) don't focus a clicked button, so handleFocus may not run.
    blurReported.current = false;
    draftRange.startDraft();
    openPicker();
  };

  const handleApply = () => {
    localTriggerRef.current?.focus();
    closePicker();

    if (draftRange.hasChanges) {
      onChange(toChangeEvent(...draftRange.draft));
    }
  };

  const ariaDescribedBy =
    [inputHint ? hintId : undefined, validationId].filter(Boolean).join(" ") ||
    undefined;
  const hasValidationFailure = !!(error || warning) && !disableErrorBorder;

  return (
    <StyledTextInput
      {...tagComponent("date-range", rest)}
      $size={actualSize}
      {...filterStyledSystemMarginProps(rest)}
      onFocus={handleFocus}
      onBlur={handleBlur}
    >
      <LabelWrapper
        data-role="label-wrapper"
        $size={actualSize}
        onMouseDown={handleClickInside}
      >
        <Label
          id={labelId}
          htmlFor={triggerId}
          size={actualSize}
          isRequired={required}
          disabled={disabled}
        >
          {label}
        </Label>
        {inputHint && (
          <HintText id={hintId} size={actualSize} disabled={disabled}>
            {inputHint}
          </HintText>
        )}
      </LabelWrapper>
      <InputWrapper data-role="input-wrapper" $size={actualSize}>
        {hasValidationFailure && (
          <ValidationMessage
            id={validationId}
            size={actualSize}
            error={error}
            warning={warning}
          />
        )}
        <StyledCombinedField
          data-role="input-container"
          $size={actualSize}
          $error={hasError}
          $isDisabled={disabled}
        >
          <StyledCombinedTrigger
            ref={combinedTriggerRef}
            id={triggerId}
            type="button"
            role="combobox"
            data-element="trigger"
            aria-labelledby={
              selectedRangeText ? `${labelId} ${valueId}` : labelId
            }
            aria-describedby={ariaDescribedBy}
            aria-required={required || fieldsetRequired || undefined}
            aria-invalid={hasError}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={open ? pickerId : undefined}
            disabled={disabled}
            onClick={handleTriggerClick}
            onMouseDown={handleClickInside}
          >
            <StyledCombinedTriggerText id={valueId} $size={actualSize}>
              {selectedRangeText}
            </StyledCombinedTriggerText>
            <StyledCombinedTriggerIcon $size={actualSize}>
              <Icon type="calendar_today" aria-hidden />
            </StyledCombinedTriggerIcon>
          </StyledCombinedTrigger>
        </StyledCombinedField>
        {hasValidationFailure && (
          <ErrorBorder
            data-role="error-border"
            $warning={!!(!error && warning)}
          />
        )}
        <DatePicker
          mode="range"
          inputContainer={triggerElement}
          datePickerTriggerRef={localTriggerRef}
          dayPickerProps={pickerProps}
          selectedRange={draftRange.selectedRange}
          monthSyncDate={
            committed[0].rawValue
              ? parseISODate(committed[0].rawValue)
              : committed[1].rawValue
                ? parseISODate(committed[1].rawValue)
                : undefined
          }
          minDate={minDate}
          maxDate={maxDate}
          onDayClick={draftRange.selectDay}
          onPickerMouseDown={handleClickInside}
          open={open}
          onRequestPickerClose={cancelAndClose}
          pickerId={pickerId}
          size={actualSize}
          onClear={draftRange.clear}
          onApply={handleApply}
          statusMessage={draftRange.statusMessage}
          ariaLabelledBy={labelId}
        />
      </InputWrapper>
      {name && (
        <>
          <input
            type="hidden"
            name={`${name}-start`}
            value={committed[0].rawValue || ""}
            disabled={disabled}
            data-role="hidden-input"
          />
          <input
            type="hidden"
            name={`${name}-end`}
            value={committed[1].rawValue || ""}
            disabled={disabled}
            data-role="hidden-input"
          />
        </>
      )}
    </StyledTextInput>
  );
};

export default CombinedDateRange;
