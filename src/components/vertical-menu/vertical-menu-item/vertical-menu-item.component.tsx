import React, { ReactNode, useState, useContext } from "react";
import { offset, shift, size } from "@floating-ui/dom";
import { PaddingProps, MarginProps } from "styled-system";
import tagComponent, {
  TagProps,
} from "../../../__internal__/utils/helpers/tags";

import {
  filterStyledSystemPaddingProps,
  filterStyledSystemMarginProps,
} from "../../../style/utils";
import Icon, { IconType } from "../../icon";
import Popover from "../../../__internal__/popover";
import {
  StyledVerticalMenuItem,
  StyledTitle,
  StyledAdornment,
  StyledList,
  StyledChevronIcon,
  StyledTitleIcon,
  StyledCustomIconWrapper,
  StyledListItem,
  StyledCollapsedCaret,
  StyledFlyout,
  StyledFlyoutTitle,
  StyledCollapsedLabel,
} from "../vertical-menu.style";
import MenuItemContext from "./__internal__/menu-item.context";
import useVerticalMenuFlyout from "./__internal__/use-vertical-menu-flyout";
import {
  useVerticalMenuContext,
  VerticalMenuProvider,
} from "../__internal__/vertical-menu.context";

// The rail's 8px padding plus the label's 4px arrow, so the arrow touches the rail.
const LABEL_MIDDLEWARE = [offset(12), shift()];
const FLYOUT_EDGE_PADDING = 8;
// The rail's 8px padding plus an 8px gap, measured from the item.
const FLYOUT_RAIL_GAP = 16;
const FLYOUT_MIDDLEWARE = [
  offset({ mainAxis: FLYOUT_RAIL_GAP, crossAxis: -44 }),
  shift({ padding: FLYOUT_EDGE_PADDING }),
  // A flyout taller than the viewport scrolls rather than running off screen.
  size({
    padding: FLYOUT_EDGE_PADDING,
    apply({ availableHeight, elements }) {
      elements.floating.style.maxHeight = `${Math.max(0, availableHeight)}px`;
    },
  }),
];

/** Hidden children are unmounted, so active callbacks use their default open state. */
const hasActiveDescendant = (children: ReactNode): boolean =>
  React.Children.toArray(children).some(
    (child) =>
      React.isValidElement<{
        active?: boolean | ((isOpen: boolean) => boolean);
        defaultOpen?: boolean;
        children?: ReactNode;
      }>(child) &&
      ((typeof child.props.active === "function"
        ? child.props.active(child.props.defaultOpen ?? false)
        : child.props.active === true) ||
        hasActiveDescendant(child.props.children)),
  );

type AriaCurrent = React.HTMLAttributes<HTMLElement>["aria-current"];

export type VerticalMenuItemClickEvent =
  | React.MouseEvent<HTMLButtonElement | HTMLAnchorElement>
  | React.KeyboardEvent<HTMLButtonElement | HTMLAnchorElement>;

export interface VerticalMenuItemProps<T = React.ElementType>
  extends PaddingProps,
    MarginProps,
    TagProps {
  /** Children of the menu item - another level of VerticalMenuItems */
  children?: React.ReactNode;
  /** Custom icon to be displayed. Takes precedence over `iconType` if both are specified. */
  customIcon?: ReactNode;
  /** Default open state of the component */
  defaultOpen?: boolean;
  /** Title of the menu item */
  title: string;
  /** Adornment of the menu item meant to be rendered on the right side */
  adornment?: React.ReactNode | ((isOpen: boolean) => React.ReactNode);
  /** The Carbon icon to be displayed. Defers to `customIcon` if both are defined. */
  iconType?: IconType;
  /** Whether the menu item is active or not */
  active?: boolean | ((isOpen: boolean) => boolean);
  /** Height of the menu item */
  height?: string;
  /**  Href, when passed the menu item will be rendered as an anchor tag */
  href?: string;
  /** A custom click handler to run when the menu item is clicked */
  onClick?: (event: VerticalMenuItemClickEvent) => void;
  /**
   * Optional component to render instead of the default div, useful for rendering router link components.
   * Custom components do not receive the menu's click handler or toggle child menus.
   * When collapsed, they do not show a flyout arrow. The `href` prop takes precedence over `component`.
   */
  component?: T;
  /** Marks the element as the current item within a navigation context. */
  ariaCurrent?: AriaCurrent;
}

type InferredComponentProps<T extends React.ElementType> = Omit<
  React.ComponentProps<T>,
  keyof VerticalMenuItemProps<T>
>;

