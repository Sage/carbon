import { Meta, StoryObj } from "@storybook/react-vite";

import PicklistItem from "./picklist-item.component";

/**
 * This file is used primarily as a means to generate the props table.
 * It contains the tag: ["!dev"] so that it is not included in the sidebar.
 */

const meta: Meta<typeof PicklistItem> = {
  id: "picklist-item",
  title: "Components/Picklist Item",
  component: PicklistItem,
  tags: ["!dev"],
  parameters: {
    chromatic: { disableSnapshot: true },
  },
};

export default meta;
type Story = StoryObj<typeof PicklistItem>;

export const Default: Story = {
  args: {
    children: [],
  },
};
