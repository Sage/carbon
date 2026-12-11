import useCombinedRefs from "../../hooks/__internal__/useCombinedRefs";
import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import { formattedValue, isDateValid } from "./__internal__/utils/utils";
import useLocale from "../../hooks/__internal__/useLocale";
import Events from "../../__internal__/utils/helpers/events";
import {
  filterOutStyledSystemSpacingProps,
  filterStyledSystemMarginProps,
} from "../../style/utils";
import getFormatData from "./__internal__/date-formats";
import StyledDateInput, { dateInputWidthBySize } from "./date.style";
import { TextboxProps } from "../textbox";
import TextInput from "../textbox/__internal__/__next__";
import DatePicker, { PickerProps } from "./__internal__/date-picker";
import DateRangeContext, {
  InputName,
} from "../date-range/__internal__/date-range.context";
import useClickAwayListener from "../../hooks/__internal__/useClickAwayListener";
import useIdPolyfill from "../../hooks/__internal__/useIdPolyfill";
import tagComponent from "../../__internal__/utils/helpers/tags/tags";
import FieldsetContext from "../fieldset/__internal__/fieldset.context";
import DatePickerTrigger from "./__internal__/date-picker-trigger/date-picker-trigger.component";
import useDatePickerState from "./__internal__/hooks/useDatePickerState";
import useDateInputState from "./__internal__/hooks/useDateInputState";
import useUniqueId from "../../hooks/__internal__/useUniqueId";

export interface DateChangeEvent {
  target: {
    id?: string;
    name?: string;
    value: {
      formattedValue: string;
      rawValue: string | null;
    };
  };
}

export interface DateInputProps
  extends Omit<
    TextboxProps,
    | "value"
    | "formattedValue"
    | "rawValue"
    | "onChange"
    | "onBlur"
    | "onMouseDown"
    | "onChangeDeferred"
    | "deferTimeout"
    | "children"
    | "leftChildren"
    | "placeholder"
    | "iconOnClick"
    | "iconOnMouseDown"
    | "characterLimit"
    | "warnOverLimit"
    | "iconTabIndex"
    | "inputIcon"
    | "data-component"
  > {
  /** Boolean to allow the input to have an empty value */
  allowEmptyValue?: boolean;
  /** Boolean to toggle where DatePicker is rendered in relation to the Date Input */
  disablePortal?: boolean;
  /** Minimum possible date YYYY-MM-DD */
  minDate?: string;
  /** Maximum possible date YYYY-MM-DD */
  maxDate?: string;
  /** Specify a callback triggered on change */
  onChange: (ev: DateChangeEvent) => void;
  /** Specify a callback triggered on blur */
  onBlur?: (ev: DateChangeEvent) => void;
  /** The current date string */
  value: string;
  /**
   * Advanced DayPicker configuration. The calendar defaults to the locale from I18nProvider;
   * `locale` overrides calendar date labels, month names, weekday headings, and the default week start.
   * Input formatting and Carbon translations still use I18nProvider. `disabled` is combined with
   * `minDate` and `maxDate`. `onDayClick` replaces the built-in selection and picker-closing behavior.
   * */
  pickerProps?: PickerProps;
  /**
   * @private
   * @ignore
   * Name passed from DateRange to allow it to know which input is updating
   * */
  inputName?: InputName;
  /** Callback triggered when the picker is opened */
  onPickerOpen?: () => void;
  /** Callback triggered when the picker is closed */
  onPickerClose?: () => void;
  /** Date format string to be applied to the date inputs */
  dateFormatOverride?: string;
  /**
   * @deprecated The dialog label is now always derived from the locale (`date.ariaLabels.chooseDate`).
   * Remove this prop; it has no effect.
   */
  datePickerAriaLabel?: string;
  /**
   * @deprecated The dialog label is now always derived from the locale (`date.ariaLabels.chooseDate`).
   * Remove this prop; it has no effect.
   */
  datePickerAriaLabelledBy?: string;
  /** Date input presentation. Typical is the default; legacy retains its icon trigger. */
  variant?: "legacy" | "typical";
  /**
   * Number of years shown either side of the bounds (`minDate`/`maxDate`, or
   * `pickerProps.startMonth`/`endMonth`) or the anchor year in the year
   * selector dropdown. Defaults to 10.
   */
  yearRangeOffset?: number;
}

