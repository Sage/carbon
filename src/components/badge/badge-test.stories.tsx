import React from "react";
import { Meta, StoryObj } from "@storybook/react-vite";
import Badge, { BadgeProps } from ".";
import Box from "../box";
import Button from "../button/__next__";
import MultiActionButton from "../multi-action-button";
import SplitButton from "../split-button";
import { Menu, MenuItem } from "../menu";
import Icon from "../icon";
import Portrait from "../portrait";
import { Tabs, TabList, Tab, TabPanel } from "../tabs/__next__";
import Typography from "../typography";

const lightGreyBackground: React.CSSProperties = {
  padding: "var(--global-space-layout-xs)",
  backgroundColor: "rgb(242, 245, 246)",
};

const meta: Meta<typeof Badge> = {
  id: "badge-test",
  title: "Components/Badge/Test",
  component: Badge,
  parameters: {
    themeProvider: { chromatic: { theme: "sage" } },
    info: { disable: true },
    chromatic: {
      disableSnapshot: false,
    },
  },
  argTypes: {
    counter: {
      control: {
        type: "text",
      },
    },
  },
};

export default meta;
type Story = StoryObj<typeof Badge>;

interface BadgeTestProps extends BadgeProps {
  counterAsString?: string;
  counterAsNumber?: number;
}

export const Default = ({
  counterAsString,
  counterAsNumber,
  ...args
}: BadgeTestProps) => {
  return (
    <div style={lightGreyBackground}>
      <Badge mr={2} counter={counterAsString} {...args} />
      <Badge counter={counterAsNumber} {...args} />
    </div>
  );
};
Default.args = {
  counterAsString: "99+",
  counterAsNumber: 99,
};

Default.parameters = {
  chromatic: { disableSnapshot: true },
};

export const WithOtherButtons: Story = ({ ...args }) => {
  return (
    <>
      <Badge {...args}>
        <MultiActionButton text="Multi action">
          <Button onClick={() => {}}>Action</Button>
          <Button onClick={() => {}}>Action</Button>
        </MultiActionButton>
      </Badge>

      <Badge {...args}>
        <SplitButton text="Split button">
          <Button href="#">Button 1</Button>
          <Button>Button 2</Button>
          <Button>Button 3</Button>
        </SplitButton>
      </Badge>
    </>
  );
};
WithOtherButtons.args = { counter: 2 };
WithOtherButtons.parameters = {
  themeProvider: { chromatic: { theme: "sage" } },
};

export const SizesWithChildren: Story = ({ ...args }) => {
  return (
    <Box m={2} display="flex" gap={2}>
      <Badge id="badge-small" size="small" {...args}>
        <Button buttonType="secondary" aria-describedby="badge-small">
          Filter
        </Button>
      </Badge>
      <Badge id="badge-medium" size="medium" {...args}>
        <Button buttonType="secondary" aria-describedby="badge-medium">
          Filter
        </Button>
      </Badge>
      <Badge id="badge-large" size="large" {...args}>
        <Button buttonType="secondary" aria-describedby="badge-large">
          Filter
        </Button>
      </Badge>
    </Box>
  );
};
SizesWithChildren.storyName = "Sizes with Children";
SizesWithChildren.args = { counter: 99 };

SizesWithChildren.parameters = {
  chromatic: { disableSnapshot: true },
};

export const InMenu = ({ ...args }) => {
  return (
    <Menu variant="black">
      <MenuItem onClick={() => {}}>
        MenuItem
        <Badge counter={2} {...args} />
      </MenuItem>
      <MenuItem ariaLabel="Notifications" onClick={() => {}}>
        <Badge size="small" inverse counter={6} {...args}>
          <Icon type="alert" />
        </Badge>
      </MenuItem>
      <MenuItem onClick={() => {}}>
        <Box display="flex" alignItems="center" gap="8px">
          <Badge size="small" inverse counter={6} {...args}>
            <Portrait size="XS" initials="JS" />
          </Badge>
          <Typography m={0} variant="p" weight="medium" inverse>
            John Smith
          </Typography>
        </Box>
      </MenuItem>
    </Menu>
  );
};
InMenu.parameters = {
  themeProvider: { chromatic: { theme: "sage" } },
};

export const InTabs = ({ ...args }) => {
  return (
    <Tabs>
      <TabList ariaLabel="Tabs with Badge">
        <Tab
          controls="tab-panel-1"
          id="tab-1"
          label="Tab 1"
          rightSlot={<Badge counter={55} size="large" {...args} />}
        />
        <Tab
          controls="tab-panel-2"
          id="tab-2"
          label="Tab 2"
          rightSlot={<Badge counter={555} size="large" {...args} />}
        />
      </TabList>
      <TabPanel id="tab-panel-1" tabId="tab-1">
        <Typography>Content 1</Typography>
      </TabPanel>
      <TabPanel id="tab-panel-2" tabId="tab-2">
        <Typography>Content 2</Typography>
      </TabPanel>
    </Tabs>
  );
};
InTabs.parameters = {
  themeProvider: { chromatic: { theme: "sage" } },
};

export const WithFullWidthButtons: Story = () => {
  return (
    <>
      <Box display="flex" gap={2}>
        <Badge counter={3}>
          <Button fullWidth>Button 1</Button>
        </Badge>
        <Button fullWidth>Button 2</Button>
      </Box>

      <Box display="flex" gap={2} flexDirection={"column"} mt={1}>
        <Badge counter={3}>
          <Button fullWidth>Button 1</Button>
        </Badge>
        <Button fullWidth>Button 2</Button>
      </Box>
    </>
  );
};
WithFullWidthButtons.storyName = "With Full Width Buttons";
