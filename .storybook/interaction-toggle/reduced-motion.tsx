import React, { useCallback, useEffect, useState } from "react";

import { ToggleButton } from "storybook/internal/components";
import { CheckIcon, CrossIcon } from "@storybook/icons";
import { INTERACTION_TOGGLE_TOOL_ID } from "./constants";

export const STORAGE_KEY = "storybook:reducedMotion";

export const allowInteractions = () => {
  const disableInteractions = window?.localStorage?.getItem(STORAGE_KEY);
  return disableInteractions === "false" || disableInteractions === null;
};

export const InteractionToggle = () => {
  const [disableInteractions, setDisableInteractions] = useState(false);

  useEffect(() => {
    const storedValue = window?.localStorage.getItem(STORAGE_KEY);
    setDisableInteractions(storedValue === "true");

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (storedValue === null && reducedMotion) {
      window?.localStorage?.setItem(STORAGE_KEY, "true");
      setDisableInteractions(true);
    }
  }, []);

  const toggleInteractions = useCallback(() => {
    const newValue = !disableInteractions;
    window?.localStorage?.setItem(STORAGE_KEY, String(newValue));
    setDisableInteractions(newValue);
    window.location.reload();
  }, [disableInteractions]);

  return (
    <ToggleButton
      key={INTERACTION_TOGGLE_TOOL_ID}
      ariaLabel={`Turn interactions ${disableInteractions ? "on" : "off"}`}
      onClick={toggleInteractions}
      pressed={disableInteractions}
    >
      {disableInteractions ? <CrossIcon /> : <CheckIcon />}
      Interactions {disableInteractions ? "disabled" : "enabled"}
    </ToggleButton>
  );
};
