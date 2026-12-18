import React, { useContext, useEffect } from "react";
import useIdPolyfill from "../../../hooks/__internal__/useIdPolyfill";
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
  inert?: React.HTMLAttributes<HTMLLIElement>["inert"];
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
      onClick,
      style,
      ...rest
    }: OptionProps,
    ref: React.ForwardedRef<HTMLLIElement>,
  ) => {
    const selectListContext = useContext(SelectListContext);
    const generatedInternalIdRef = useIdPolyfill();
    const internalIdRef = id || generatedInternalIdRef;
    const {
      onOptionRender,
      onOptionRemove,
      optionOrder,
      getNestedOptionOrder,
      isActionOption,
    } = selectListContext;
    const nestedOrder = getNestedOptionOrder?.();
    useEffect(() => {
      if (value !== undefined) {
        onOptionRender?.({
          id: internalIdRef,
          text,
          value,
          disabled,
          order: optionOrder,
          nestedOrder,
          action: isActionOption && onClick !== undefined,
        });
      } else {
        onOptionRemove?.(internalIdRef);
      }
    }, [
      onOptionRender,
      onOptionRemove,
      internalIdRef,
      text,
      value,
      disabled,
      optionOrder,
      nestedOrder,
      isActionOption,
      onClick,
    ]);
    useEffect(
      () => () => onOptionRemove?.(internalIdRef),
      [onOptionRemove, internalIdRef],
    );
    if (selectListContext.renderOption) {
      return selectListContext.renderOption({
        text,
        children,
        disabled,
        onSelect,
        value,
        id: internalIdRef,
        order: optionOrder,
        index,
        hidden,
        onClick,
        style,
        ...rest,
      });
    }

    let isSelected = selectListContext.currentOptionsListIndex === index;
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
        onSelect?.({ text, value, id: internalIdRef });
      } else {
        onSelect?.({});
        onClick(value);
      }
    }

    return (
      <StyledOption
        id={internalIdRef}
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
        ref={ref}
        data-component="option"
      >
        {children || text}
      </StyledOption>
    );
  },
);

Option.displayName = "Option";

export default Option;
