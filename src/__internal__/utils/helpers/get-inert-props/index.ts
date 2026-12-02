import { version, type HTMLAttributes } from "react";

// React 18 forwards inert as an unknown attribute. React 19 treats it as boolean.
const supportsBooleanInert = Number.parseInt(version, 10) >= 19;

type InertProps = Pick<
  HTMLAttributes<HTMLElement>,
  Extract<"inert", keyof HTMLAttributes<HTMLElement>>
>;

export default function getInertProps(inert?: boolean): InertProps {
  const value = inert ? (supportsBooleanInert ? true : "") : undefined;
  // Keep the version-specific representation internal instead of augmenting React.
  return { inert: value } as InertProps;
}
