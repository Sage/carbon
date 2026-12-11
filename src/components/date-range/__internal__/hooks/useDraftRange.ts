import { useState } from "react";
import { differenceInCalendarDays, format as formatDate } from "date-fns";
import type { DateRange as DayPickerRange } from "react-day-picker";

import useLocale from "../../../../hooks/__internal__/useLocale";
import {
  formattedValue,
  parseISODate,
} from "../../../date/__internal__/utils/utils";
import type { DateInputValue } from "../../date-range.component";
import ISO_DATE_FORMAT from "../date-range.constants";

type RangeValue = [DateInputValue, DateInputValue];

const emptyDateInputValue = (allowEmptyValue?: boolean): DateInputValue => ({
  formattedValue: "",
  rawValue: allowEmptyValue ? "" : null,
});

const areRangesEqual = (first: RangeValue, second: RangeValue) =>
  first[0].formattedValue === second[0].formattedValue &&
  first[0].rawValue === second[0].rawValue &&
  first[1].formattedValue === second[1].formattedValue &&
  first[1].rawValue === second[1].rawValue;

const isSameDay = (first: Date, second: Date) =>
  differenceInCalendarDays(first, second) === 0;

/**
 * The selection in progress while the combined calendar is open. It is a draft: the owner reports
 * it only on Apply, and discards it otherwise.
 */
const useDraftRange = ({
  isPickerOpen,
  committed,
  format,
  toDate,
  allowEmptyValue,
}: {
  isPickerOpen: boolean;
  /** The value the field currently holds. */
  committed: RangeValue;
  format: string;
  toDate: (text?: string) => Date | undefined;
  allowEmptyValue?: boolean;
}) => {
  const { ariaLabels, dateFnsLocale } = useLocale().date;
  const [draft, setDraft] = useState<RangeValue>([
    emptyDateInputValue(allowEmptyValue),
    emptyDateInputValue(allowEmptyValue),
  ]);
  const [draftSource, setDraftSource] = useState<RangeValue>([
    emptyDateInputValue(allowEmptyValue),
    emptyDateInputValue(allowEmptyValue),
  ]);
  const [statusMessage, setStatusMessage] = useState("");

  if (isPickerOpen && !areRangesEqual(draftSource, committed)) {
    setDraftSource(committed);
    setDraft(committed);
  }

  // The selection in effect: the draft while the picker is open, otherwise the committed value.
  const selectedRangeValues = isPickerOpen ? draft : committed;
  const selectedRangeFormatted = selectedRangeValues.map(
    (item) => item.formattedValue,
  );
  const toSelectedDate = (item: DateInputValue) =>
    item.rawValue ? parseISODate(item.rawValue) : toDate(item.formattedValue);
  const startDate = toSelectedDate(selectedRangeValues[0]);
  const endDate = toSelectedDate(selectedRangeValues[1]);

  const selectedRange: DayPickerRange | undefined =
    startDate && endDate
      ? {
          from: startDate < endDate ? startDate : endDate,
          to: startDate < endDate ? endDate : startDate,
        }
      : { from: startDate || endDate, to: undefined };

  const toLongDate = (date: Date) =>
    formatDate(date, "PPPP", { locale: dateFnsLocale() });

  const startDraft = () => {
    setDraftSource(committed);
    setDraft(committed);
    setStatusMessage("");
  };

  /** Applies a day click: the first click sets the start, the second completes the range. */
  const selectDay = (date: Date) => {
    let newStart = date;
    let newEnd: Date | undefined;

    // With only a start date, the click completes the range, in either order. Otherwise it starts a new one.
    if (startDate && !endDate) {
      if (date < startDate && !isSameDay(date, startDate)) {
        newEnd = startDate;
      } else {
        newStart = startDate;
        newEnd = date;
      }
    }

    const dateToInputValue = (day: Date): DateInputValue => ({
      formattedValue: formattedValue(format, day),
      rawValue: formattedValue(ISO_DATE_FORMAT, day),
    });
    setDraft([
      dateToInputValue(newStart),
      newEnd ? dateToInputValue(newEnd) : emptyDateInputValue(allowEmptyValue),
    ]);
    setStatusMessage(
      newEnd
        ? ariaLabels.rangeSelected?.(
            toLongDate(newStart),
            toLongDate(newEnd),
            differenceInCalendarDays(newEnd, newStart) + 1,
          ) || ""
        : ariaLabels.startDateSelected?.(toLongDate(newStart)) || "",
    );
  };

  const clear = () => {
    setStatusMessage("");
    setDraft([
      emptyDateInputValue(allowEmptyValue),
      emptyDateInputValue(allowEmptyValue),
    ]);
  };

  return {
    selectedRangeFormatted,
    selectedRange,
    statusMessage,
    hasChanges: !areRangesEqual(draft, committed),
    draft,
    startDraft,
    selectDay,
    clear,
  };
};

export default useDraftRange;
