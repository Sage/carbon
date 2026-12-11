import React from "react";
import type { OptionProps } from "../../option";

type SelectListContextProps = {
  currentOptionsListIndex?: number;
  multiselectValues?: (string | Record<string, unknown>)[];
  renderOption?: (props: OptionProps & { id: string }) => React.ReactNode;
  onOptionRender?: (option: {
    id: string;
    text?: string;
    value?: OptionProps["value"];
    disabled?: boolean;
  }) => void;
};

const SelectListContext = React.createContext<SelectListContextProps>({});
export default SelectListContext;
