import React, { useEffect, useState } from "react";
import { Meta, StoryObj } from "@storybook/react-vite";

import Box from "../box";
import generateStyledSystemProps from "../../../.storybook/utils/styled-system-props";

import ColorPicker, { ColorPickerColor, ColorPickerProps } from ".";

const styledSystemProps = generateStyledSystemProps({
  margin: true,
});

const meta: Meta<typeof ColorPicker> = {
  title: "Color Picker",
  component: ColorPicker,
  argTypes: {
    ...styledSystemProps,
  },
  parameters: {
    themeProvider: { chromatic: { theme: "sage" } },
  },
  decorators: [
    (Story) => (
      <Box height={500}>
        <Story />
      </Box>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ColorPicker>;

export const Default: Story = ({
  value: initialValue = "",
  ...args
}: Partial<ColorPickerProps>) => {
  const [value, setValue] = useState<ColorPickerColor | "">(initialValue);

  useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  return (
    <ColorPicker
      label="Select colour"
      {...args}
      value={value}
      onChange={(ev) => setValue(ev.target.value)}
    />
  );
};
Default.storyName = "Default";
Default.args = {
  label: "Select colour",
  inputHint: "Hint text",
};

export const Rich: Story = () => {
  const [value, setValue] = useState<ColorPickerColor | "">("blue");

  return (
    <ColorPicker
      label="Rich colour"
      palette="rich"
      value={value}
      onChange={(ev) => setValue(ev.target.value)}
    />
  );
};
Rich.storyName = "Rich palette";

export const Muted: Story = () => {
  const [value, setValue] = useState<ColorPickerColor | "">("pink");

  return (
    <ColorPicker
      label="Muted colour"
      palette="muted"
      value={value}
      onChange={(ev) => setValue(ev.target.value)}
    />
  );
};
Muted.storyName = "Muted palette";

export const FilteredColors: Story = () => {
  const [value, setValue] = useState<ColorPickerColor | "">("");

  return (
    <ColorPicker
      label="Tag colour"
      colors={["blue", "teal", "green", "orange", "red"]}
      value={value}
      onChange={(ev) => setValue(ev.target.value)}
    />
  );
};
FilteredColors.storyName = "Filtering the available colours";

export const Sizes: Story = () => {
  const [smallValue, setSmallValue] = useState<ColorPickerColor | "">("pink");
  const [mediumValue, setMediumValue] = useState<ColorPickerColor | "">("pink");
  const [largeValue, setLargeValue] = useState<ColorPickerColor | "">("pink");

  return (
    <>
      <ColorPicker
        label="Select colour (small)"
        size="small"
        palette="muted"
        value={smallValue}
        onChange={(ev) => setSmallValue(ev.target.value)}
        mb={2}
      />
      <ColorPicker
        label="Select colour (medium)"
        size="medium"
        palette="muted"
        value={mediumValue}
        onChange={(ev) => setMediumValue(ev.target.value)}
        mb={2}
      />
      <ColorPicker
        label="Select colour (large)"
        size="large"
        palette="muted"
        value={largeValue}
        onChange={(ev) => setLargeValue(ev.target.value)}
      />
    </>
  );
};
Sizes.storyName = "Sizes";

export const Validation: Story = () => {
  const [errorValue, setErrorValue] = useState<ColorPickerColor | "">("pink");
  const [warningValue, setWarningValue] = useState<ColorPickerColor | "">(
    "pink",
  );

  return (
    <>
      <ColorPicker
        label="Select colour"
        inputHint="Hint text"
        error="Error message (fix is required)"
        palette="muted"
        required
        value={errorValue}
        onChange={(ev) => setErrorValue(ev.target.value)}
        mb={2}
      />
      <ColorPicker
        label="Select colour"
        inputHint="Hint text"
        warning="Warning message (fix is optional)"
        palette="muted"
        value={warningValue}
        onChange={(ev) => setWarningValue(ev.target.value)}
      />
    </>
  );
};
Validation.storyName = "Validation";

export const DisabledAndReadOnly: Story = () => {
  const [disabledValue, setDisabledValue] = useState<ColorPickerColor | "">(
    "pink",
  );
  const [readOnlyValue, setReadOnlyValue] = useState<ColorPickerColor | "">(
    "pink",
  );

  return (
    <>
      <ColorPicker
        label="Disabled"
        palette="muted"
        disabled
        value={disabledValue}
        onChange={(ev) => setDisabledValue(ev.target.value)}
        mb={2}
      />
      <ColorPicker
        label="Read only"
        palette="muted"
        readOnly
        value={readOnlyValue}
        onChange={(ev) => setReadOnlyValue(ev.target.value)}
      />
    </>
  );
};
DisabledAndReadOnly.storyName = "Disabled and read only";
