import { useMemo } from "react";

import useLocale from "../../../../hooks/__internal__/useLocale";
import getFormatData from "../../../date/__internal__/date-formats";
import {
  checkISOFormatAndLength,
  formattedValue as formatDisplayDate,
  isDateValid,
  parseDate,
  parseISODate,
} from "../../../date/__internal__/utils/utils";
import { getSelectedDate } from "../../../date/__internal__/utils/date-input-value.utils";
import type { DateInputValue } from "../../date-range.component";
import ISO_DATE_FORMAT from "../date-range.constants";

const useDateParsing = ({
  dateFormatOverride,
}: {
  dateFormatOverride?: string;
}) => {
  const localeDate = useLocale().date;
  const { format, formats } = useMemo(
    () =>
      getFormatData(
        localeDate.dateFnsLocale(),
        dateFormatOverride || localeDate.dateFormatOverride,
      ),
    [localeDate, dateFormatOverride],
  );

  const toDisplayValue = (value: string) =>
    checkISOFormatAndLength(value)
      ? formatDisplayDate(format, parseISODate(value))
      : value;

  const toDate = (displayValue?: string): Date | undefined => {
    if (!displayValue) return undefined;

    const parsedDate = parseDate(format, displayValue);

    // A short year such as "25" parses as year 0025, which is valid but wrong. Only a four-digit year
    // (1000 or later) is accepted here; getSelectedDate below handles short years and reads "25" as 2025.
    const hasFourDigitYear =
      parsedDate && isDateValid(parsedDate) && parsedDate.getFullYear() >= 1000;
    if (hasFourDigitYear) return parsedDate;

    // Only a complete date counts. While the user is still typing, "15/07" would otherwise get the
    // current year added by getSelectedDate. Splitting at non-digits counts the parts, so "15/07/25"
    // gives "15", "07" and "25".
    const dateParts = displayValue.split(/\D+/).filter(Boolean);
    if (dateParts.length < 3) return undefined;

    return getSelectedDate(displayValue, formats, true);
  };

  /**
   * Takes text in the current format. Pass a `value` through `toDisplayValue` first, once: text
   * must not be converted from ISO again, because a format such as "yyyy-dd-MM" looks like ISO
   * and would have its day and month swapped.
   */
  const toDateInputValue = (
    formattedValue: string,
    { allowEmptyValue }: { allowEmptyValue?: boolean },
  ): DateInputValue => {
    const canBeEmpty = allowEmptyValue && formattedValue === "";
    const date = toDate(formattedValue);
    const isoValue = date ? formatDisplayDate(ISO_DATE_FORMAT, date) : null;

    return {
      formattedValue,
      rawValue: canBeEmpty ? "" : isoValue,
    };
  };

  return {
    format,
    toDisplayValue,
    toDate,
    toDateInputValue,
  };
};

export default useDateParsing;
