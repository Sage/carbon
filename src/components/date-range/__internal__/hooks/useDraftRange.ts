import { useState } from "react";
import { differenceInCalendarDays, format as formatDate } from "date-fns";
import type { DateRange as DayPickerRange } from "react-day-picker";

import useLocale from "../../../../hooks/__internal__/useLocale";
import { formattedValue } from "../../../date/__internal__/utils/utils";

type RangeText = [string, string];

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
}: {
  isPickerOpen: boolean;
  /** The value the field currently holds. */
  committed: RangeText;
  format: string;
  toDate: (text?: string) => Date | undefined;
}) => {
  const { ariaLabels, dateFnsLocale } = useLocale().date;
  const [committedStart, committedEnd] = committed;

  const [draft, setDraft] = useState<RangeText>(["", ""]);
  const [draftSource, setDraftSource] = useState<RangeText>(["", ""]);
  const [statusMessage, setStatusMessage] = useState("");

  if (
    isPickerOpen &&
    (draftSource[0] !== committedStart || draftSource[1] !== committedEnd)
  ) {
    setDraftSource(committed);
    setDraft(committed);
  }

  // The selection in effect: the draft while the picker is open, otherwise the committed value.
  const selectedRangeFormatted = isPickerOpen ? draft : committed;
  const startDate = toDate(selectedRangeFormatted[0]);
  const endDate = toDate(selectedRangeFormatted[1]);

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

    setDraft([
      formattedValue(format, newStart),
      newEnd ? formattedValue(format, newEnd) : "",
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
    setDraft(["", ""]);
  };

  return {
    selectedRangeFormatted,
    selectedRange,
    statusMessage,
    hasChanges: draft[0] !== committedStart || draft[1] !== committedEnd,
    draft,
    startDraft,
    selectDay,
    clear,
  };
};

export default useDraftRange;
