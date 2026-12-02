import { version, type HTMLAttributes } from "react";

// React 17/18 forward inert as an unknown attribute. React 19 treats it as boolean.
const supportsBooleanInert = Number.parseInt(version, 10) >= 19;

type InertProps = Pick<
  HTMLAttributes<HTMLElement>,
  Extract<"inert", keyof HTMLAttributes<HTMLElement>>
>;

export default function getInertProps(inert: unknown): InertProps {
  let value: unknown;
  if (typeof inert === "boolean") {
    value = inert ? (supportsBooleanInert ? true : "") : undefined;
  } else if (
    inert != null &&
    typeof inert !== "function" &&
    typeof inert !== "symbol"
  ) {
    // Preserve legacy attribute values on React 17/18 and their presence on 19.
    // In particular, empty strings, zero and arrays must not become false.
    value = supportsBooleanInert ? true : inert;
  }

  // Keep the version-specific representation internal instead of augmenting React.
  return { inert: value } as InertProps;
}
