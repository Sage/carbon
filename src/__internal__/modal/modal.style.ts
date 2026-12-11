import styled, { css } from "styled-components";
import applyBaseTheme from "../../style/themes/apply-base-theme";
import { MODAL__ANIMATION_DELAY } from "./modal.constants";

type TransitionProps = {
  transitionName: string;
  transitionTime: number;
};

const StyledModalBackground = styled.div<TransitionProps>`
  background-color: var(--container-standard-dimmer);
  bottom: 0;
  left: 0;
  position: fixed;
  right: 0;
  top: 0;

  ${({ transitionName, transitionTime }) => css`
    &.${transitionName}-enter, .${transitionName}-appear {
      opacity: 0;
    }

    &.${transitionName}-enter.${transitionName}-enter-active,
      &.${transitionName}-appear.${transitionName}-appear-active {
      opacity: 1;
      transition: opacity ${transitionTime}ms ease-out;
    }

    &.${transitionName}-exit.${transitionName}-exit-active {
      opacity: 0;
      transition: opacity ${transitionTime}ms ${MODAL__ANIMATION_DELAY}ms
        ease-out;
    }
  `};
`;

const StyledModal = styled.div.attrs(applyBaseTheme)<
  TransitionProps & { topModalOverride?: boolean }
>`
  position: absolute;
  z-index: ${({ theme, topModalOverride }) =>
    `${topModalOverride ? theme.zIndex.notification : theme.zIndex.modal}`};

  ${({ transitionName, transitionTime }) => css`
    .${transitionName}-enter, .${transitionName}-appear {
      opacity: 0;
    }

    .${transitionName}-enter.${transitionName}-enter-active,
      .${transitionName}-appear.${transitionName}-appear-active {
      opacity: 1;
      transition: all ${transitionTime}ms ${MODAL__ANIMATION_DELAY}ms ease-out;
    }

    .${transitionName}-exit.${transitionName}-exit-active {
      opacity: 0;
      transition: all ${transitionTime}ms ease-out;
    }
  `}
`;

export { StyledModal, StyledModalBackground };
