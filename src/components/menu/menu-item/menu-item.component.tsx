import React, {
  useEffect,
  useContext,
  useState,
  useLayoutEffect,
  forwardRef,
  useImperativeHandle,
} from "react";
import {
  FlexboxProps,
  LayoutProps,
  MaxWidthProps,
  PaddingProps,
} from "styled-system";
import invariant from "invariant";

import { defaultFocusableSelectors as focusableSelectors } from "../../../__internal__/focus-trap/focus-trap-utils";
import { filterStyledSystemPaddingProps } from "../../../style/utils";
import {
  StyledMenuItem,
  StyledMenuItemWrapper,
  StyledMenuItemContent,
} from "./menu-item.style";
import Events from "../../../__internal__/utils/helpers/events";
import { useStrictMenuContext } from "../__internal__/strict-menu.context";
import Submenu from "../__internal__/submenu/submenu.component";
import SubmenuContext, {
  SubmenuContextProps,
} from "../__internal__/submenu/submenu.context";
import useIdPolyfill from "../../../hooks/__internal__/useIdPolyfill";
import useStableCallback from "../../../hooks/__internal__/useStableCallback/useStableCallback";
import Icon, { IconType } from "../../icon";
import { TagProps } from "../../../__internal__/utils/helpers/tags";
import MenuItemVariantContext from "../__internal__/menu-item-variant.context";

export type VariantType = "default" | "alternate";

type AriaCurrent = Pick<
  React.HTMLAttributes<HTMLElement>,
  "aria-current"
>["aria-current"];
interface MenuItemBaseProps
  extends TagProps,
    Pick<LayoutProps, "width" | "maxWidth" | "minWidth">,
    FlexboxProps,
    PaddingProps {
  /** onClick handler */
  onClick?: (
    event:
      | React.MouseEvent<HTMLAnchorElement>
      | React.MouseEvent<HTMLButtonElement>,
  ) => void;
  /** Defines which direction the submenu will hang eg. left/right */
  submenuDirection?: string;
  /** Is the menu item the currently selected item. */
  selected?: boolean;
  /** A title for the menu item that has a submenu. */
  submenu?: React.ReactNode;
  /** The href to use for the menu item. */
  href?: string;
  /** onKeyDown handler */
  onKeyDown?: (
    event:
      | React.KeyboardEvent<HTMLAnchorElement>
      | React.KeyboardEvent<HTMLButtonElement>,
  ) => void;
  /** The target to use for the menu item. */
  target?: string;
  /** The rel attribute to be used for the underlying <a> tag */
  rel?: string;
  /** Set the variant of the MenuItem  */
  variant?: VariantType;
  /** Flag to display the dropdown arrow when an item has a submenu */
  showDropdownArrow?: boolean;
  /** If no text is provided an ariaLabel should be given to facilitate accessibility. */
  ariaLabel?: string;
  /** Marks the element as the current item within a navigation context. */
  ariaCurrent?: AriaCurrent;
  /** Callback triggered when submenu opens. Only valid with submenu prop */
  onSubmenuOpen?: () => void;
  /** Callback triggered when submenu closes. Only valid with submenu prop */
  onSubmenuClose?: () => void;
  /** When set the submenu opens by click instead of hover */
  clickToOpen?: boolean;
  /**
   * Sets the maxWidth of the MenuItem, setting this on a non-submenu
   * item will truncate any text/content that may overflow
   * */
  maxWidth?: MaxWidthProps["maxWidth"];
  /**
   * @private @ignore @internal
   * Renders MenuItem as a div element
   * */
  as?: "div";
  /**
   * Sets the maximum width for the item's submenu when it is opened.
   * This prop is only applicable if the item has a submenu.
   * Overrides the maximum width of any items within the submenu.
   * Accepts any valid CSS width value (e.g. "200px", "50%").
   * */
  submenuMaxWidth?: string;
  /**
   * Sets a minimum width for the item's submenu when it is opened.
   * Accepts any valid CSS width value (e.g. "200px", "50%").
   * This prop is only applicable if the item has a submenu.
   * */
  submenuMinWidth?: string;
  /** Animates a top-level item's entrance on mount. Respects reduced motion. */
  animateIn?: boolean;
}

export interface MenuWithChildren extends MenuItemBaseProps {
  children?: React.ReactNode;
  /**
   * @deprecated Please pass any desired icons as children instead.
   * Either prop `icon` must be defined or this node must have children.
   */
  icon?: IconType;
}

