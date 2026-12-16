import type { LoaderProps } from "../loader.component";

const getAnimationTime = (
  animationTime: LoaderProps["animationTime"],
  fallback: number,
) => animationTime || fallback;

export default getAnimationTime;
