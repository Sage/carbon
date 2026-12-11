import { useState } from "react";

import type { InputName } from "../date-range.context";
import type { DateInputValue } from "../../date-range.component";

type Edit = { propValue: string; value: DateInputValue };

const matchesEdit = (edit: Edit | undefined, propValue: string) =>
  !!edit &&
  (edit.propValue === propValue || (edit.value.rawValue ?? "") === propValue);

const reconcileEdit = (edit: Edit | undefined, propValue: string) => {
  if (!matchesEdit(edit, propValue) || !edit) return undefined;
  return edit.propValue === propValue ? edit : { ...edit, propValue };
};

/**
 * Preserve each input's edited text while its value prop matches either the value
 * before the edit or the edit's raw value. Once the parent echoes the raw value,
 * it becomes the baseline, so a later reset to the old value discards the edit.
 * A null raw value is echoed as "".
 */
const useEditedRange = (startPropValue: string, endPropValue: string) => {
  const [edited, setEdited] = useState<{ start?: Edit; end?: Edit }>({});

  const start = reconcileEdit(edited.start, startPropValue);
  const end = reconcileEdit(edited.end, endPropValue);
  if (start !== edited.start || end !== edited.end) {
    setEdited({ start, end });
  }

  const editedStart = start?.value;
  const editedEnd = end?.value;

  const setEditedValue = (input: InputName, value: DateInputValue) =>
    setEdited((prev) => ({
      ...prev,
      [input]: {
        propValue: input === "start" ? startPropValue : endPropValue,
        value,
      },
    }));

  return { editedStart, editedEnd, setEditedValue };
};

export default useEditedRange;
