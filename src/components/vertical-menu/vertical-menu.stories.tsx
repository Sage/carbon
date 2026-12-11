import React, { useState } from "react";
import { Meta, StoryObj } from "@storybook/react-vite";

import allModes from "../../../.storybook/modes";
import isChromatic from "../../../.storybook/isChromatic";
import useMediaQuery from "../../hooks/useMediaQuery";

import Box from "../box";
import Pill from "../pill";
import { IconType } from "../icon";
import {
  VerticalMenu,
  VerticalMenuItem,
  VerticalMenuFullScreen,
  VerticalMenuTrigger,
  VerticalMenuItemClickEvent,
} from ".";

const defaultOpenState = isChromatic();

const meta: Meta<typeof VerticalMenu> = {
  title: "Vertical Menu",
  component: VerticalMenu,
  parameters: {
    themeProvider: { chromatic: { theme: "sage" } },
    modes: {
      desktop: allModes.chromatic,
    },
  },
  decorators: [
    (Story) => (
      <>
        {defaultOpenState ? (
          <Box width="100%" height={900}>
            <Story />
          </Box>
        ) : (
          <Story />
        )}
      </>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof VerticalMenu>;

interface LinkProps {
  to: string;
  children: React.ReactNode;
  className?: string;
}

const Link = ({ to, children, className }: LinkProps) => {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    window.history.pushState({}, "", to);
  };
  return (
    <a href={to} className={className} onClick={handleClick}>
      {children}
    </a>
  );
};

export const Default: Story = () => (
  <Box height="100vh">
    <VerticalMenu aria-label="Default vertical menu">
      <VerticalMenuItem
        iconType="analysis"
        adornment={(isOpen) =>
          !isOpen && (
            <Pill borderColor="#fff" fill size="S">
              10
            </Pill>
          )
        }
        title="Item 1"
      >
        <VerticalMenuItem
          title="ChildItem 1"
          href="#"
          adornment={
            <Pill borderColor="#fff" fill size="S">
              10
            </Pill>
          }
        />
        <VerticalMenuItem href="#" title="ChildItem 2" />
      </VerticalMenuItem>

      <VerticalMenuItem iconType="admin" href="#" title="Item 2" />

      <VerticalMenuItem
        iconType="home"
        title="Item 3"
        defaultOpen
        active={(isOpen) => !isOpen}
        adornment={(isOpen) =>
          !isOpen && (
            <Pill borderColor="#fff" fill size="S">
              129
            </Pill>
          )
        }
      >
        <VerticalMenuItem
          title="Very long text that will be wrapped"
          href="#"
          adornment={
            <Pill borderColor="#fff" fill size="S">
              100
            </Pill>
          }
        />
        <VerticalMenuItem
          title="Active item"
          href="#"
          active
          adornment={
            <Pill borderColor="#fff" fill size="S">
              29
            </Pill>
          }
        />
      </VerticalMenuItem>

      <VerticalMenuItem iconType="alert" title="Item 4" href="#" />

      <VerticalMenuItem iconType="bank" title="Item 5">
        <VerticalMenuItem title="ChildItem 1" href="#" />
        <VerticalMenuItem title="ChildItem 2" href="#" />
      </VerticalMenuItem>

      <VerticalMenuItem iconType="basket" title="Item 6" href="#" />

      <VerticalMenuItem
        iconType="calendar"
        title="Item 7 - More text to wrap the whole title. More text to wrap the whole title. More text to wrap the whole title."
      >
        <VerticalMenuItem title="ChildItem 1" href="#" />
        <VerticalMenuItem title="ChildItem 2" href="#" />
      </VerticalMenuItem>
    </VerticalMenu>
  </Box>
);
Default.storyName = "Default";

export const WithoutIcons: Story = () => (
  <Box height="100vh">
    <VerticalMenu aria-label="Vertical menu without icons">
      <VerticalMenuItem
        adornment={(isOpen) =>
          !isOpen && (
            <Pill borderColor="#fff" fill size="S">
              10
            </Pill>
          )
        }
        title="Item 1"
      >
        <VerticalMenuItem
          title="ChildItem 1"
          href="#"
          adornment={
            <Pill borderColor="#fff" fill size="S">
              10
            </Pill>
          }
        />
        <VerticalMenuItem href="#" title="ChildItem 2" />
      </VerticalMenuItem>

      <VerticalMenuItem href="#" title="Item 2" />

      <VerticalMenuItem
        title="Item 3"
        defaultOpen
        active={(isOpen) => !isOpen}
        adornment={(isOpen) =>
          !isOpen && (
            <Pill borderColor="#fff" fill size="S">
              129
            </Pill>
          )
        }
      >
        <VerticalMenuItem
          title="Very long text that will be wrapped"
          href="#"
          adornment={
            <Pill borderColor="#fff" fill size="S">
              100
            </Pill>
          }
        />
        <VerticalMenuItem
          title="Active item"
          href="#"
          active
          adornment={
            <Pill borderColor="#fff" fill size="S">
              29
            </Pill>
          }
        />
      </VerticalMenuItem>

      <VerticalMenuItem title="Item 4" href="#" />

      <VerticalMenuItem title="Item 5">
        <VerticalMenuItem title="ChildItem 1" href="#" />
        <VerticalMenuItem title="ChildItem 2" href="#" />
      </VerticalMenuItem>

      <VerticalMenuItem title="Item 6" href="#" />

      <VerticalMenuItem title="Item 7 - More text to wrap the whole title. More text to wrap the whole title. More text to wrap the whole title.">
        <VerticalMenuItem title="ChildItem 1" href="#" />
        <VerticalMenuItem title="ChildItem 2" href="#" />
      </VerticalMenuItem>
    </VerticalMenu>
  </Box>
);
WithoutIcons.storyName = "Without Icons";

export const ItemWithOnClickHandler: Story = () => {
  const handleClick = (e: VerticalMenuItemClickEvent) => {
    e.preventDefault();
    window.open("https://carbon.sage.com", "_blank", "noopener noreferrer");
  };

  return (
    <VerticalMenu>
      <VerticalMenuItem
        iconType="analysis"
        title="Anchor with onClick"
        href="#"
        onClick={handleClick}
      />
      <VerticalMenuItem
        iconType="admin"
        title="Button with onClick"
        onClick={handleClick}
      />
    </VerticalMenu>
  );
};

ItemWithOnClickHandler.storyName = "Item With OnClick Handler";
ItemWithOnClickHandler.parameters = {
  chromatic: { disableSnapshot: true },
};

export const CustomWidthAndHeight: Story = () => (
  <VerticalMenu
    width="500px"
    height="100vh"
    aria-label="Vertical menu with custom width and height"
  >
    <VerticalMenuItem
      iconType="analysis"
      adornment={
        <Pill borderColor="#fff" fill size="S">
          10
        </Pill>
      }
      title="Item 1"
      href="#"
    />
    <VerticalMenuItem iconType="cart" active title="Item 2" href="#" />
    <VerticalMenuItem iconType="bank" title="Item 3" href="#" />
  </VerticalMenu>
);
CustomWidthAndHeight.storyName = "Custom Width and Height";

export const Adornment: Story = () => (
  <VerticalMenu aria-label="Vertical menu with adornment">
    <VerticalMenuItem
      iconType="analysis"
      adornment={(isOpen) =>
        !isOpen && (
          <Pill borderColor="#fff" fill size="S">
            10
          </Pill>
        )
      }
      title="Item 1"
    >
      <VerticalMenuItem
        adornment={
          <Pill borderColor="#fff" fill size="S">
            10
          </Pill>
        }
        title="ChildItem 1"
        href="#"
      />
      <VerticalMenuItem title="ChildItem 2" href="#" />
    </VerticalMenuItem>
  </VerticalMenu>
);
Adornment.storyName = "Adornment";

export const Active: Story = () => (
  <VerticalMenu aria-label="Active vertical menu">
    <VerticalMenuItem
      iconType="analysis"
      active={(isOpen) => !isOpen}
      title="Item 1"
    >
      <VerticalMenuItem active title="ChildItem 1" href="#" />
      <VerticalMenuItem title="ChildItem 2" href="#" />
    </VerticalMenuItem>
  </VerticalMenu>
);
Active.storyName = "Active";

export const CustomItemPadding: Story = () => (
  <VerticalMenu aria-label="Vertical menu with custom item padding">
    <VerticalMenuItem iconType="analysis" title="Item 1" padding="0 0 0 80px" />
  </VerticalMenu>
);
CustomItemPadding.storyName = "Custom Item Padding";

export const CustomItemMargin: Story = () => (
  <VerticalMenu
    height="100vh"
    aria-label="Vertical menu with custom item margin"
  >
    <VerticalMenuItem iconType="analysis" title="Item 1" />
    <VerticalMenuItem title="Item 2" />
    <VerticalMenuItem title="Item 3" mt="auto" />
  </VerticalMenu>
);
CustomItemMargin.storyName = "Custom Item Margin";

export const CustomItemHeight: Story = () => (
  <VerticalMenu aria-label="Vertical menu with custom item height">
    <VerticalMenuItem height="100px" iconType="analysis" title="Item 1" />
  </VerticalMenu>
);
CustomItemHeight.storyName = "Custom Item Height";

export const CustomComponent: Story = () => (
  <VerticalMenu aria-label="Custom vertical menu component">
    <VerticalMenuItem
      iconType="analysis"
      title="Item 1"
      component={Link}
      to="/item-1"
    />
  </VerticalMenu>
);
CustomComponent.storyName = "Custom Component";

export const FullScreen: Story = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(defaultOpenState);

  const fullscreenViewBreakPoint = useMediaQuery("(max-width: 1200px)");

  const menuItems = (
    <>
      <VerticalMenuItem iconType="analysis" title="Item 1">
        <VerticalMenuItem
          title="ChildItem 1"
          href="#"
          adornment={
            <Pill borderColor="#fff" fill size="S">
              10
            </Pill>
          }
        />
        <VerticalMenuItem href="#" title="ChildItem 2" />
      </VerticalMenuItem>

      <VerticalMenuItem iconType="admin" href="#" title="Item 2" />

      <VerticalMenuItem iconType="home" title="Item 3">
        <VerticalMenuItem
          title="Very long text that will be wrapped"
          href="#"
          adornment={
            <Pill borderColor="#fff" fill size="S">
              100
            </Pill>
          }
        />
        <VerticalMenuItem
          title="Active item"
          href="#"
          active
          adornment={
            <Pill borderColor="#fff" fill size="S">
              29
            </Pill>
          }
        />
      </VerticalMenuItem>

      <VerticalMenuItem iconType="alert" title="Item 4" href="#" />

      <VerticalMenuItem iconType="bank" title="Item 5">
        <VerticalMenuItem title="ChildItem 1" href="#" />
        <VerticalMenuItem title="ChildItem 2" href="#" />
      </VerticalMenuItem>

      <VerticalMenuItem iconType="basket" title="Item 6" href="#" />

      <VerticalMenuItem
        mt="auto"
        iconType="calendar"
        title="Item 7 - More text to wrap the whole title. More text to wrap the whole title. More text to wrap the whole title. More text to wrap the whole title. "
      >
        <VerticalMenuItem title="ChildItem 1" href="#" />
        <VerticalMenuItem title="ChildItem 2" href="#" />
      </VerticalMenuItem>
    </>
  );

  if (fullscreenViewBreakPoint) {
    return (
      <>
        <VerticalMenuTrigger onClick={() => setIsMenuOpen(!isMenuOpen)}>
          Menu
        </VerticalMenuTrigger>
        <VerticalMenuFullScreen
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          aria-label="Full-screen vertical menu"
        >
          {menuItems}
        </VerticalMenuFullScreen>
      </>
    );
  }

  return (
    <VerticalMenu aria-label="Full-screen vertical menu">
      {menuItems}
    </VerticalMenu>
  );
};
FullScreen.storyName = "Full Screen";

export const Collapsed: Story = () => {
  const [collapsed, setCollapsed] = useState(true);
  const [current, setCurrent] = useState("/completed");
  const go =
    (href: string) =>
    (e: VerticalMenuItemClickEvent): void => {
      e.preventDefault();
      setCurrent(href);
    };
  const link = (title: string, href: string, iconType?: IconType) => (
    <VerticalMenuItem
      title={title}
      href={href}
      iconType={iconType}
      active={current === href}
      ariaCurrent={current === href ? "page" : undefined}
      onClick={go(href)}
    />
  );

  return (
    <Box height="640px" display="flex">
      <VerticalMenu
        aria-label="Collapsible navigation"
        collapsed={collapsed}
        width="260px"
      >
        {link("Home", "/home", "home")}
        <VerticalMenuItem
          iconType="bullet_list"
          title="Transactions"
          defaultOpen
        >
          {link("Draft", "/draft")}
          {link("Completed", "/completed")}
        </VerticalMenuItem>
        <VerticalMenuItem iconType="credit_card" title="Get paid">
          {link("Payment links", "/payment-links")}
          {link("Invoices", "/invoices")}
        </VerticalMenuItem>
        {link("Customers", "/customers", "individual")}
        {link("Banking", "/banking", "bank")}
        {link("Reports", "/reports", "graph")}
        {link("Income tax", "/income-tax", "money_bag")}
        {link("Settings", "/settings", "settings")}
        <VerticalMenuItem
          mt="auto"
          iconType={collapsed ? "box_arrow_right" : "box_arrow_left"}
          title={collapsed ? "Expand" : "Collapse"}
          onClick={() => setCollapsed((state) => !state)}
        />
      </VerticalMenu>
    </Box>
  );
};
Collapsed.storyName = "Collapsed";
Collapsed.parameters = { chromatic: { disableSnapshot: false } };
