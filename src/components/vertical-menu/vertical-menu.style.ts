import styled, { css, keyframes } from "styled-components";
import { margin, padding, PaddingProps } from "styled-system";
import addFocusStyling from "../../style/utils/add-focus-styling";
import applyBaseTheme from "../../style/themes/apply-base-theme";
import StyledButton from "../button/__next__/button.style";
import Button from "../button/__next__";

import StyledIcon from "../icon/icon.style";
import Icon from "../icon";
import visuallyHidden from "../../style/utils/visually-hidden";

type StyledListProps = {
  level?: number;
  /** The parent item has an icon, so children line up with its title */
  $parentHasIcon?: boolean;
};

export const StyledListWrapper = styled.div`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: var(--global-size-none);
  padding: var(--global-space-comp-s);
`;

export const StyledList = styled.ul<StyledListProps>`
  display: flex;
  flex: 1;
  flex-direction: column;
  min-height: var(--global-size-none);
  list-style: none;
  margin: var(--global-space-none);
  padding-left: ${({ level, $parentHasIcon }) => {
    if (!level) return "var(--global-space-none)";
    // The parent icon's width plus its gap to the title.
    if ($parentHasIcon)
      return "calc(var(--global-size-2-xs) + var(--global-space-comp-m))";
    return "var(--global-space-comp-l)";
  }};
`;

export const StyledFullScreenList = styled(StyledList)`
  > li + li::before {
    content: "";
    display: block;
    border-top: var(--global-borderwidth-xs) solid var(--nav-primary-divider);
    margin: var(--global-space-comp-s) var(--global-space-comp-l);
  }
`;

export const StyledListItem = styled.li.attrs(applyBaseTheme)`
  ${margin}
`;

export const StyledTitle = styled.span<{ $screenReaderOnly?: boolean }>`
  margin: var(--global-space-none);
  z-index: 1;
  text-align: left;
  ${({ $screenReaderOnly }) => $screenReaderOnly && visuallyHidden}
`;

interface StyledVerticalMenuProps extends PaddingProps {
  active?: boolean;
  height: string;
  $isFullScreen?: boolean;
  level?: number;
  hasChildren?: boolean;
  /** A top-level item on the collapsed, icon-only rail */
  $collapsed?: boolean;
  /** A collapsed parent whose flyout is open */
  $open?: boolean;
  /** An item inside a collapsed parent's flyout */
  $inFlyout?: boolean;
}

export const StyledVerticalMenuItem = styled.div.attrs(
  applyBaseTheme,
)<StyledVerticalMenuProps>`
  min-height: ${({ height }) => height};
  width: 100%;
  display: flex;
  border: none;
  align-items: center;
  font: ${({ $isFullScreen }) =>
    $isFullScreen
      ? "var(--global-font-static-comp-medium-l)"
      : "var(--global-font-static-comp-medium-m)"};
  cursor: pointer;
  color: ${({ $isFullScreen, level, hasChildren }) =>
    $isFullScreen && level === 0 && hasChildren
      ? "var(--nav-primary-label-default-alt)"
      : "var(--nav-primary-label-default)"};
  position: relative;
  box-sizing: border-box;
  text-decoration: none;
  background-color: var(--nav-primary-bg-default);
  border-radius: var(--global-radius-container-m);

  padding: var(--global-space-comp-s) var(--global-space-comp-l);

  ${padding}

  &:hover {
    background-color: var(--nav-primary-bg-hover);
  }

  &:focus {
    ${addFocusStyling(true)}
  }

  &:active {
    background-color: var(--nav-primary-bg-active);
  }

  ${({ active }) =>
    active &&
    css`
      &:before {
        background: var(--nav-primary-bg-selected);
        border-radius: var(--global-radius-container-2-xs);
        content: "";
        height: var(--global-size-2-xs);
        left: 0px;
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: var(--global-size-5-xs);
        z-index: 0;
      }
    `}

  ${StyledIcon} {
    width: var(--global-size-2-xs);
    color: var(--nav-primary-label-default);
  }

  ${({ $collapsed }) =>
    $collapsed &&
    css`
      justify-content: center;
      padding-left: var(--global-space-none);
      padding-right: var(--global-space-none);
    `}

  ${({ $open }) =>
    $open &&
    css`
      &,
      &:hover {
        background-color: var(--nav-primary-bg-child-alt);
      }
    `}

  ${({ $inFlyout }) =>
    $inFlyout &&
    css`
      flex-shrink: 0;
      background-color: transparent;
      color: var(--nav-primary-label-default);

      &:hover {
        background-color: var(--nav-primary-bg-hover);
        color: var(--nav-primary-label-hover);
      }

      ${StyledTitle} {
        min-width: var(--global-size-none);
        overflow-wrap: anywhere;
      }
    `}
`;

/** The caret beside a collapsed parent's icon: it opens a flyout. */
export const StyledCollapsedCaret = styled.span`
  position: absolute;
  top: 50%;
  left: calc(50% + var(--global-space-comp-s));
  transform: translateY(-50%) scale(0.75);
  display: inline-flex;
  opacity: 0.75;
  z-index: 1;

  ${StyledIcon} {
    width: auto;
    color: var(--nav-primary-label-default);
  }
`;

const flyoutIn = keyframes`
  from {
    opacity: 0;
    transform: translateX(-6px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: none;
  }
`;

