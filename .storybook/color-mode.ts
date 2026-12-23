import { useEffect, useState } from "react";

export type ColorMode = "light" | "dark" | "auto";

export const isColorModeEnabled =
  process.env.STORYBOOK_ENABLE_COLOR_MODE === "true";

const STORAGE_KEY = "storybook:colorMode";
const CHANGE_EVENT = "carbon:color-mode-change";

const readColorMode = (): {
  preference: ColorMode;
  resolved: "light" | "dark";
} => {
  if (!isColorModeEnabled) {
    return { preference: "light", resolved: "light" };
  }

  const stored = window.localStorage.getItem(STORAGE_KEY);
  const preference = stored === "dark" || stored === "auto" ? stored : "light";
  return {
    preference,
    resolved:
      preference === "auto"
        ? window.matchMedia("(prefers-color-scheme: dark)").matches
          ? "dark"
          : "light"
        : preference,
  };
};

export const setColorMode = (mode: ColorMode) => {
  window.localStorage.setItem(STORAGE_KEY, mode);
  window.dispatchEvent(new Event(CHANGE_EVENT));
};

export const useColorMode = () => {
  const [mode, setMode] = useState(readColorMode);

  useEffect(() => {
    if (!isColorModeEnabled) return;

    const update = () => setMode(readColorMode());
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY || event.key === null) update();
    };
    const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
    window.addEventListener("storage", onStorage);
    window.addEventListener(CHANGE_EVENT, update);
    mediaQuery.addEventListener("change", update);
    update();

    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(CHANGE_EVENT, update);
      mediaQuery.removeEventListener("change", update);
    };
  }, []);

  return mode;
};
