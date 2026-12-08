import React from "react";
import { TagProps } from "../../../__internal__/utils/helpers/tags";

export interface FlatTableBodyProps extends TagProps {
  /** Array of FlatTableRow. */
  children: React.ReactNode;
}

export const FlatTableBody = React.forwardRef<
  HTMLTableSectionElement,
  FlatTableBodyProps
>(({ children, ...rest }: FlatTableBodyProps, ref) => {
  return (
    <tbody data-component="flat-table-body" {...rest} ref={ref}>
      {children}
    </tbody>
  );
});

FlatTableBody.displayName = "FlatTableBody";

export default FlatTableBody;
