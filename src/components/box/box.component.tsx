import React from "react";
import {
  LayoutProps,
  FlexboxProps,
  PositionProps,
  GridProps,
} from "../../style/utils/style-prop-compat";
import { SpaceProps } from "../../style/utils/spacing";
import * as DesignTokens from "@sage/design-tokens/js/base/common";
import { type Gap } from "../../style/utils/box-gap";
import {
  filterStyledSystemMarginProps,
  filterStyledSystemPaddingProps,
  filterStyledSystemLayoutProps,
  filterStyledSystemFlexboxProps,
  filterStyledSystemGridProps,
} from "../../style/utils";
import StyledBox from "./box.style";
import tagComponent, { TagProps } from "../../__internal__/utils/helpers/tags";
import Logger from "../../__internal__/utils/logger";

export type OverflowWrap = "break-word" | "anywhere";
export type ScrollVariant = "light" | "dark";
export type BoxSizing = "content-box" | "border-box";

type DesignTokensType = keyof typeof DesignTokens;
type BoxShadowsType = Extract<DesignTokensType, `boxShadow${string}`>;
type BorderRadiusToken = Extract<DesignTokensType, `borderRadius${string}`>;

export type BorderRadiusType =
  | BorderRadiusToken
  | `${BorderRadiusToken} ${BorderRadiusToken}`
  | `${BorderRadiusToken} ${BorderRadiusToken} ${BorderRadiusToken}`
  | `${BorderRadiusToken} ${BorderRadiusToken} ${BorderRadiusToken} ${BorderRadiusToken}`;

export interface BoxProps
  extends FlexboxProps,
    Omit<GridProps, "gridGap" | "gridRowGap" | "gridColumnGap">,
    LayoutProps,
    Omit<PositionProps, "zIndex">,
    SpaceProps,
    TagProps {
  /** Set the element rendered by the Box component. Only `div` and `span` will be supported in the future. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  as?: keyof React.JSX.IntrinsicElements | React.ComponentType<any>;
  /** Set the ID attribute of the Box component */
  id?: string;
  /** Content to be rendered inside the Box component */
  children?: React.ReactNode;
  /**
   * Set the Role attribute of the Box component
   * @deprecated `Box` is intended for layout only and this prop will be removed after a grace period. Its behavior will be maintained until removal. Use a semantic HTML element or a Carbon component that provides the required semantics instead.
   */
  role?: string;
  /** String to set Box content break strategy. Note "anywhere" is not supported in Safari */
  overflowWrap?: OverflowWrap;
  /**
   * Scroll styling attribute
   * @deprecated This prop is marked for deprecation. Its behavior will be maintained until removal.
   */
  scrollVariant?: ScrollVariant;
  /** Set the box-sizing attribute of the Box component */
  boxSizing?: BoxSizing;
  /** Gap, an integer multiplier of the base spacing constant (8px) or any valid CSS string." */
  gap?: Gap;
  /** Column gap, an integer multiplier of the base spacing constant (8px) or any valid CSS string." */
  columnGap?: Gap;
  /** Row gap an integer multiplier of the base spacing constant (8px) or any valid CSS string." */
  rowGap?: Gap;
  /**
   * Design Token for Box Shadow. Note: please check that the box shadow design token you are using is compatible with the Box component.
   * @deprecated This prop is marked for deprecation. Its behavior will be maintained until removal.
   */
  boxShadow?: BoxShadowsType;
  /**
   * Design Token for Border Radius. Note: please check that the border radius design token you are using is compatible with the Box component.
   * @deprecated This prop is marked for deprecation. Its behavior will be maintained until removal.
   */
  borderRadius?: BorderRadiusType;
  /**
   * @private
   * @ignore
   * @internal
   * Sets className for component. INTERNAL USE ONLY. */
  className?: string;
  /**
   * Set the color attribute of the Box component
   * @deprecated This prop is marked for deprecation and will have a longer grace period before removal. Its behavior will be maintained until removal.
   */
  color?: string;
  /**
   * Set the bg attribute of the Box component
   * @deprecated This prop is marked for deprecation and will have a longer grace period before removal. Its behavior will be maintained until removal.
   */
  bg?: string;
  /**
   * Set the backgroundColor attribute of the Box component
   * @deprecated This prop is marked for deprecation and will have a longer grace period before removal. Its behavior will be maintained until removal.
   */
  backgroundColor?: string;
  /** Whether the component is hidden from view. In this state, the component will not be visible to users but will remain in the HTML document */
  hidden?: boolean;
  /**
   * Set the opacity attribute of the Box component
   * @deprecated This prop is marked for deprecation. Its behavior will be maintained until removal.
   */
  opacity?: string | number;
  /**
   * Set the container to be hidden from screen readers
   * @deprecated `Box` is intended for layout only and this prop will be removed after a grace period. Its behavior will be maintained until removal. Apply `aria-hidden` to a native HTML element instead.
   */
  "aria-hidden"?: "true" | "false";
  /**
   * Make the container an aria-live region
   * @deprecated `Box` is intended for layout only and this prop will be removed after a grace period. Its behavior will be maintained until removal. Apply `aria-live` to a native HTML element instead.
   */
  "aria-live"?: "off" | "assertive" | "polite";
  /** @private @internal @ignore */
  "data-component"?: string;
  /**
   * Set the tabIndex attribute of the Box component to control keyboard focus and tab order.
   * @deprecated This prop is marked for deprecation and will have a longer grace period before removal. Its behavior will be maintained until removal.
   * @private
   * @ignore
   */
  tabIndex?: number;
  /**
   * Indicates whether AT will announce all, or only parts of, the changed region
   * @deprecated `Box` is intended for layout only and this prop will be removed after a grace period. Its behavior will be maintained until removal. Apply `aria-atomic` to a native HTML element instead.
   */
  "aria-atomic"?: "true" | "false";
}

