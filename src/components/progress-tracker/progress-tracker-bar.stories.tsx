import React from "react";
import { Meta, StoryObj } from "@storybook/react-vite";

import generateStyledSystemProps from "../../../.storybook/utils/styled-system-props";

import Box from "../box";
import ProgressTracker from ".";

const styledSystemProps = generateStyledSystemProps({
  margin: true,
});

const meta: Meta<typeof ProgressTracker> = {
  // These stories cover the default bar. Keep the title to preserve Chromatic story IDs.
  title: "Progress Tracker",
  component: ProgressTracker,
  argTypes: {
    ...styledSystemProps,
    size: {
      control: "select",
      options: ["small", "medium", "large"],
      table: {
        type: { summary: '"small" | "medium" | "large"' },
        defaultValue: { summary: "medium" },
      },
    },
    labelsPosition: {
      control: "select",
      options: ["top", "bottom", "left"],
      table: {
        type: { summary: '"top" | "bottom" | "left"' },
        defaultValue: { summary: "top" },
      },
    },
    length: { table: { defaultValue: { summary: "256px" } } },
    progress: { table: { defaultValue: { summary: "0" } } },
    variant: { table: { defaultValue: { summary: "neutral" } } },
    variantType: {
      control: false,
      table: {
        type: { summary: '"bar"' },
        defaultValue: { summary: "bar" },
      },
    },
  },
  parameters: {
    chromatic: { disableSnapshot: true },
    controls: { exclude: ["inverse"] },
  },
  decorators: [
    (Story) => (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        width="100%"
        gap={4}
      >
        <Story />
      </Box>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ProgressTracker>;

export const Default: Story = {
  render: (args) => <ProgressTracker {...args} />,
  args: {
    progress: 50,
  },
};

export const WithDescription: Story = {
  ...Default,
  args: {
    ...Default.args,
    description: "Description",
  },
};

export const CustomLabelValues: Story = {
  render: (args) => <ProgressTracker {...args} />,
  args: {
    currentProgressLabel: "£75",
    maxProgressLabel: "£200",
    customValuePreposition: "out of",
    progress: Math.round((75 / 200) * 100),
  },
};

export const CustomLength: Story = {
  ...Default,
  args: {
    ...Default.args,
    length: "500px",
  },
};

export const LabelsPosition: Story = {
  parameters: {
    controls: { exclude: ["inverse", "labelsPosition", "description"] },
  },
  render: (args) => (
    <>
      <ProgressTracker {...args} labelsPosition="top" description="Top" />
      <ProgressTracker {...args} labelsPosition="bottom" description="Bottom" />
      <ProgressTracker {...args} labelsPosition="left" description="Left" />
    </>
  ),
  args: {
    progress: 50,
    currentProgressLabel: "50%",
  },
};

export const Sizes: Story = {
  parameters: { controls: { exclude: ["inverse", "size", "description"] } },
  render: (args) => (
    <>
      <ProgressTracker {...args} size="small" description="Small" />
      <ProgressTracker {...args} size="medium" description="Medium" />
      <ProgressTracker {...args} size="large" description="Large" />
    </>
  ),
  args: {
    progress: 50,
  },
};

export const Variants: Story = {
  parameters: {
    controls: { exclude: ["inverse", "variant", "error", "description"] },
  },
  render: (args) => (
    <>
      <ProgressTracker {...args} variant="neutral" description="Neutral" />
      <ProgressTracker {...args} variant="warning" description="Warning" />
      <ProgressTracker
        {...args}
        variant="information"
        description="Information"
      />
      <ProgressTracker {...args} variant="error" description="Error" />
      <ProgressTracker {...args} variant="success" description="Success" />
    </>
  ),
  args: {
    progress: 50,
  },
};
