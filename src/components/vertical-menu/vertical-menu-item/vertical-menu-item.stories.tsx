import { Meta, StoryObj } from "@storybook/react-vite";
import generateStyledSystemProps from "../../../../.storybook/utils/styled-system-props";
import VerticalMenuItem from "./vertical-menu-item.component";

/**
 * This file is used primarily as a means to generate the props table.
 * It contains the tag: ["!dev"] so that it is not included in the sidebar.
 */

const styledSystemProps = generateStyledSystemProps({
  padding: true,
  margin: true,
});

const meta: Meta<typeof VerticalMenuItem> = {
  id: "vertical-menu-item",
  title: "Components/Vertical Menu Item",
  component: VerticalMenuItem,
  tags: ["!dev"],
  argTypes: {
    ...styledSystemProps,
  },
  parameters: {
    chromatic: { disableSnapshot: true },
  },
};

export default meta;
type Story = StoryObj<typeof VerticalMenuItem>;

export const Default: Story = {
  args: {
    children: [],
  },
};