export const DateInput = React.forwardRef<HTMLInputElement, DateInputProps>(
  (
    {
      adaptiveLabelBreakpoint: _adaptiveLabelBreakpoint,
      allowEmptyValue,
      autoFocus,
      "aria-describedby": ariaDescribedBy,
      "aria-labelledby": ariaLabelledBy,
      className,
      "data-element": dataElement,
      "data-role": dataRole,
      disabled,
      disablePortal = true,
      helpAriaLabel: _helpAriaLabel,
      error,
      fieldHelp: _fieldHelp,
      id,
      inputHint,
      info: _info,
      label,
      labelAlign: _labelAlign,
      labelHelp: _labelHelp,
      labelInline,
      labelSpacing: _labelSpacing,
      minDate,
      maxDate,
      onBlur,
      onChange,
      onClick,
      onFocus,
      onKeyDown,
      pickerProps,
      prefix,
      readOnly,
      required,
      reverse: _reverse,
      size = "medium",
      tooltipPosition: _tooltipPosition,
      tooltipId: _tooltipId,
      value,
      inputWidth,
      labelWidth: _labelWidth,
      maxWidth,
      inputName,
      onPickerClose,
      onPickerOpen,
      dateFormatOverride: dateFormatOverrideProp,
      datePickerAriaLabel: _datePickerAriaLabel,
      datePickerAriaLabelledBy: _datePickerAriaLabelledBy,
      validationMessagePositionTop = true,
      validationIconId: _validationIconId,
      validationOnLabel: _validationOnLabel,
      variant = "typical",
      warning,
      name,
      yearRangeOffset,
      ...rest
    }: DateInputProps,
    ref,
  ) => {
    const wrapperRef = useRef<HTMLDivElement>(null);
    const [inputContainer, setInputContainer] = useState<HTMLElement | null>(
      null,
    );
    const internalInputRef = useRef<HTMLInputElement | null>(null);
    const datePickerTriggerRef = useRef<HTMLButtonElement>(null);
    const alreadyFocused = useRef(false);
    const isBlurBlocked = useRef(false);
    const locale = useLocale();
    const { dateFnsLocale, dateFormatOverride } = locale.date;
    const { format, formats } = useMemo(
      () =>
        getFormatData(
          dateFnsLocale(),
          dateFormatOverrideProp || dateFormatOverride,
        ),
      [dateFnsLocale, dateFormatOverride, dateFormatOverrideProp],
    );
    const {
      inputRefMap,
      setInputRefMap,
      validationMessagePositionTop: validationMessagePositionTopContext,
    } = useContext(DateRangeContext);
    const { open, setOpen, closePicker, togglePicker } = useDatePickerState({
      onPickerOpen,
      onPickerClose,
    });
    const {
      displayValue,
      selectedDate,
      createDateChangeEvent,
      valueNeedsFormatting,
      trackEditedValue,
    } = useDateInputState({
      allowEmptyValue,
      format,
      formats,
      value,
    });
    const pickerTabGuardId = useIdPolyfill();
    const generatedPickerId = useIdPolyfill();
    const pickerId = `date-picker-${generatedPickerId}`;
    const showValidationMessageOnTop =
      validationMessagePositionTopContext ?? validationMessagePositionTop;

    const { size: fieldsetSize } = useContext(FieldsetContext);
    const actualSize = fieldsetSize || size;
    const [inputId, uniqueName] = useUniqueId(id, name);

    const handleClickAway = () => {
      if (open) {
        alreadyFocused.current = true;
        internalInputRef.current?.focus();
        isBlurBlocked.current = false;
        internalInputRef.current?.blur();
        closePicker();
        alreadyFocused.current = false;
      }
    };

    const handleClickInside = useClickAwayListener(
      handleClickAway,
      "mousedown",
    );

    useEffect(() => {
      if (disabled || readOnly) closePicker();
    }, [disabled, readOnly, closePicker]);

    const handleChange = (ev: React.ChangeEvent<HTMLInputElement>) => {
      trackEditedValue(ev.target.value);
      onChange(createDateChangeEvent({ type: "change", target: ev.target }));
    };

    const handleDayClick = (
      day: Date,
      ev: React.MouseEvent<HTMLDivElement>,
    ) => {
      trackEditedValue(formattedValue(format, day));
      onChange(
        createDateChangeEvent({
          type: "click",
          target: {
            ...ev.target,
            value: formattedValue(format, day),
          },
        }),
      );
    };

    const handleBlur = (ev: React.FocusEvent<HTMLInputElement>) => {
      if (disabled || readOnly) {
        return;
      }

      const event = createDateChangeEvent({
        type: "blur",
        target: ev.target,
      });

      if (isDateValid(selectedDate) && valueNeedsFormatting) {
        onChange(event);
      }

      if (isBlurBlocked.current) {
        return;
      }

      if (onBlur) {
        onBlur(event);
      }
    };

    const handleFocus = (ev: React.FocusEvent<HTMLInputElement>) => {
      if (disabled || readOnly) {
        return;
      }

      isBlurBlocked.current = false;

      if (onFocus) {
        onFocus(ev);
      }
    };

    const handleKeyDown = (ev: React.KeyboardEvent<HTMLInputElement>) => {
      if (onKeyDown) {
        onKeyDown(ev);
      }

      if (open && Events.isTabKey(ev)) {
        if (Events.isShiftKey(ev)) {
          closePicker();
        } else if (!disablePortal) {
          ev.preventDefault();
          (
            document?.querySelector(`[id="${pickerTabGuardId}"]`) as HTMLElement
          )?.focus();
        }
        alreadyFocused.current = false;
      }
    };

    const handleClick = (ev: React.MouseEvent<HTMLElement>) => {
      if (onClick) {
        onClick(ev);
      }

      if (variant === "typical" && open && disablePortal) {
        closePicker();
      }
    };

    const handleMouseDown = () => {
      handleClickInside();

      if (setInputRefMap) {
        isBlurBlocked.current = true;
      }

      if (!open) {
        onPickerOpen?.();
      }
    };

    const handleTriggerClick = (ev: React.MouseEvent<HTMLElement>) => {
      if (disabled || readOnly) {
        return;
      }

      onClick?.(ev);
      isBlurBlocked.current = true;
      alreadyFocused.current = true;

      togglePicker();
    };

    const handleTriggerMouseDown = () => {
      handleClickInside();

      if (disabled || readOnly) {
        return;
      }

      isBlurBlocked.current = true;
      alreadyFocused.current = true;
    };

    const handlePickerMouseDown = () => {
      handleClickInside();
      isBlurBlocked.current = true;
    };

    const assignInternalInput = useCallback(
      (inputElement: HTMLInputElement | null) => {
        internalInputRef.current = inputElement;
        setInputContainer(
          inputElement?.closest<HTMLElement>('[data-role="input-container"]') ??
            null,
        );

        if (
          inputName &&
          inputRefMap?.[inputName as keyof typeof inputRefMap]?.setOpen !==
            setOpen
        ) {
          setInputRefMap?.({
            [inputName]: { isBlurBlocked, setOpen },
          });
        }
      },
      [inputName, inputRefMap, setInputRefMap, setOpen],
    );

    const assignInput = useCombinedRefs(assignInternalInput, ref);

    const marginProps = filterStyledSystemMarginProps(rest);

    return (
      <StyledDateInput
        ref={wrapperRef}
        role="presentation"
        size={actualSize}
        labelInline={labelInline}
        {...marginProps}
        applyDateRangeStyling={!!inputRefMap}
        maxWidth={maxWidth}
        inputWidth={inputWidth}
        {...tagComponent("date", {
          "data-element": dataElement,
          "data-role": dataRole,
        })}
        className={`date date-${variant}`}
      >
        <TextInput
          {...filterOutStyledSystemSpacingProps(rest)}
          aria-describedby={ariaDescribedBy}
          aria-labelledby={ariaLabelledBy}
          autoFocus={autoFocus}
          className={className}
          data-component="date-input"
          data-role="date-input-wrapper"
          disabled={disabled}
          error={error}
          id={inputId}
          inputHint={inputHint}
          inputIcon={
            <DatePickerTrigger
              disabled={disabled}
              open={open}
              pickerId={pickerId}
              readOnly={readOnly}
              size={actualSize}
              datePickerTriggerRef={datePickerTriggerRef}
              variant={variant}
              onClick={handleTriggerClick}
              onMouseDown={handleTriggerMouseDown}
            />
          }
          inputWidth={inputWidth}
          label={label ?? ""}
          labelInline={labelInline}
          maxWidth={maxWidth ?? dateInputWidthBySize[actualSize]}
          name={uniqueName}
          onBlur={handleBlur}
          onChange={handleChange}
          onClick={handleClick}
          onFocus={handleFocus}
          onKeyDown={handleKeyDown}
          onMouseDown={handleMouseDown}
          prefix={prefix}
          readOnly={readOnly}
          ref={assignInput}
          required={required}
          size={actualSize}
          validationMessagePositionTop={showValidationMessageOnTop}
          value={displayValue}
          warning={warning}
        />
        <DatePicker
          disablePortal={disablePortal}
          inputContainer={inputContainer}
          datePickerTriggerRef={datePickerTriggerRef}
          dayPickerProps={pickerProps}
          selectedDate={selectedDate}
          onDayClick={handleDayClick}
          minDate={minDate}
          maxDate={maxDate}
          onPickerMouseDown={handlePickerMouseDown}
          open={open}
          onRequestPickerClose={closePicker}
          pickerTabGuardId={pickerTabGuardId}
          pickerId={pickerId}
          size={actualSize}
          yearRangeOffset={yearRangeOffset}
          // In a standard date range, the calendar is named by its input's label, such as "Start date".
          ariaLabelledBy={inputName && label ? `${inputId}-label` : undefined}
        />
      </StyledDateInput>
    );
  },
);

export default DateInput;
