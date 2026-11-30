import useStableId from "../../hooks/__internal__/useStableId";
import useCombinedRefs from "../../hooks/__internal__/useCombinedRefs";
import React, {
  forwardRef,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { TransitionGroup, CSSTransition } from "react-transition-group";

import Icon from "../icon";
import tagComponent, {
  TagProps,
} from "../../__internal__/utils/helpers/tags/tags";
import {
  StyledToast,
  StyledToastContent,
  ToastWrapper,
  StyledPortal,
} from "./toast.style";
import { TypeIconStyle as TypeIcon } from "../message/message.style";
import IconButton from "../icon-button";
import Events from "../../__internal__/utils/helpers/events";
import useLocale from "../../hooks/__internal__/useLocale";
import useModalManager from "../../hooks/__internal__/useModalManager";
import Typography from "../typography";

/**
 * @deprecated `Toast` has been deprecated. See the Carbon documentation for migration details.
 */
type ToastVariants =
  | "error"
  | "info"
  | "success"
  | "warning"
  | "notice"
  | "neutral"
  | "notification";

/**
 * @deprecated `Toast` has been deprecated. See the Carbon documentation for migration details.
 */
type AlignOptions = "left" | "center" | "right";

/**
 * @deprecated `Toast` has been deprecated. See the Carbon documentation for migration details.
 */
type AlignYOptions = "top" | "center" | "bottom";

interface IconTypes {
  notification: "alert";
  neutral: "info";
  success: "tick_circle";
  error: "error";
  info: "info";
  warning: "warning";
  notice?: "none";
}

/**
 * @deprecated `Toast` has been deprecated. See the Carbon documentation for migration details.
 */
export interface ToastProps extends TagProps {
  /** Sets the horizontal alignment of the component. */
  align?: AlignOptions;
  /** Sets the vertical alignment of the component */
  alignY?: AlignYOptions;
  /** The rendered children of the component. */
  children: React.ReactNode;
  /** Sets Toast variant */
  variant?: ToastVariants;
  /** Custom id  */
  id?: string;
  /** Determines if the Toast is open. */
  open?: boolean;
  /** Callback for when dismissed. */
  onDismiss?: (
    ev?:
      | KeyboardEvent
      | React.KeyboardEvent<HTMLButtonElement>
      | React.MouseEvent<HTMLButtonElement>,
  ) => void;
  /** Data tag prop bag for close Button */
  closeButtonDataProps?: Pick<TagProps, "data-role" | "data-element">;
  /** Time for Toast to remain on screen */
  timeout?: string | number;
  /** Target Portal ID where the Toast will render */
  targetPortalId?: string;
  /** Maximum toast width */
  maxWidth?: string;
  /** Disables auto focus functionality when the Toast has a close icon */
  disableAutoFocus?: boolean;
}

const ToastRoot = forwardRef<HTMLDivElement, ToastProps>(
  (
    {
      align = "center",
      alignY,
      children,
      id,
      maxWidth,
      onDismiss,
      open = true,
      targetPortalId,
      timeout,
      variant = "success",
      disableAutoFocus,
      closeButtonDataProps,
      ...restProps
    }: ToastProps,
    ref,
  ) => {
    const isNotice = variant === "notice";
    const isNotification = variant === "notification";
    const locale = useLocale();
    const hydrationId1 = useStableId();
    const toastIconId = useRef(hydrationId1);
    const hydrationId2 = useStableId();
    const toastContentId = useRef(hydrationId2);

    const toastRef = useRef<HTMLDivElement | null>(null);
    const timer = useRef<null | ReturnType<typeof setTimeout>>(null);
    const toastContentNodeRef = useRef<HTMLDivElement | null>(null);
    const closeIconRef = useRef<HTMLButtonElement | null>(null);

    const focusedElementBeforeOpening = useRef<HTMLElement | null>(null);

    const [tabIndex, setTabIndex] = useState<number | undefined>(0);
    const ariaLabelledBy = `${!isNotice && toastIconId.current} ${
      toastContentId.current
    }`;

    const refToPass = useCombinedRefs(toastRef, ref);

    const dismissToast = useCallback(
      (ev: KeyboardEvent) => {
        if (onDismiss && Events.isEscKey(ev)) {
          ev.stopImmediatePropagation();
          onDismiss(ev);
        }
      },
      [onDismiss],
    );

    useModalManager({
      open,
      closeModal: dismissToast,
      modalRef: toastRef,
      topModalOverride: true,
    });

    useEffect(() => {
      /* istanbul ignore next */
      if (timer.current) clearTimeout(timer.current);

      if (!timeout || !open || !onDismiss) {
        return;
      }

      const dismissalTimer = setTimeout(() => onDismiss(), +timeout);
      timer.current = dismissalTimer;

      return () => clearTimeout(dismissalTimer);
    }, [onDismiss, open, timeout]);

    useEffect(() => {
      if (!disableAutoFocus) {
        if (open) {
          // setTimeout needed as otherwise this runs before the ref is populated
          setTimeout(() => {
            focusedElementBeforeOpening.current =
              document.activeElement as HTMLElement | null;
            toastContentNodeRef.current?.focus();
          }, 0);
        } else if (focusedElementBeforeOpening.current) {
          focusedElementBeforeOpening.current.focus();
          focusedElementBeforeOpening.current = null;
          setTabIndex(0);
        }
      }
    }, [open, onDismiss, disableAutoFocus]);

    useEffect(() => {
      return () => {
        if (focusedElementBeforeOpening.current) {
          focusedElementBeforeOpening.current.focus();
        }
      };
    }, []);

    function renderCloseIcon() {
      return (
        <IconButton
          aria-label={locale.toast.ariaLabels.close()}
          onClick={onDismiss}
          ref={closeIconRef}
          {...tagComponent("close", {
            "data-element": "close",
            ...closeButtonDataProps,
          })}
        >
          <Icon type="close" />
        </IconButton>
      );
    }

    const iconToRender: IconTypes = {
      notification: "alert",
      neutral: "info",
      success: "tick_circle",
      error: "error",
      info: "info",
      warning: "warning",
    };

    const toastIcon = iconToRender[variant] || "none";

    function renderToastContent() {
      if (!open) return null;

      let toastVariant: ToastVariants = "success";

      if (!isNotice && !isNotification) {
        toastVariant = variant;
      }

      return (
        <CSSTransition
          enter
          classNames={isNotice ? "toast-alternative" : "toast"}
          timeout={{ appear: 1600, enter: 1500, exit: 500 }}
          nodeRef={toastContentNodeRef}
        >
          <StyledToast
            align={align}
            alignY={alignY}
            isNotice={isNotice}
            isNotification={isNotification}
            {...tagComponent("toast", restProps)}
            variant={toastVariant}
            id={id}
            maxWidth={maxWidth}
            ref={toastContentNodeRef}
            {...(!disableAutoFocus && {
              tabIndex,
              onBlur: () => setTabIndex(undefined),
            })}
          >
            {!isNotice && (
              <TypeIcon
                variant={isNotification ? "info" : variant}
                data-role="toast-type-icon"
              >
                <Icon type={toastIcon} />
                <Typography screenReaderOnly id={toastIconId.current}>
                  {locale.toast[variant]()}
                </Typography>
              </TypeIcon>
            )}
            <StyledToastContent
              isNotice={isNotice}
              isDismiss={!!onDismiss}
              data-role="toast-content"
              id={toastContentId.current}
            >
              {children}
            </StyledToastContent>
            {onDismiss && renderCloseIcon()}
          </StyledToast>
        </CSSTransition>
      );
    }

    return (
      <ToastWrapper
        align={align}
        ref={refToPass}
        isNotice={isNotice}
        data-role="toast-wrapper"
        role="region"
        aria-hidden={!open}
        aria-labelledby={open ? ariaLabelledBy : undefined}
      >
        <TransitionGroup>{renderToastContent()}</TransitionGroup>
      </ToastWrapper>
    );
  },
);

/**
 * @deprecated `Toast` has been deprecated. See the Carbon documentation for migration details.
 */
export const Toast = forwardRef<HTMLDivElement, ToastProps>((props, ref) => {
  const { targetPortalId, align, alignY, variant } = props;

  return (
    <StyledPortal
      id={targetPortalId}
      align={align ?? "center"}
      alignY={alignY}
      isNotice={variant === "notice"}
    >
      <ToastRoot {...props} ref={ref} />
    </StyledPortal>
  );
});
Toast.displayName = "Toast";

export default Toast;
