import React from "react";
import { Meta, StoryFn } from "@storybook/react-vite";

import GlobalHeader from "./global-header.component";
import { Menu, MenuItem } from "../menu";
import Divider from "../divider";
import carbonLogo from "../../../logo/carbon-logo.png";

export default {
  id: "global-header-test",
  title: "Components/Global Header/Test",
  parameters: {
    info: { disable: true },
    chromatic: {
      disableSnapshot: true,
    },
    docs: {
      inlineStories: false,
      iframeHeight: 200,
    },
  },
} as Meta<typeof GlobalHeader>;

export const MenuWithIconOnlyButtonsStory: StoryFn<
  typeof GlobalHeader
> = () => {
  return (
    <GlobalHeader logo={<img height={28} src={carbonLogo} alt="Carbon logo" />}>
      <Divider p={0} height={24} inverse />
      <Menu variant="black" flex="1">
        <MenuItem flex="1" submenu="Product Switcher">
          <MenuItem href="#">Product A</MenuItem>
        </MenuItem>
        <MenuItem href="#" flex="0 0 auto" icon="person">
          User name
        </MenuItem>
        <MenuItem flex="0 0 auto" submenu="Selected role">
          <MenuItem href="#">Administrator</MenuItem>
        </MenuItem>
        <MenuItem ariaLabel="search" icon="search" href="#" />
        <MenuItem ariaLabel="alert" icon="alert" href="#" />
        <MenuItem ariaLabel="settings" icon="settings" href="#" />
        <MenuItem ariaLabel="logout" icon="logout" href="#" />
      </Menu>
    </GlobalHeader>
  );
};
MenuWithIconOnlyButtonsStory.storyName = "menu with icon-only buttons";
MenuWithIconOnlyButtonsStory.parameters = {
  docs: {
    description: {
      story:
        "Disclaimer: use of Icon-only buttons is not recommended due to poor accessibility",
    },
  },
};