let deprecateUnsupportedAs = false;

export const Box = React.forwardRef<HTMLDivElement, BoxProps>(
  (
    {
      "data-component": dataComponent,
      tabIndex,
      as,
      id,
      role,
      overflowWrap,
      scrollVariant,
      boxSizing,
      gap,
      columnGap,
      rowGap,
      className,
      children,
      bg,
      backgroundColor,
      boxShadow,
      borderRadius,
      color,
      opacity,
      height,
      width,
      hidden,
      "aria-hidden": ariaHidden,
      "aria-live": ariaLive,
      "aria-atomic": ariaAtomic,
      ...rest
    }: BoxProps,
    ref,
  ) => {
    const isUnsupportedAs = as && as !== "div" && as !== "span";

    if (!deprecateUnsupportedAs && isUnsupportedAs) {
      deprecateUnsupportedAs = true;
      Logger.deprecate(
        `The value '${as}' for the 'as' prop is deprecated and will soon be removed. Please use 'div' or 'span' instead.`,
      );
    }

    let actualWidth = "";
    if (typeof width === "number") {
      actualWidth = width <= 1 ? `${(width * 100).toFixed(0)}%` : `${width}px`;
    } else if (typeof width === "string") {
      actualWidth = width;
    }

    let actualHeight = "";
    if (typeof height === "number") {
      actualHeight =
        height <= 1 ? `${(height * 100).toFixed(0)}%` : `${height}px`;
    } else if (typeof height === "string") {
      actualHeight = height;
    }

    const cssProps = {
      color,
      opacity,
      width: actualWidth,
      height: actualHeight,
    };

    return (
      <StyledBox
        as={as}
        id={id}
        role={role}
        overflowWrap={overflowWrap}
        scrollVariant={scrollVariant}
        boxSizing={boxSizing}
        gap={gap}
        columnGap={columnGap}
        rowGap={rowGap}
        className={className}
        ref={ref}
        bg={bg}
        backgroundColor={backgroundColor}
        boxShadow={boxShadow}
        $borderRadius={borderRadius}
        aria-hidden={ariaHidden}
        hidden={hidden}
        aria-live={ariaLive}
        aria-atomic={ariaAtomic}
        {...tagComponent(dataComponent, rest)}
        {...filterStyledSystemMarginProps(rest)}
        {...filterStyledSystemPaddingProps(rest)}
        {...filterStyledSystemFlexboxProps(rest)}
        {...filterStyledSystemGridProps(rest)}
        {...filterStyledSystemLayoutProps(rest)}
        cssProps={cssProps}
        tabIndex={tabIndex}
      >
        {children}
      </StyledBox>
    );
  },
);

Box.displayName = "Box";
export default Box;
