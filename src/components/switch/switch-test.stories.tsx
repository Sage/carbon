import React from "react";
import { Meta, StoryObj } from "@storybook/react-vite";
import Switch from "./switch.component";

const meta: Meta<typeof Switch> = {
  id: "switch-test",
  title: "Components/Switch/Test",
  component: Switch,
  parameters: {
    themeProvider: { chromatic: { theme: "sage" } },
  },
};

export default meta;
type Story = StoryObj<typeof Switch>;

export const AllVariants: Story = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
    {/* Default / Checked */}
    <Switch
      label="Default (unchecked)"
      inputHint="Hint text"
      checked={false}
      onChange={() => {}}
    />
    <Switch
      label="Default (checked)"
      inputHint="Hint text"
      checked
      onChange={() => {}}
    />

    {/* Disabled */}
    <Switch
      label="Disabled (unchecked)"
      inputHint="Hint text"
      checked={false}
      disabled
      onChange={() => {}}
    />
    <Switch
      label="Disabled (checked)"
      inputHint="Hint text"
      checked
      disabled
      onChange={() => {}}
    />

    {/* Large size */}
    <Switch
      label="Large size (unchecked)"
      size="large"
      checked={false}
      onChange={() => {}}
    />
    <Switch
      label="Large size (checked)"
      size="large"
      checked
      onChange={() => {}}
    />
    <Switch
      label="Large size (unchecked)"
      inputHint="Hint text"
      size="large"
      checked={false}
      onChange={() => {}}
    />
    <Switch
      label="Large size (checked)"
      inputHint="Hint text"
      size="large"
      checked
      onChange={() => {}}
    />

    {/* Large size — disabled */}
    <Switch
      label="Large size, disabled (unchecked)"
      size="large"
      checked={false}
      disabled
      onChange={() => {}}
    />
    <Switch
      label="Large size, disabled (checked)"
      size="large"
      checked
      disabled
      onChange={() => {}}
    />

    {/* Label inline */}
    <Switch
      label="Label inline (unchecked)"
      labelInline
      checked={false}
      onChange={() => {}}
    />
    <Switch
      label="Label inline (checked)"
      labelInline
      checked
      onChange={() => {}}
    />

    {/* Label inline — labelSpacing */}
    <Switch
      label="Label inline, labelSpacing=1"
      labelInline
      labelSpacing={1}
      checked={false}
      onChange={() => {}}
    />
    <Switch
      label="Label inline, labelSpacing=2"
      labelInline
      labelSpacing={2}
      checked={false}
      onChange={() => {}}
    />

    {/* Label inline — labelWidth */}
    <Switch
      label="Label inline, labelWidth=30%"
      labelInline
      labelWidth={30}
      checked={false}
      onChange={() => {}}
    />

    {/* Label inline — with inputHint */}
    <Switch
      label="Label inline, with hint (unchecked)"
      inputHint="Hint text below the label"
      labelInline
      checked={false}
      onChange={() => {}}
    />
    <Switch
      label="Label inline, with hint (checked)"
      inputHint="Hint text below the label"
      labelInline
      checked
      onChange={() => {}}
    />

    {/* Loading — small */}
    <Switch
      label="Loading, small (unchecked)"
      checked={false}
      loading
      onChange={() => {}}
    />
    <Switch
      label="Loading, small (checked)"
      checked
      loading
      onChange={() => {}}
    />

    {/* Loading — large */}
    <Switch
      label="Loading, large (unchecked)"
      size="large"
      checked={false}
      loading
      onChange={() => {}}
    />
    <Switch
      label="Loading, large (checked)"
      size="large"
      checked
      loading
      onChange={() => {}}
    />

    {/* Loading — custom processingLabel */}
    <Switch
      label="Loading, custom processingLabel"
      checked={false}
      loading
      processingLabel="Saving changes..."
      onChange={() => {}}
    />

    {/* Loading — processingLabel below switch */}
    <Switch
      label="Loading, processingLabel below switch"
      checked={false}
      loading
      processingLabelBelowSwitch
      onChange={() => {}}
    />

    {/* Loading — processingLabel below switch, large */}
    <Switch
      label="Loading, processingLabel below switch (large)"
      size="large"
      checked={false}
      loading
      processingLabelBelowSwitch
      onChange={() => {}}
    />

    {/* Required — default size */}
    <Switch
      label="Required (unchecked)"
      checked={false}
      required
      onChange={() => {}}
    />
    <Switch label="Required (checked)" checked required onChange={() => {}} />

    {/* Required — large size */}
    <Switch
      label="Required, large (unchecked)"
      size="large"
      checked={false}
      required
      onChange={() => {}}
    />
    <Switch
      label="Required, large (checked)"
      size="large"
      checked
      required
      onChange={() => {}}
    />

    {/* No label */}
    <Switch checked={false} onChange={() => {}} />
    <Switch checked size="large" onChange={() => {}} />
  </div>
);
AllVariants.storyName = "All variants";
AllVariants.parameters = { chromatic: { disableSnapshot: false } };

