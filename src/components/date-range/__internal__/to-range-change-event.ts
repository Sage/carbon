import type {
  DateInputValue,
  DateRangeChangeEvent,
} from "../date-range.component";

const toRangeChangeEvent = (
  start: DateInputValue,
  end: DateInputValue,
  { id, name }: { id?: string; name?: string },
): DateRangeChangeEvent => ({
  target: {
    ...(name && { name }),
    ...(id && { id }),
    value: [start, end],
  },
});

export default toRangeChangeEvent;
