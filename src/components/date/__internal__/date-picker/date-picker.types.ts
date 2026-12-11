import type React from "react";
import type { RefObject } from "react";
import type { DateRange, DayPickerProps } from "react-day-picker";

export type PickerProps = Omit<DayPickerProps, "mode" | "modifiers"> & {
  modifiers?: DayPickerProps["modifiers"];
};

export type DatePickerSize = "small" | "medium" | "large";

export interface DatePickerProps {
  /** @deprecated Portal placement is retained for legacy API compatibility. */
  disablePortal?: boolean;
  /** Minimum possible date in YYYY-MM-DD format. */
  minDate?: string;
  /** Maximum possible date in YYYY-MM-DD format. */
  maxDate?: string;
  /** Legacy DayPicker configuration. DateInput remains single-select. */
  dayPickerProps?: PickerProps;
  /** Element that the DatePicker will be displayed under. */
  inputContainer: HTMLElement | null;
  /** Focusable control that opened the picker, when one is available. */
  datePickerTriggerRef?: Readonly<RefObject<HTMLButtonElement | null>>;
  /** Currently selected date. */
  selectedDate?: Date;
  /** Callback to handle mousedown on the picker container. */
  onPickerMouseDown?: () => void;
  /** Sets whether the picker should be displayed. */
  open?: boolean;
  /** Callback triggered when a day is clicked. */
  onDayClick?: (date: Date, ev: React.MouseEvent<HTMLDivElement>) => void;
  /** Requests that the state owner close the picker. */
  onRequestPickerClose: () => void;
  /** Id passed to the tab guard element. */
  pickerTabGuardId?: string;
  /** Id for the date picker container. */
  pickerId?: string;
  /** Size of the associated date input. */
  size?: DatePickerSize;
  /**
   * Number of years shown either side of the bounds/anchor year in the year
   * selector. Defaults to 10.
   */
  yearRangeOffset?: number;
  /**
   * Selection mode. In range mode a day click does not close the picker, the footer has Clear
   * and Apply instead of Close, and the owner handles selection through `onDayClick`.
   */
  mode?: "single" | "range";
  /** Range mode only. The range shown as selected. */
  selectedRange?: DateRange;
  /** Range mode only. The calendar moves to this date's month when it changes. */
  monthSyncDate?: Date;
  /** Range mode only. Callback triggered when Clear is pressed. */
  onClear?: () => void;
  /** Range mode only. Callback triggered when Apply is pressed. */
  onApply?: () => void;
  /** Range mode only. Text announced by the picker's polite status region. */
  statusMessage?: string;
  /**
   * Id of the element that names the calendar dialog, such as the field label.
   * Used by DateRange. Without it, the dialog's name comes from the locale.
   */
  ariaLabelledBy?: string;
}
