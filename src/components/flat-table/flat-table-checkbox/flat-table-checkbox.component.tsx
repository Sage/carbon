import useStableId from "../../../hooks/__internal__/useStableId";
import React, { useCallback, useContext, useRef } from "react";
import StyledFlatTableCheckbox from "./flat-table-checkbox.style";
import { Checkbox } from "../../checkbox";
import Events from "../../../__internal__/utils/helpers/events/events";
import tagComponent, {
  TagProps,
} from "../../../__internal__/utils/helpers/tags";
import FlatTableRowContext from "../flat-table-row/__internal__/flat-table-row.context";

export interface FlatTableCheckboxProps extends TagProps {
  /** Prop to polymorphically render either a 'th' or 'td' element */
  as?: "td" | "th";
  /** Prop to set checked prop on Checkbox */
  checked: boolean;
  /** Callback to be called onChange in Checkbox */
  onChange: (ev: React.ChangeEvent<HTMLInputElement>) => void;
  /** Whether to render the checkbox or not, defaults to true */
  selectable?: boolean;
  /** Callback function to be called when click event received */
  onClick?: (ev: React.MouseEvent<HTMLElement>) => void;
  /** The id of the element that labels the input */
  ariaLabelledBy?: string;
  /** Sets an id string on the element */
  id?: string;
  /** Prop to set disabled state on Checkbox */
  disabled?: boolean;
}

export const FlatTableCheckbox = ({
  as = "td",
  checked,
  onChange,
  selectable = true,
  onClick,
  ariaLabelledBy,
  id,
  disabled = false,
  ...rest
}: FlatTableCheckboxProps) => {
  const ref = useRef<HTMLTableCellElement>(null);
  const hydrationId1 = useStableId();
  const internalId = useRef(id || hydrationId1);
  const { leftPositions, rightPositions } = useContext(FlatTableRowContext);

  const leftPosition = leftPositions[internalId.current];
  const rightPosition = rightPositions[internalId.current];
  const makeCellSticky =
    leftPosition !== undefined || rightPosition !== undefined;

  const dataElement = `flat-table-checkbox-${as === "td" ? "cell" : "header"}`;

  const handleClick = useCallback(
    (event: React.MouseEvent<HTMLInputElement>) => {
      event.stopPropagation();
      onClick?.(event);
    },
    [onClick],
  );

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      if (!Events.isDownKey(event) && !Events.isUpKey(event)) {
        event.stopPropagation();
      }
    },
    [],
  );

  return (
    <StyledFlatTableCheckbox
      ref={ref}
      makeCellSticky={makeCellSticky}
      className={makeCellSticky ? "isSticky" : undefined}
      leftPosition={leftPosition}
      rightPosition={rightPosition}
      as={as}
      {...tagComponent("flat-table-checkbox", {
        "data-element": dataElement,
        ...rest,
      })}
      id={internalId.current}
    >
      {selectable && (
        <Checkbox
          checked={checked}
          onChange={onChange}
          name="flat-table-checkbox"
          aria-labelledby={ariaLabelledBy}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          size="small"
        />
      )}
    </StyledFlatTableCheckbox>
  );
};

FlatTableCheckbox.displayName = "FlatTableCheckbox";

export default FlatTableCheckbox;
