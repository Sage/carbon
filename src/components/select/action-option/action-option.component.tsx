import React, { useContext } from "react";

import type { OptionProps } from "../option";
import StyledActionOption from "./action-option.style";
import SelectListContext from "../__internal__/select-list/select-list.context";

export type ActionOptionProps = OptionProps;

/**
 * An Option with action-specific visual treatment. In SimpleSelect, its
 * `onClick` callback runs without changing the selected value.
 */
const ActionOption = React.forwardRef<HTMLLIElement, ActionOptionProps>(
  (props, ref) => {
    const context = useContext(SelectListContext);

    return (
      <SelectListContext.Provider value={{ ...context, isActionOption: true }}>
        <StyledActionOption {...props} ref={ref} />
      </SelectListContext.Provider>
    );
  },
);

ActionOption.displayName = "ActionOption";

export default ActionOption;
