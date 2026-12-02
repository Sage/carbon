import getInertProps from "../../../__internal__/utils/helpers/get-inert-props";
import React, { useContext, useRef } from "react";
import guid from "../../../__internal__/utils/helpers/guid";
import { TagProps } from "../../../__internal__/utils/helpers/tags";
import StyledOption from "./option.style";
import SelectListContext from "../__internal__/select-list/select-list.context";
import type { PillProps } from "../../pill";

type OptionData = {
  id?: string;
  text?: string;
  value?: string | Record<string, unknown>;
};

export interface OptionProps
  extends Omit<
      React.InputHTMLAttributes<HTMLLIElement>,
      "value" | "onSelect" | "onClick" | "inert"
    >,
    TagProps {
  /**
   * Unique identifier for the component.
   * Will use a randomly generated GUID if none is provided.
   */
  id?: string;
  /** The option's visible text, displayed within `<Textbox>` of `<Select>`, and used for filtering */
  text?: string;
  /** Alternative rendered content, displayed within `<SelectList>` of `<Select>` (eg: an icon, an image, etc) */
  children?: React.ReactNode;
  /** The option's invisible internal value, if this is not passed the option will not be treated as interactive or selectable */
  value?: string | Record<string, unknown>;
  /**
   * MultiSelect only - legacy Pill color override retained for backwards compatibility.
   * @deprecated Use `variant` prop instead.
   */
  borderColor?: string;
  /** MultiSelect only - set Pill color variant */
  variant?: PillProps["variant"];
  /** MultiSelect only - fill Pill background with color */
  fill?: boolean;
  /** If true, the component will be disabled */
  disabled?: boolean;
  /** Content rendered before the option's label within the new `SelectList`, e.g. an icon or portrait. */
  leading?: React.ReactNode;
  /** Prefix text shown before the option's label within the new `SelectList`. */
  prefix?: string;
  /** Subtext shown below the option's label within the new `SelectList`. */
  subtext?: React.ReactNode;
  /** When true, renders a divider after the option within the new `SelectList`. */
  divider?: boolean;
  /**
   * @deprecated `inert` has been deprecated.
   */
  // Preserve the deprecated prop's published any type for legacy consumers.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  inert?: any;
  /**
   * @private
   * @ignore
   * OnClick callback */
  onClick?: (value: string | Record<string, unknown>) => void;
  /**
   * @private
   * @ignore
   * OnSelect callback */
  onSelect?: (target: OptionData) => void;
  /**
   * @private
   * @ignore
   */
  index?: number;
}

const Option = React.forwardRef(
  (
    {
      text,
      children,
      disabled,
      onSelect,
      value,
      id,
      index,
      hidden,
      inert,
      onClick,
      style,
      ...rest
    }: OptionProps,
    ref: React.ForwardedRef<HTMLLIElement>,
  ) => {
    const selectListContext = useContext(SelectListContext);
    let isSelected = selectListContext.currentOptionsListIndex === index;
    const internalIdRef = useRef(id || guid());
    const {
      variant: _variant,
      borderColor: _borderColor,
      fill: _fill,
      leading: _leading,
      prefix: _prefix,
      subtext: _subtext,
      divider: _divider,
      ...restForLi
    } = rest;

    if (selectListContext.multiselectValues && value) {
      isSelected = selectListContext.multiselectValues.includes(value);
    }

    function handleClick() {
      if (disabled || !value) {
        return;
      }
      if (!onClick) {
        onSelect?.({ text, value, id: internalIdRef.current });
      } else {
        onSelect?.({});
        onClick(value);
      }
    }

    return (
      <StyledOption
        id={internalIdRef.current}
        ref={ref}
        aria-selected={isSelected}
        aria-disabled={disabled}
        isDisabled={disabled}
        onClick={handleClick}
        isHighlighted={selectListContext.currentOptionsListIndex === index}
        role="option"
        hidden={hidden}
        style={style}
        isInteractive={!!value}
        {...restForLi}
        {...getInertProps(inert)}
        data-component="option"
      >
        {children || text}
      </StyledOption>
    );
  },
);

Option.displayName = "Option";

export default Option;
