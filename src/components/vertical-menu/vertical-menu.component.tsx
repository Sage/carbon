import React from "react";
import tagComponent, { TagProps } from "../../__internal__/utils/helpers/tags";

import { StyledVerticalMenu, StyledList } from "./vertical-menu.style";
import { VerticalMenuProvider } from "./__internal__/vertical-menu.context";
import useMenuLabels from "./__internal__/use-menu-labels";

export interface VerticalMenuProps extends TagProps {
  /** An aria-label attribute for the menu */
  "aria-label"?: string;
  /** An aria-labelledby attribute for the menu */
  "aria-labelledby"?: string;
  /** Width of the menu */
  width?: string;
  /** Content of the menu - VerticalMenuItem */
  children: React.ReactNode;
  /** Height of the menu */
  height?: string;
  /**
   * Collapses the menu to an icon-only rail. Top-level items show only their
   * icon, with their title on hover and keyboard focus; a parent item opens
   * its children in a flyout beside the rail instead of expanding inline.
   */
  collapsed?: boolean;
  /** Width of the menu when `collapsed` */
  collapsedWidth?: string;
}

export const VerticalMenu = ({
  "aria-label": ariaLabel,
  "aria-labelledby": ariaLabelledBy,
  width = "322px",
  children,
  height = "100%",
  collapsed = false,
  collapsedWidth = "64px",
  ...rest
}: VerticalMenuProps) => {
  const labels = useMenuLabels(collapsed);
  return (
    <StyledVerticalMenu
      $width={collapsed ? collapsedWidth : width}
      $collapsed={collapsed}
      $height={height}
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      {...tagComponent("vertical-menu", rest)}
    >
      <StyledList>
        <VerticalMenuProvider
          value={{ isFullScreen: false, isCollapsed: collapsed, labels }}
        >
          {children}
        </VerticalMenuProvider>
      </StyledList>
    </StyledVerticalMenu>
  );
};

export default VerticalMenu;