export const VerticalMenuItem = <T,>({
  defaultOpen = false,
  title,
  iconType,
  adornment,
  children,
  customIcon,
  component,
  active,
  height = "var(--global-size-m)",
  href,
  onClick,
  ariaCurrent,
  ...rest
}: T extends React.ElementType
  ? InferredComponentProps<T> & VerticalMenuItemProps<T>
  : VerticalMenuItemProps) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const { level } = useContext(MenuItemContext);
  const { isFullScreen, isCollapsed, isInFlyout, labels } =
    useVerticalMenuContext();

  // On the collapsed rail a top-level item is icon-only: its title shows
  // beside it on hover and keyboard focus, and a parent opens its children
  // in a flyout instead of expanding inline.
  const collapsed = !!isCollapsed && level === 0 && !isFullScreen;
  const {
    itemElement,
    setListItemRef,
    flyoutRef,
    flyoutId,
    isFlyoutOpen,
    showLabel,
    toggleFlyout,
    labelHandlers,
    handleLabelMouseLeave,
    handleFlyoutKeyDown,
    handleFlyoutClick,
  } = useVerticalMenuFlyout({ collapsed, labels });

  const handleOnClick = (e: VerticalMenuItemClickEvent) => {
    if (collapsed && children) {
      toggleFlyout(e);
    } else {
      setIsOpen((state) => !state);
    }

    onClick?.(e);
  };

  const renderAdornment = () =>
    typeof adornment === "function" ? adornment(isOpen) : adornment;

  // A parent shows its active child's marker while that child is hidden: a
  // closed accordion, or a collapsed parent whose flyout is closed.
  const areChildrenHidden = collapsed
    ? !isFlyoutOpen
    : !isOpen && !isFullScreen;
  const shouldDisplayActiveState =
    (typeof active === "function" ? active(isOpen) : active) ||
    (!!children && areChildrenHidden && hasActiveDescendant(children));

  const itemProps = {
    ...(href && {
      as: "a",
      href,
    }),
    ...(!href &&
      component && {
        as: component,
        tabIndex: 0,
      }),
    ...(!href &&
      !component &&
      (children || onClick) && {
        as: "button",
        type: "button",
        "aria-expanded": collapsed && children ? isFlyoutOpen : isOpen,
        ...(collapsed &&
          children &&
          isFlyoutOpen && { "aria-controls": flyoutId }),
      }),
    ...((href || !component) && {
      onClick: handleOnClick,
    }),
    "aria-current": ariaCurrent,
    ...(collapsed && { "aria-label": title }),
    ...rest,
  };

  return (
    <StyledListItem
      {...filterStyledSystemMarginProps(rest)}
      {...labelHandlers}
      ref={setListItemRef}
    >
      <StyledVerticalMenuItem
        height={height}
        active={shouldDisplayActiveState}
        $isFullScreen={isFullScreen}
        level={level}
        $collapsed={collapsed}
        $open={collapsed && isFlyoutOpen}
        $inFlyout={isInFlyout}
        {...itemProps}
        {...filterStyledSystemPaddingProps(rest)}
        {...tagComponent("vertical-menu-item", rest)}
        hasChildren={!!children}
      >
        {(iconType || customIcon) &&
          (customIcon ? (
            <StyledCustomIconWrapper
              $collapsed={collapsed}
              aria-hidden={collapsed || undefined}
            >
              {customIcon}
            </StyledCustomIconWrapper>
          ) : (
            iconType && (
              <StyledTitleIcon
                type={iconType}
                $collapsed={collapsed}
                aria-hidden={collapsed || undefined}
              />
            )
          ))}

        {!collapsed && <StyledTitle>{title}</StyledTitle>}
        {collapsed && component && !href && (
          <StyledTitle $screenReaderOnly>{title}</StyledTitle>
        )}

        {adornment && !collapsed && (
          <StyledAdornment>{renderAdornment()}</StyledAdornment>
        )}

        {children && !isFullScreen && !collapsed && (
          <StyledChevronIcon
            type={isOpen ? "chevron_up_thick" : "chevron_down_thick"}
          />
        )}

        {children && collapsed && (href || !component) && (
          <StyledCollapsedCaret aria-hidden="true">
            <Icon type="caret_right" size="small" />
          </StyledCollapsedCaret>
        )}
      </StyledVerticalMenuItem>

      {collapsed && showLabel && !isFlyoutOpen && (
        <Popover
          reference={itemElement}
          placement="right"
          middleware={LABEL_MIDDLEWARE}
        >
          <StyledCollapsedLabel
            onMouseLeave={handleLabelMouseLeave}
            aria-hidden="true"
            data-role="vertical-menu-item-label"
          >
            {title}
          </StyledCollapsedLabel>
        </Popover>
      )}

      {collapsed && children && isFlyoutOpen && (
        <Popover
          reference={itemElement}
          placement="right-start"
          middleware={FLYOUT_MIDDLEWARE}
        >
          <StyledFlyout
            ref={flyoutRef}
            tabIndex={-1}
            id={flyoutId}
            role="group"
            aria-label={title}
            data-role="vertical-menu-flyout"
            onKeyDown={handleFlyoutKeyDown}
            onClick={handleFlyoutClick}
          >
            <StyledFlyoutTitle aria-hidden="true">{title}</StyledFlyoutTitle>
            <VerticalMenuProvider
              value={{
                isFullScreen: false,
                isCollapsed: false,
                isInFlyout: true,
              }}
            >
              <MenuItemContext.Provider value={{ level: level + 1 }}>
                <StyledList>{children}</StyledList>
              </MenuItemContext.Provider>
            </VerticalMenuProvider>
          </StyledFlyout>
        </Popover>
      )}

      {(isOpen || isFullScreen) && !collapsed && (
        <MenuItemContext.Provider value={{ level: level + 1 }}>
          <StyledList
            level={level + 1}
            $parentHasIcon={!!(iconType || customIcon)}
          >
            {children}
          </StyledList>
        </MenuItemContext.Provider>
      )}
    </StyledListItem>
  );
};

export default VerticalMenuItem;
