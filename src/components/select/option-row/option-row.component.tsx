import React, { useContext } from "react";
import { type CSSProperties } from "styled-components";
import { type TagProps } from "../../../__internal__/utils/helpers/tags";
import useIdPolyfill from "../../../hooks/__internal__/useIdPolyfill";
import StyledOptionRow from "./option-row.style";
import SelectListContext from "../__internal__/select-list/select-list.context";

export interface OptionRowProps extends TagProps {
  /** The option's visible text, displayed within <Textbox> of <Select> */
  text: string;
  /** Row content, should consist of multiple td elements */
  children: React.ReactNode;
  /** The option's invisible internal value */
  value: string | Record<string, unknown>;
  /**
   * Unique identifier for the component.
   * Will use a randomly generated GUID if none is provided.
   */
  id?: string;
  /** If true, the component will be disabled */
  disabled?: boolean;
  /**
   * @private
   * @ignore
   * Callback to return value when the element is selected (prop added by the SelectList component) */
  onSelect?: (data: {
    id: string;
    text: string;
    value: string | Record<string, unknown>;
  }) => void;
  /**
   * @private
   * @ignore
   * Position of the element in the list */
  index?: number;
  /**
   * @private
   * @ignore
   * True when option should be hidden from the view (prop added by the SelectList component) */
  hidden?: boolean;
  /**
   * @private
   * @ignore
   * object containing CSS styles to be passed to the underlying DOM element */
  style?: CSSProperties;
}

/**
 * @deprecated There is no direct replacement for table layouts in the current Select API. `OptionRow` does not render as a table option or receive Select selection behavior there; its row markup may render without a table structure. Use `Option` compositions for associated data where appropriate.
 */
const OptionRow = React.forwardRef(
  (
    {
      id,
      text,
      children,
      disabled,
      onSelect,
      value,
      index,
      hidden,
      style,
      ...rest
    }: OptionRowProps,
    ref: React.ForwardedRef<HTMLTableRowElement>,
  ) => {
    const generatedInternalIdRef = useIdPolyfill();
    const internalIdRef = id || generatedInternalIdRef;

    const handleClick = () => {
      if (disabled) {
        return;
      }

      onSelect?.({ text, value, id: internalIdRef });
    };

    const selectListContext = useContext(SelectListContext);
    let isSelected = selectListContext.currentOptionsListIndex === index;

    if (selectListContext.multiselectValues) {
      isSelected = selectListContext.multiselectValues.includes(value);
    }

    return (
      <StyledOptionRow
        id={internalIdRef}
        aria-selected={isSelected}
        aria-disabled={disabled}
        isDisabled={disabled}
        onClick={handleClick}
        isHighlighted={selectListContext.currentOptionsListIndex === index}
        role="option"
        hidden={hidden}
        style={style}
        {...rest}
        ref={ref}
        data-component="option-row"
      >
        {children}
      </StyledOptionRow>
    );
  },
);

OptionRow.displayName = "OptionRow";

export default OptionRow;
