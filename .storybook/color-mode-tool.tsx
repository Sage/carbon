import React, { useEffect } from "react";
import {
  ActionList,
  Button,
  PopoverProvider,
} from "storybook/internal/components";
import { addons } from "storybook/manager-api";
import lightTheme, { darkTheme } from "./sage-docs-theme";
import { ColorMode, setColorMode, useColorMode } from "./color-mode";

const modes: { value: ColorMode; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "auto", label: "System" },
];

const ColorModeTool = () => {
  const { preference, resolved } = useColorMode();

  useEffect(() => {
    addons.setConfig({ theme: resolved === "dark" ? darkTheme : lightTheme });
  }, [resolved]);

  return (
    <PopoverProvider
      ariaLabel="Development theme"
      popover={({ onHide }) => (
        <ActionList>
          {modes.map(({ value, label }) => (
            <ActionList.Item key={value}>
              <ActionList.Button
                ariaLabel={false}
                onClick={() => {
                  setColorMode(value);
                  onHide();
                }}
              >
                {label}
                {preference === value ? " (selected)" : ""}
              </ActionList.Button>
            </ActionList.Item>
          ))}
        </ActionList>
      )}
    >
      <Button ariaLabel={false} title="Development theme">
        Theme: {modes.find(({ value }) => value === preference)?.label} (dev)
      </Button>
    </PopoverProvider>
  );
};

export default ColorModeTool;
