import React from "react";
import type { OptionProps } from "../../option";

type SelectListContextProps = {
  currentOptionsListIndex?: number;
  multiselectValues?: (string | Record<string, unknown>)[];
  renderOption?: (
    props: OptionProps & { id: string; order?: number },
  ) => React.ReactNode;
  onOptionRender?: (option: {
    id: string;
    text?: string;
    value?: OptionProps["value"];
    disabled?: boolean;
    order?: number;
    nestedOrder?: number;
  }) => void;
  onOptionRemove?: (id: string) => void;
  optionOrder?: number;
  getNestedOptionOrder?: () => number;
};

const SelectListContext = React.createContext<SelectListContextProps>({});
export default SelectListContext;