/** A collapsed parent's children, beside the rail. */
export const StyledFlyout = styled.div`
  background-color: var(--nav-primary-bg-child);
  border-radius: var(--global-radius-container-m);
  box-shadow: var(--global-depth-lvl2);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  /* Fixed so expanded sections wrap their labels instead of widening the panel. */
  width: 210px;
  padding: var(--global-space-comp-s);
  z-index: var(--carbon-zindex-popover);

  @media (prefers-reduced-motion: no-preference) {
    animation: ${flyoutIn} 200ms cubic-bezier(0.34, 1.3, 0.64, 1);
  }
`;

export const StyledFlyoutTitle = styled.span`
  display: block;
  padding: var(--global-space-comp-s) var(--global-space-comp-l);
  color: var(--nav-primary-label-default);
  font: var(--global-font-static-comp-medium-l);
  overflow-wrap: anywhere;
`;

/** A collapsed item's title, shown beside it on hover and keyboard focus. */
export const StyledCollapsedLabel = styled.span`
  position: relative;
  display: block;
  background-color: var(--container-standard-inverse-bg-default);
  border-radius: var(--global-radius-container-s);
  box-shadow: var(--global-depth-lvl1);
  color: var(--container-standard-inverse-txt-default);
  font: var(--global-font-static-comp-medium-xs);
  padding: var(--global-space-comp-xs) var(--global-space-comp-s);
  white-space: nowrap;
  z-index: var(--carbon-zindex-popover);

  /* Bridge the positioning gap so the pointer can reach the label. */
  &::after {
    content: "";
    position: absolute;
    right: 100%;
    top: 0;
    width: 12px;
    height: 100%;
  }

  &::before {
    content: "";
    position: absolute;
    right: 100%;
    top: 50%;
    transform: translateY(-50%);
    border-top: var(--global-size-5-xs) solid transparent;
    border-bottom: var(--global-size-5-xs) solid transparent;
    border-right: var(--global-size-5-xs) solid
      var(--container-standard-inverse-bg-default);
  }
`;

export const StyledAdornment = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex: 1;
`;

const iconSpacing = ({ $collapsed }: { $collapsed?: boolean }) =>
  $collapsed ? "var(--global-space-none)" : "var(--global-space-comp-m)";

export const StyledTitleIcon = styled(Icon)<{ $collapsed?: boolean }>`
  margin-right: ${iconSpacing};
  width: var(--global-size-2-xs);
  color: inherit;
`;

export const StyledCustomIconWrapper = styled.div<{ $collapsed?: boolean }>`
  margin-right: ${iconSpacing};
  width: var(--global-size-2-xs);
`;

export const StyledChevronIcon = styled(Icon)`
  margin-left: auto;
  padding-left: var(--global-space-comp-m);
  width: var(--global-size-2-xs);
  color: var(--nav-primary-label-default);
`;

export const StyledVerticalMenuCloseBar = styled.div`
  align-items: center;
  display: flex;
  justify-content: flex-end;
  height: var(--global-size-m);
  box-sizing: border-box;
  background-color: var(--nav-primary-bg-child);
  padding-right: var(--global-space-comp-l);

  ${StyledButton} {
    border: none;
    color: var(--nav-primary-label-default);

    &:active,
    &:hover {
      background-color: transparent;
    }
  }
`;

export const StyledCloseButton = styled(Button)`
  border: none;
  border-radius: var(--global-radius-none);

  && [data-component="icon"]:not([data-color]) {
    color: var(--nav-primary-label-default);
  }

  &&:hover,
  &&:active {
    background-color: var(--nav-primary-bg-child);
    border-color: transparent;
  }

  &&:hover [data-component="icon"]:not([data-color]),
  &&:active [data-component="icon"]:not([data-color]) {
    color: var(--nav-primary-label-default);
  }
`;

export const StyledVerticalMenu = styled.nav<{
  $height: string;
  $width: string;
  $collapsed?: boolean;
}>`
  background-color: var(--nav-primary-bg-default);
  box-sizing: border-box;
  display: flex;
  height: ${({ $height }) => $height};
  overflow: auto;
  padding: var(--global-space-comp-s);
  width: ${({ $width }) => $width};
  overflow-x: hidden;

  ${({ $collapsed }) =>
    $collapsed &&
    css`
      scrollbar-width: none;
    `}

  @media (prefers-reduced-motion: no-preference) {
    transition: width 300ms cubic-bezier(0.34, 1.3, 0.64, 1);
  }
`;

interface FullScreenProps {
  isOpen: boolean;
  prefersReducedMotion?: boolean;
}

export const StyledVerticalMenuFullScreen = styled.nav<FullScreenProps>`
  display: flex;
  flex-direction: column;
  position: fixed;
  top: 0;
  bottom: 0;
  height: 100vh;
  width: 100%;
  outline: none;
  padding: var(--global-space-none);
  overflow: auto;
  background-color: var(--nav-primary-bg-default);
  box-sizing: border-box;
  z-index: var(--carbon-zindex-full-screen-modal);

  ${({ prefersReducedMotion }) =>
    !prefersReducedMotion &&
    css`
      transition: all 0.3s ease;
    `}

  ${({ isOpen }) =>
    isOpen &&
    css`
      visibility: visible;
      transform: translateX(0);
    `}

  ${({ isOpen }) =>
    !isOpen &&
    css`
      transform: translateX(-100%);
      visibility: hidden;
    `}
`;
