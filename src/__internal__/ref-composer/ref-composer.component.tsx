import React from "react";
import { CombinedRef } from "../utils/helpers/combine-refs";
import useCombinedRefs from "../../hooks/__internal__/useCombinedRefs";

interface RefComposerProps<T> {
  refs: CombinedRef<T>[];
  children: (ref: React.RefCallback<T>) => React.ReactElement;
}

// A component boundary lets render-prop controls compose refs using a hook.
// As with useCombinedRefs, callers must pass a fixed number of refs in order.
export default function RefComposer<T>({
  refs,
  children,
}: RefComposerProps<T>) {
  const combinedRef = useCombinedRefs(...refs);
  return children(combinedRef);
}