export const Focused: Story = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
    <Switch
      label="Small (unchecked)"
      checked={false}
      data-role="switch-small-unchecked"
      onChange={() => {}}
    />
    <Switch
      label="Small (checked)"
      checked
      data-role="switch-small-checked"
      onChange={() => {}}
    />
    <Switch
      label="Large (unchecked)"
      size="large"
      checked={false}
      data-role="switch-large-unchecked"
      onChange={() => {}}
    />
    <Switch
      label="Large (checked)"
      size="large"
      checked
      data-role="switch-large-checked"
      onChange={() => {}}
    />
  </div>
);
Focused.storyName = "Focused";
Focused.parameters = {
  chromatic: { disableSnapshot: false },
  pseudo: {
    focusWithin: true,
  },
};

export const LabelHelpAndFieldHelp: Story = () => (
  <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
    {/* labelHelp — used as hint text when inputHint is not provided */}
    <Switch
      label="labelHelp only"
      labelHelp="Help text via labelHelp"
      checked={false}
      onChange={() => {}}
    />
    <Switch
      label="labelHelp only (checked)"
      labelHelp="Help text via labelHelp"
      checked
      onChange={() => {}}
    />

    {/* fieldHelp — renders below the switch row */}
    <Switch
      label="fieldHelp only"
      fieldHelp="Help text via fieldHelp"
      checked={false}
      onChange={() => {}}
    />
    <Switch
      label="fieldHelp only (checked)"
      fieldHelp="Help text via fieldHelp"
      checked
      onChange={() => {}}
    />

    {/* Both labelHelp and fieldHelp */}
    <Switch
      label="labelHelp and fieldHelp"
      labelHelp="Hint via labelHelp"
      fieldHelp="Help text via fieldHelp"
      checked={false}
      onChange={() => {}}
    />

    {/* labelHelp overridden by inputHint */}
    <Switch
      label="inputHint takes precedence over labelHelp"
      inputHint="Hint via inputHint"
      labelHelp="Hint via labelHelp (should not show)"
      checked={false}
      onChange={() => {}}
    />

    {/* Large size with labelHelp and fieldHelp */}
    <Switch
      label="Large, labelHelp and fieldHelp"
      labelHelp="Hint via labelHelp"
      fieldHelp="Help text via fieldHelp"
      size="large"
      checked={false}
      onChange={() => {}}
    />
    <Switch
      label="Disabled with inputHint and fieldHelp"
      inputHint="Hint via inputHint"
      fieldHelp="Help text via fieldHelp"
      checked={false}
      disabled
      onChange={() => {}}
    />
  </div>
);
LabelHelpAndFieldHelp.storyName = "Label help and field help";
LabelHelpAndFieldHelp.parameters = { chromatic: { disableSnapshot: false } };

export const FocusedWithHints: Story = () => (
  <div
    style={{
      display: "flex",
      flexDirection: "column",
      gap: "24px",
      padding: "8px",
    }}
  >
    {(["small", "large"] as const).map((size) => (
      <React.Fragment key={size}>
        <Switch
          label={`${size} with input hint`}
          inputHint="Supporting text above the focused switch"
          size={size}
          checked={false}
          onChange={() => {}}
        />
        <Switch
          label={`${size} with legacy help`}
          labelHelp="Supporting text above the focused switch"
          fieldHelp="Supporting text below the focused switch"
          size={size}
          checked={false}
          onChange={() => {}}
        />
      </React.Fragment>
    ))}
  </div>
);
FocusedWithHints.storyName = "Focused with hints";
FocusedWithHints.parameters = {
  chromatic: { disableSnapshot: false },
  pseudo: { focusWithin: true },
};
