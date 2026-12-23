const progressRingSizeMap = {
  "extra-small": {
    ringSize: "var(--global-size-2-xs)",
    contentGap: "var(--global-space-comp-s)",
    labelFont: "var(--global-font-static-comp-medium-s)",
    descriptionFont: "var(--global-font-static-comp-regular-s)",
    // Display the value and description side by side when space allows.
    textArrangement: "sideBySide",
  },
  small: {
    ringSize: "var(--global-size-s)",
    contentGap: "var(--global-space-comp-s)",
    labelFont: "var(--global-font-static-comp-medium-s)",
    descriptionFont: "var(--global-font-static-comp-regular-s)",
    textArrangement: "sideBySide",
  },
  medium: {
    ringSize: "var(--global-size-2-xl)",
    contentGap: "var(--global-space-comp-m)",
    labelFont: "var(--global-font-static-comp-medium-l)",
    descriptionFont: "var(--global-font-static-comp-regular-l)",
    // Stack the outside value and description when space allows.
    textArrangement: "stacked",
  },
  large: {
    ringSize: "var(--global-size-4-xl)",
    contentGap: "var(--global-space-comp-l)",
    labelFont: "var(--global-font-static-comp-medium-l)",
    descriptionFont: "var(--global-font-static-comp-regular-l)",
    textArrangement: "stacked",
  },
} as const;

export default progressRingSizeMap;