export interface MenuWithIcon extends MenuItemBaseProps {
  /**
   * @deprecated Please pass any desired icons as children instead.
   * Either prop `icon` must be defined or this node must have children.
   */
  icon: IconType;
  children?: React.ReactNode;
}

export type MenuItemHandle = {
  /** Programmatically focus the MenuItem. */
  focus: () => void;
} | null;

export const MenuItem = forwardRef<
  MenuItemHandle,
  MenuWithChildren | MenuWithIcon
>(
  (
    {
      submenu,
      submenuMaxWidth,
      submenuMinWidth,
      animateIn = false,
      children,
      href,
      onClick,
      target,
      submenuDirection = "right",
      icon,
      selected,
      onKeyDown,
      variant = "default",
      showDropdownArrow = true,
      ariaLabel,
      ariaCurrent,
      clickToOpen,
      maxWidth,
      onSubmenuOpen,
      onSubmenuClose,
      rel,
      as,
      "data-element": dataElement,
      "data-role": dataRole,
      ...rest
    },
    forwardedRef,
  ) => {
    invariant(
      icon || children,
      "Either prop `icon` must be defined or this node must have `children`.",
    );

    invariant(
      children ||
        ariaLabel ||
        submenu ||
        (typeof submenu === "string" && submenu.length),
      "If no text or node is provided via the `submenu` prop, an `ariaLabel` should be given to facilitate accessibility.",
    );

    invariant(
      typeof submenu === "boolean" ||
        submenu === undefined ||
        React.isValidElement(submenu) ||
        (children && typeof submenu === "string" && submenu.length),
      "You should not pass `children` when `submenu` is an empty string",
    );

    const menuItemId = useIdPolyfill();
    const [isSubmenuOpen, setIsSubmenuOpen] = useState(false);
    
    const handleSubmenuOpen = useStableCallback(() => {
      setIsSubmenuOpen(true);
      onSubmenuOpen?.();
    });

    const handleSubmenuClose = useStableCallback(() => {
      setIsSubmenuOpen(false);
      onSubmenuClose?.();
    });

    const {
      inFullscreenView,
      registerItem,
      unregisterItem,
      focusId,
      updateFocusId,
      menuVariant,
    } = useStrictMenuContext();

    const submenuContext = useContext<SubmenuContextProps>(SubmenuContext);
    const isInSubmenu = Object.keys(submenuContext).length > 0;
    const shouldAnimateIn = animateIn && !isInSubmenu && !inFullscreenView;
    const {
      submenuFocusId,
      updateFocusId: updateSubmenuFocusId,
      handleKeyDown: handleSubmenuKeyDown,
      submenuMaxWidth: contextSubmenuMaxWidth,
      closeSubmenu: closeParentSubmenu,
    } = submenuContext;
    const { menuItemVariant: contextVariant } = useContext(
      MenuItemVariantContext,
    );

    const focusFromMenu = focusId === menuItemId;
    const focusFromSubmenu = submenuFocusId
      ? submenuFocusId === menuItemId
      : undefined;

    const [ref, setRef] = useState<HTMLAnchorElement | null>(null);
    const [firstFocusableChild, setFirstFocusableChild] =
      useState<HTMLElement | null>(null);

    useLayoutEffect(() => {
      const firstFocusable =
        ref?.querySelector<HTMLElement>(focusableSelectors) ?? null;
      if (firstFocusable !== firstFocusableChild) {
        setFirstFocusableChild(firstFocusable);
      }
    }, [firstFocusableChild, ref]);

    useEffect(() => {
      const id = menuItemId;

      /* istanbul ignore else */
      if (registerItem) {
        registerItem(id);
      }

      return () => {
        /* istanbul ignore else */
        if (unregisterItem) {
          unregisterItem(id);
        }
      };
    }, [registerItem, unregisterItem]);

    useEffect(() => {
      if ((focusFromMenu && !focusFromSubmenu) || focusFromSubmenu) {
        if (firstFocusableChild) {
          firstFocusableChild.focus();
          return;
        }

        ref?.focus();
      }
    }, [firstFocusableChild, focusFromMenu, focusFromSubmenu, ref]);

    useImperativeHandle<MenuItemHandle, MenuItemHandle>(
      forwardedRef,
      () => ({
        focus() {
          ref?.focus();
        },
      }),
      [ref],
    );

    const handleFocus = (
      event: React.FocusEvent<HTMLDivElement | HTMLLIElement>,
    ) => {
      if (isInSubmenu) {
        event.stopPropagation();
        updateSubmenuFocusId?.(menuItemId);
      } else {
        updateFocusId?.(menuItemId);
      }
    };

    const handleKeyDown = (
      event:
        | React.KeyboardEvent<HTMLAnchorElement>
        | React.KeyboardEvent<HTMLButtonElement>,
    ) => {
      onKeyDown?.(event);

      if (Events.isEscKey(event)) {
        ref?.focus();
      }

      handleSubmenuKeyDown?.(event);
    };

    const handleClick = (
      event:
        | React.MouseEvent<HTMLAnchorElement>
        | React.MouseEvent<HTMLButtonElement>,
    ) => {
      onClick?.(event);
      closeParentSubmenu?.();
    };

    const elementProps = {
      className: href || onClick ? "carbon-menu-item--has-link" : "",
      href: firstFocusableChild ? undefined : href,
      onClick:
        !firstFocusableChild && (href || onClick) ? handleClick : undefined,
      target,
      rel,
      onKeyDown: !inFullscreenView ? handleKeyDown : undefined,
      ref: setRef,
    };

    const getTitle = (title: React.ReactNode) =>
      maxWidth && typeof title === "string" ? title : undefined;

    const itemMaxWidth = !inFullscreenView ? maxWidth : undefined;
    const asPassiveItem = !(onClick || href || firstFocusableChild);

    if (submenu) {
      const submenuTitle = (
        <>
          <StyledMenuItemContent $hasMaxWidth={!!itemMaxWidth}>
            {icon && <Icon type={icon} />}
            {submenu}
          </StyledMenuItemContent>
          {showDropdownArrow && !inFullscreenView && (
            <Icon ml="4px" type="dropdown" />
          )}
        </>
      );

      return (
        <StyledMenuItem
          data-component="menu-item"
          data-element={dataElement}
          data-role={dataRole}
          title={getTitle(submenu)}
          $maxWidth={itemMaxWidth}
          {...rest}
          $inFullscreenView={inFullscreenView}
          $menuVariant={menuVariant}
          $isSubmenuOpen={isSubmenuOpen}
          id={menuItemId}
          as={as}
          onFocus={handleFocus}
        >
          <Submenu
            animateIn={shouldAnimateIn}
            title={submenuTitle}
            submenuDirection={submenuDirection}
            clickToOpen={clickToOpen}
            maxWidth={maxWidth}
            asPassiveItem={asPassiveItem}
            aria-label={ariaLabel}
            onSubmenuOpen={handleSubmenuOpen}
            onSubmenuClose={handleSubmenuClose}
            submenuMaxWidth={submenuMaxWidth}
            submenuMinWidth={submenuMinWidth}
            selected={selected}
            {...elementProps}
            variant={variant}
            {...rest}
          >
            {children}
          </Submenu>
        </StyledMenuItem>
      );
    }

    const paddingProps = filterStyledSystemPaddingProps(rest);
    const hasInput = !!ref?.querySelector<HTMLElement>(
      "[data-element='input']",
    );

    return (
      <StyledMenuItem
        data-component="menu-item"
        data-element={dataElement}
        data-role={dataRole}
        $inSubmenu={isInSubmenu}
        title={getTitle(children)}
        $maxWidth={itemMaxWidth}
        {...rest}
        $inFullscreenView={inFullscreenView}
        $menuVariant={menuVariant}
        id={menuItemId}
        as={as}
        onFocus={handleFocus}
      >
        <StyledMenuItemWrapper
          $animateIn={shouldAnimateIn}
          as={onClick && !href ? "button" : "a"}
          $menuVariant={menuVariant}
          data-element="menu-item-wrapper"
          data-role="menu-item-wrapper"
          {...elementProps}
          $menuItemVariant={contextVariant || variant}
          aria-label={ariaLabel}
          aria-current={ariaCurrent}
          $maxWidth={itemMaxWidth}
          $submenuMaxWidth={contextSubmenuMaxWidth}
          $inFullscreenView={inFullscreenView}
          $asPassiveItem={asPassiveItem}
          {...paddingProps}
          $asDiv={hasInput || as === "div"}
          $inSubmenu={isInSubmenu}
          $selected={selected}
        >
          <StyledMenuItemContent $hasMaxWidth={!!itemMaxWidth}>
            {icon && <Icon type={icon} />}
            {children}
          </StyledMenuItemContent>
        </StyledMenuItemWrapper>
      </StyledMenuItem>
    );
  },
);

export default MenuItem;
