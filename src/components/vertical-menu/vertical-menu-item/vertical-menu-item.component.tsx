import React, {
  ReactNode,
  useState,
  useContext,
  useRef,
  useEffect,
  useMemo,
} from "react";
import { flip, offset, shift, size } from "@floating-ui/dom";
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
import guid from "../../../__internal__/utils/helpers/guid";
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
import {
  useVerticalMenuContext,
  VerticalMenuProvider,
} from "../__internal__/vertical-menu.context";

// The rail's 8px padding plus the label's 4px arrow, so the arrow touches the rail.
const LABEL_MIDDLEWARE = [offset(12), flip(), shift()];
const FLYOUT_EDGE_PADDING = 8;
// The rail's 8px padding plus an 8px gap, measured from the item.
const FLYOUT_RAIL_GAP = 16;
const FLYOUT_MIDDLEWARE = [
  offset({ mainAxis: FLYOUT_RAIL_GAP, crossAxis: -44 }),
  flip(),
  shift({ padding: FLYOUT_EDGE_PADDING }),
  // A flyout taller than the viewport scrolls rather than running off screen.
  size({
    padding: FLYOUT_EDGE_PADDING,
    apply({ availableHeight, elements }) {
      elements.floating.style.maxHeight = `${Math.max(0, availableHeight)}px`;
    },
  }),
];

/** Whether any child item (at any depth) is marked active. */
const hasActiveDescendant = (children: ReactNode): boolean =>
  React.Children.toArray(children).some(
    (child) =>
      React.isValidElement<{ active?: unknown; children?: ReactNode }>(child) &&
      (child.props.active === true ||
        hasActiveDescendant(child.props.children)),
  );

type AriaCurrent = Pick<
  React.HTMLAttributes<HTMLElement>,
  "aria-current"
>["aria-current"];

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
  /** Optional component to render instead of the default div, useful for rendering router link components */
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
  const { isFullScreen, isCollapsed, isInFlyout } = useVerticalMenuContext();

  // On the collapsed rail a top-level item is icon-only: its title shows
  // beside it on hover and keyboard focus, and a parent opens its children
  // in a flyout instead of expanding inline.
  const collapsed = !!isCollapsed && level === 0 && !isFullScreen;
  const [itemElement, setItemElement] = useState<HTMLElement | null>(null);
  const flyoutRef = useRef<HTMLDivElement>(null);
  const flyoutId = useMemo(() => guid(), []);
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false);
  const [showLabel, setShowLabel] = useState(false);
  const focusFirstChild = useRef(false);

  useEffect(() => {
    if (!collapsed) {
      setIsFlyoutOpen(false);
      setShowLabel(false);
    }
  }, [collapsed]);

  const flyoutItems = (flyout: HTMLElement) =>
    Array.from(
      flyout.querySelectorAll<HTMLElement>(
        '[data-component="vertical-menu-item"]',
      ),
    );

  useEffect(() => {
    if (!isFlyoutOpen) return undefined;
    if (focusFirstChild.current) {
      focusFirstChild.current = false;
      // The Popover renders synchronously in the browser, so the flyout is mounted.
      flyoutItems(flyoutRef.current as HTMLElement)[0]?.focus();
    }
    const handlePointer = (e: MouseEvent) => {
      const target = e.target as Node;
      if (
        !itemElement?.contains(target) &&
        !flyoutRef.current?.contains(target)
      ) {
        setIsFlyoutOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setIsFlyoutOpen(false);
      itemElement?.focus();
    };
    document.addEventListener("mousedown", handlePointer);
    document.addEventListener("keydown", handleKey);
    return () => {
      document.removeEventListener("mousedown", handlePointer);
      document.removeEventListener("keydown", handleKey);
    };
  }, [isFlyoutOpen, itemElement]);

  const handleOnClick = (e: VerticalMenuItemClickEvent) => {
    if (collapsed && children) {
      // A keyboard click (detail 0) moves focus into the flyout it opens.
      focusFirstChild.current = !isFlyoutOpen && e.detail === 0;
      setShowLabel(false);
      setIsFlyoutOpen((state) => !state);
    } else {
      setIsOpen((state) => !state);
    }
    if (onClick) {
      onClick(e);
    }
  };

  // The flyout is portalled, so Tab cycles through its items rather than
  // leaving for the end of the page.
  const handleFlyoutKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key !== "Tab") return;
    const items = flyoutItems(e.currentTarget);
    if (!items.length) return;
    const at = items.indexOf(document.activeElement as HTMLElement);
    e.preventDefault();
    const next = e.shiftKey
      ? at <= 0
        ? items.length - 1
        : at - 1
      : at === items.length - 1
        ? 0
        : at + 1;
    items[next].focus();
  };

  const labelHandlers = collapsed
    ? {
        onMouseEnter: () => setShowLabel(true),
        onMouseLeave: () => setShowLabel(false),
        onFocus: (e: React.FocusEvent<HTMLElement>) =>
          setShowLabel(e.currentTarget.matches(":focus-visible")),
        onBlur: () => setShowLabel(false),
      }
    : {};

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
    ...labelHandlers,
    ...rest,
  };

  return (
    <StyledListItem {...filterStyledSystemMarginProps(rest)}>
      <StyledVerticalMenuItem
        // Only the collapsed rail positions a label or flyout against the
        // item, so only it needs the ref (a custom `component` may not take one).
        ref={collapsed ? setItemElement : undefined}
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
            <StyledCustomIconWrapper $collapsed={collapsed}>
              {customIcon}
            </StyledCustomIconWrapper>
          ) : (
            iconType && (
              <StyledTitleIcon type={iconType} $collapsed={collapsed} />
            )
          ))}

        {!collapsed && <StyledTitle>{title}</StyledTitle>}

        {adornment && !collapsed && (
          <StyledAdornment>{renderAdornment()}</StyledAdornment>
        )}

        {children && !isFullScreen && !collapsed && (
          <StyledChevronIcon
            type={isOpen ? "chevron_up_thick" : "chevron_down_thick"}
          />
        )}

        {children && collapsed && (
          <StyledCollapsedCaret aria-hidden="true">
            <Icon type="caret_right" fontSize="small" />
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
            id={flyoutId}
            role="group"
            aria-label={title}
            data-role="vertical-menu-flyout"
            onKeyDown={handleFlyoutKeyDown}
            onClick={(e) => {
              if ((e.target as HTMLElement).closest("a")) {
                setIsFlyoutOpen(false);
              }
            }}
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
