import useStableId from "../../../../hooks/__internal__/useStableId";
import { useRef } from "react";

import type { LoaderProps } from "../loader.component";

export const getAnimationTime = (
  animationTime: LoaderProps["animationTime"],
  fallback: number,
) => animationTime || fallback;

export const useGeneratedId = () => {
  const generatedId = useRef<string>(undefined);

  const hydrationId1 = useStableId();
  if (!generatedId.current) {
    generatedId.current = hydrationId1;
  }

  return generatedId.current;
};
