import React from "react";

import useIdPolyfill from "../../../hooks/__internal__/useIdPolyfill";
import tagComponent from "../../../__internal__/utils/helpers/tags/tags";
import {
  StyledSimpleColor,
  StyledColorSampleBox,
  StyledTickIcon,
  StyledSimpleColorInput,
} from "./simple-color.style";

/**
 * @deprecated `SimpleColor` has been deprecated along with `SimpleColorPicker`. Use `ColorPicker` instead. See the Carbon deprecation migration documentation for details.
 */
export interface SimpleColorProps {
  /** the value of the label to pass to screen reader software */
  "aria-label"?: string;
  /** the value of the color that is represented by this SimpleColor */
  value: string;
  /** the input name */
  name?: string;
  /** the input id */
  id?: string;
  /** if true, input will be disabled */
  disabled?: boolean;
  /** called when the user selects or deselects this color option */
  onChange?: (ev: React.ChangeEvent<HTMLInputElement>) => void;
  /** Prop for `onBlur` events */
  onBlur?: (ev: React.FocusEvent<HTMLInputElement>) => void;
  /** Prop for `onMouseDown` events */
  onMouseDown?: (ev: React.MouseEvent<HTMLInputElement>) => void;
  /** determines if this color option is selected or unselected */
  checked?: boolean;
  /** determines if this color option is selected or unselected when component is used as uncontrolled */
  defaultChecked?: boolean;
  /**
   * @private
   * @ignore
   * @internal
   * Sets className for component. INTERNAL USE ONLY. */
  className?: string;
}

/**
 * @deprecated `SimpleColor` has been deprecated along with `SimpleColorPicker`. Use `ColorPicker` instead. See the Carbon deprecation migration documentation for details.
 */
export const SimpleColor = React.forwardRef<HTMLInputElement, SimpleColorProps>(
  (props: SimpleColorProps, ref) => {
    const {
      onChange,
      onBlur,
      onMouseDown,
      value,
      name,
      checked = false,
      id,
      className,
      "aria-label": ariaLabel,
      ...rest
    } = props;

    const generatedInputId = useIdPolyfill();
    const inputId = id || generatedInputId;

    return (
      <StyledSimpleColor
        className={className}
        {...tagComponent("simple-color", props)}
      >
        <StyledSimpleColorInput
          onChange={onChange}
          onBlur={onBlur}
          onMouseDown={onMouseDown}
          checked={checked}
          name={name}
          aria-label={ariaLabel}
          type="radio"
          role="radio"
          value={value}
          ref={ref}
          id={inputId}
          {...rest}
        />
        <StyledColorSampleBox color={value}>
          {checked && <StyledTickIcon color={value} type="tick" />}
        </StyledColorSampleBox>
      </StyledSimpleColor>
    );
  },
);

SimpleColor.displayName = "SimpleColor";
export default SimpleColor;
