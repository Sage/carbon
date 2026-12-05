import React, { useContext } from "react";
import styled, { css } from "styled-components";
import { PopoverMenuContext, PopoverMenuContextProps } from "../../contexts";
import Icon from "../../../../components/icon";

const StyledMenuItemLeading = styled.span`
  display: flex;
  grid-row: 1;
`;

const StyledSelectedIconWrapper = styled.span<{
  $hasIcon: boolean;
  $size: PopoverMenuContextProps["size"];
}>`
  ${({ $hasIcon }) => `
    padding: 0 var(--global-space-comp-2-xs);
    visibility: ${$hasIcon ? "inherit" : "hidden"};
  `}

  ${({ $size }) =>
    $size === "medium" &&
    css`
      /* Medium renders a 16px tick centred within a 20px box */
      [data-role="selected-icon"] {
        width: var(--global-size-2-xs);
        height: var(--global-size-2-xs);
      }
    `}
`;

const MenuItemLeading = ({
  children,
  selectedIcon = false,
}: {
  children?: React.ReactNode;
  selectedIcon?: boolean;
}) => {
  const { isButtonMenu, size } = useContext(PopoverMenuContext);
  return (
    <StyledMenuItemLeading className="menu-item-leading" data-element="leading">
      {!isButtonMenu && (
        <StyledSelectedIconWrapper
          data-role="selected-icon-wrapper"
          $hasIcon={selectedIcon}
          $size={size}
        >
          {/* Selection is exposed via aria-selected on the option, so the tick is decorative. */}
          <Icon
            type="tick_thick"
            data-role="selected-icon"
            size={size === "large" ? "small" : "extra-small"}
            aria-hidden
          />
        </StyledSelectedIconWrapper>
      )}
      {children}
    </StyledMenuItemLeading>
  );
};

MenuItemLeading.displayName = "PopoverMenuItemLeading";

export default MenuItemLeading;
