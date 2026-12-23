import React, { useState } from "react";
import { Meta, StoryObj } from "@storybook/react-vite";

import Drawer from ".";
import ButtonNext from "../button/__next__";
import Typography from "../typography";
import Box from "../box";

const lightGreyBackground: React.CSSProperties = {
  padding: "var(--global-space-layout-2-xs)",
  height: "300px",
  backgroundColor: "rgb(242, 245, 246)",
};

const meta: Meta<typeof Drawer> = {
  id: "drawer",
  title: "Components/Drawer",
  component: Drawer,
  parameters: {
    themeProvider: { chromatic: { theme: "sage" } },
    controls: {
      exclude: ["title", "footer", "sidebar", "onChange", "children"],
    },
  },
  decorators: [
    (Story) => (
      <div style={lightGreyBackground}>
        <Story />
      </div>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof Drawer>;

export const Default: Story = {
  render: (args) => (
    <Drawer {...args}>
      <Box p={3}>Main body content</Box>
    </Drawer>
  ),
  args: {
    sidebar: <Box p={3}>Drawer content</Box>,
  },
};

export const Height: Story = {
  ...Default,
  args: {
    ...Default.args,
    height: "100px",
  },
};

export const SidebarWidth: Story = {
  ...Default,
  args: {
    ...Default.args,
    expandedWidth: "400px",
  },
};

export const WithTitle: Story = {
  ...Default,
  args: {
    ...Default.args,
    title: <Typography variant="h2">Drawer Title</Typography>,
  },
};

export const WithFooter: Story = {
  ...WithTitle,
  args: {
    ...WithTitle.args,
    footer: (
      <Box display="flex" justifyContent="flex-end">
        <ButtonNext variantType="primary">Footer Action</ButtonNext>
      </Box>
    ),
  },
};

export const StickyHeaderAndFooter: Story = {
  ...WithFooter,
  args: {
    ...WithFooter.args,
    stickyHeader: true,
    stickyFooter: true,
    height: "300px",
    sidebar: (
      <Box p={3}>
        <Typography>Drawer Content</Typography>
        <Typography>Drawer Content</Typography>
        <Typography>Drawer Content</Typography>
        <Typography>Drawer Content</Typography>
        <Typography>Drawer Content</Typography>
      </Box>
    ),
  },
};

export const SidebarAriaLabel: Story = {
  ...Default,
  args: {
    ...Default.args,
    sidebarAriaLabel: "This is a Drawer",
  },
  parameters: {
    chromatic: { disableSnapshot: true },
  },
};

export const WithBackgroundColor: Story = {
  ...Default,
  args: {
    ...Default.args,
    backgroundColor: "var(--colorsUtilityMajor050)",
  },
};

export const Controlled = () => {
  const [isExpanded, setIsExpanded] = useState(true);

  return (
    <>
      <Drawer
        expanded={isExpanded}
        height="225px"
        sidebar={<Box p={3}>Drawer content</Box>}
        title={<Typography variant="h2">Filters</Typography>}
      >
        <Box p={3}>Main body content</Box>
      </Drawer>

      <ButtonNext mt={2} onClick={() => setIsExpanded((previous) => !previous)}>
        {isExpanded ? "Hide filters" : "Show filters"}
      </ButtonNext>
    </>
  );
};
Controlled.storyName = "Controlled";
Controlled.parameters = {
  chromatic: { disableSnapshot: true },
};

export const FocusedToggle: Story = {
  render: (args) => (
    <Drawer {...args} data-role="target">
      <Box p={3}>Main body</Box>
    </Drawer>
  ),
  args: {
    sidebar: <Box p={3}>Drawer content</Box>,
    showControls: true,
  },
  parameters: {
    chromatic: { disableSnapshot: false },
    pseudo: {
      focus: '[data-role="target"] [data-element="drawer-toggle"]',
    },
  },
};
