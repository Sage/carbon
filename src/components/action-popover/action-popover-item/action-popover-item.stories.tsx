import { Meta, StoryObj } from "@storybook/react-vite";
import { ActionPopoverItem } from "./action-popover-item.component";

/**
 * This file is used primarily as a means to generate the props table.
 * It contains the tag: ["!dev"] so that it is not included in the sidebar.
 */

const meta: Meta<typeof ActionPopoverItem> = {
  id: "actionpopoveritem",
  title: "Components/ActionPopoverItem",
  component: ActionPopoverItem,
  tags: ["!dev"],
  parameters: {
    chromatic: { disableSnapshot: true },
  },
};

export default meta;
type Story = StoryObj<typeof ActionPopoverItem>;

export const Default: Story = {
  args: {},
};
