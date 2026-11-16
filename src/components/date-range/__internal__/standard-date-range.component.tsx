import React, { useState, useContext, useRef } from "react";
import DateInput, { DateChangeEvent } from "../../date";
import { filterStyledSystemMarginProps } from "../../../style/utils";
import tagComponent from "../../../__internal__/utils/helpers/tags/tags";
import StyledDateRange from "../date-range.style";
import Events from "../../../__internal__/utils/helpers/events";
import DateRangeContext, {
  DateRangeContextProps,
  InputName,
  SetInputRefMapValue,
} from "./date-range.context";
import NewValidationContext from "../../carbon-provider/__internal__/new-validation.context";
import FieldsetContext from "../../fieldset/__internal__/fieldset.context";
import useDateParsing from "./hooks/useDateParsing";
import toRangeChangeEvent from "./to-range-change-event";
import useEditedRange from "./hooks/useEditedRange";
import type { DateInputValue, DateRangeProps } from "../date-range.component";

export const StandardDateRange = ({
  variant: _variant,
  endDateProps = {},
  id,
  labelsInline,
  name,
  onBlur,
  onChange,
  size: sizeProp,
  startDateProps = {},
  startInfo: _startInfo,
  endInfo: _endInfo,
  tooltipPosition: _tooltipPosition,
  validationOnLabel: _validationOnLabel,
  value,
  startRef,
  endRef,
  required,
  dateFormatOverride,
  datePickerStartAriaLabel: _datePickerStartAriaLabel,
  datePickerStartAriaLabelledBy: _datePickerStartAriaLabelledBy,
  datePickerEndAriaLabel: _datePickerEndAriaLabel,
  datePickerEndAriaLabelledBy: _datePickerEndAriaLabelledBy,
  validationMessagePositionTop = true,
  ...rest
}: DateRangeProps) => {
  const { validationRedesignOptIn } = useContext(NewValidationContext);
  const { size: fieldsetSize } = useContext(FieldsetContext);
  const rangeSize = fieldsetSize || sizeProp;
  // Setting `size` in `startDateProps` and `endDateProps` is deprecated in DateRange.
  // Remove the fallbacks when it is removed.
  const size = rangeSize || startDateProps.size || "medium";
  const labelsInlineWithNewValidation = validationRedesignOptIn
    ? false
    : labelsInline;

  const startParser = useDateParsing({
    dateFormatOverride: startDateProps.dateFormatOverride || dateFormatOverride,
  });
  const endParser = useDateParsing({
    dateFormatOverride: endDateProps.dateFormatOverride || dateFormatOverride,
  });
  const lastChangedDate = useRef("");

  const startPropValue = startDateProps.value || value[0] || "";
  const endPropValue = endDateProps.value || value[1] || "";
  const { editedStart, editedEnd, setEditedValue } = useEditedRange(
    startPropValue,
    endPropValue,
  );

  const startDateValue =
    editedStart ||
    startParser.toDateInputValue(
      startParser.toDisplayValue(startPropValue),
      startDateProps,
    );
  const endDateValue =
    editedEnd ||
    endParser.toDateInputValue(
      endParser.toDisplayValue(endPropValue),
      endDateProps,
    );

  const [inputRefMap, setInputRefMap] = useState<
    DateRangeContextProps["inputRefMap"]
  >({
    start: {
      isBlurBlocked: { current: false },
      setOpen: null,
    },
    end: {
      isBlurBlocked: { current: false },
      setOpen: null,
    },
  });

  const buildEventForChangedDate = (
    changedDate: string,
    newValue: DateInputValue,
  ) => {
    const startValue = changedDate === "start" ? newValue : startDateValue;
    const endValue = changedDate === "end" ? newValue : endDateValue;

    lastChangedDate.current = changedDate;

    return toRangeChangeEvent(startValue, endValue, { id, name });
  };

  const handleOnChange = (changedDate: InputName, ev: DateChangeEvent) => {
    setEditedValue(changedDate, ev.target.value);
    const event = buildEventForChangedDate(changedDate, ev.target.value);
    onChange(event);
  };

  const updateInputMap = (newState: SetInputRefMapValue) => {
    setInputRefMap((prev) => {
      return {
        ...prev,
        ...newState,
      };
    });
  };

  const isBlurBlocked = () =>
    inputRefMap?.start?.isBlurBlocked.current ||
    inputRefMap?.end?.isBlurBlocked.current;

  const handleOnBlur = (ev: DateChangeEvent) => {
    if (isBlurBlocked()) {
      return;
    }

    if (onBlur) {
      const event = buildEventForChangedDate(
        lastChangedDate.current,
        ev.target.value,
      );
      onBlur(event);
    }
  };

  const closePicker = (activeInput: InputName) => {
    const refMap = inputRefMap?.[activeInput];

    /* istanbul ignore else */
    if (refMap) {
      refMap.setOpen?.(false);
      refMap.isBlurBlocked.current = false;
    }
  };

  const handleOnKeyDown = (
    ev: React.KeyboardEvent<HTMLInputElement>,
    activeInput: InputName,
  ) => {
    if (Events.isTabKey(ev) && Events.isShiftKey(ev) && inputRefMap?.start) {
      inputRefMap.start.isBlurBlocked.current = !(activeInput === "start");
    } else if (Events.isTabKey(ev) && inputRefMap?.end) {
      inputRefMap.end.isBlurBlocked.current = !(activeInput === "end");
    }
  };

  const handleFocus = (inputName: InputName) => {
    closePicker(inputName);
    lastChangedDate.current = inputName === "start" ? "end" : "start";
  };

  const dateProps = (propsKey: InputName) => {
    const {
      onChange: consumerOnChange,
      onBlur: consumerOnBlur,
      onKeyDown: consumerOnKeyDown,
      onFocus: consumerOnFocus,
      size: dateInputSize,
      ...props
    } = propsKey === "start" ? startDateProps : endDateProps;
    const otherInput = propsKey === "start" ? "end" : "start";

    const dateInputValue = propsKey === "start" ? startDateValue : endDateValue;
    const propValue = propsKey === "start" ? startPropValue : endPropValue;
    const editedValue = propsKey === "start" ? editedStart : editedEnd;
    // When no edit is in progress, pass the ISO prop to DateInput for formatting.
    // During an edit, preserve the formatted text the user entered or selected.
    const isUneditedISOValue =
      !editedValue && dateInputValue.rawValue === propValue;
    const inputValue = isUneditedISOValue
      ? propValue
      : dateInputValue.formattedValue;

    return {
      label: rest[`${propsKey}Label`],
      labelInline: labelsInlineWithNewValidation,
      value: inputValue,
      error: rest[`${propsKey}Error`],
      warning: rest[`${propsKey}Warning`],
      name: name ? `${name}-${propsKey}` : undefined,
      dateFormatOverride,
      ...props,
      onBlur: (ev: DateChangeEvent) => {
        handleOnBlur(ev);
        consumerOnBlur?.(ev);
      },
      onChange: (ev: DateChangeEvent) => {
        handleOnChange(propsKey, ev);
        consumerOnChange?.(ev);
      },
      onKeyDown: (ev: React.KeyboardEvent<HTMLInputElement>) => {
        handleOnKeyDown(ev, propsKey);
        consumerOnKeyDown?.(ev);
      },
      onFocus: (ev: React.FocusEvent<HTMLInputElement>) => {
        handleFocus(otherInput);
        consumerOnFocus?.(ev);
      },
      size: rangeSize || dateInputSize,
      required,
    };
  };

  return (
    <StyledDateRange
      {...tagComponent("date-range", rest)}
      labelsInline={labelsInlineWithNewValidation}
      $size={size}
      {...filterStyledSystemMarginProps(rest)}
      validationMessagePositionTop={validationMessagePositionTop}
    >
      <DateRangeContext.Provider
        value={{
          inputRefMap,
          setInputRefMap: updateInputMap,
          validationMessagePositionTop,
        }}
      >
        <DateInput
          my={0} // prevents any form spacing being applied
          {...dateProps("start")}
          data-element="start-date"
          inputName="start"
          ref={startRef}
        />
        <DateInput
          my={0} // prevents any form spacing being applied
          {...dateProps("end")}
          data-element="end-date"
          inputName="end"
          ref={endRef}
        />
      </DateRangeContext.Provider>
    </StyledDateRange>
  );
};

export default StandardDateRange;
