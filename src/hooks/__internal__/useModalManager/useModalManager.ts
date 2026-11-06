import React, { useEffect, useRef, useCallback, useContext } from "react";
import { getModalManager } from "../../../__internal__/modal/modal-manager";
import { PortalContext } from "../../../components/portal/portal.context";
import { getDocument } from "../../../__internal__/dom/globals";

type UseModalManagerArgs = {
  open: boolean;
  closeModal: (e: KeyboardEvent) => void;
  modalRef: React.RefObject<HTMLElement>;
  setTriggerRefocusFlag?: (flag: boolean) => void;
  triggerRefocusOnClose?: boolean;
  topModalOverride?: boolean;
  focusCallToActionElement?: HTMLElement;
};

const useModalManager = ({
  open,
  closeModal,
  modalRef,
  setTriggerRefocusFlag,
  triggerRefocusOnClose = true,
  topModalOverride = false,
  focusCallToActionElement,
}: UseModalManagerArgs) => {
  const { portalTarget } = useContext(PortalContext);
  const modalManager = getModalManager(portalTarget);
  const eventTarget = portalTarget?.getRootNode() ?? getDocument();
  const listenerAdded = useRef(false);
  const modalRegistered = useRef(false);
  const lastFocusedElement = useRef<HTMLElement | null>(null);

  const handleClose = useCallback(
    (ev: Event) => {
      if (!(ev instanceof KeyboardEvent)) return;
      const isTopmost = modalManager.isTopmost(modalRef.current);

      if (isTopmost) {
        closeModal(ev);
      }
    },
    [modalManager, modalRef, closeModal],
  );

  const addListener = useCallback(() => {
    /* istanbul ignore else */
    if (!listenerAdded.current) {
      eventTarget?.addEventListener("keyup", handleClose);

      listenerAdded.current = true;
    }
  }, [eventTarget, handleClose]);

  const removeListener = useCallback(() => {
    if (listenerAdded.current) {
      eventTarget?.removeEventListener("keyup", handleClose);

      listenerAdded.current = false;
    }
  }, [eventTarget, handleClose]);

  useEffect(() => {
    if (open) {
      addListener();
    } else {
      removeListener();
    }
  }, [addListener, open, removeListener]);

  useEffect(() => {
    return () => {
      removeListener();
    };
  }, [removeListener]);

  useEffect(() => {
    if (!lastFocusedElement.current && focusCallToActionElement && open) {
      lastFocusedElement.current = focusCallToActionElement;
    }
  }, [open, focusCallToActionElement]);

  const registerModal = useCallback(
    (ref: HTMLElement | null) => {
      /* istanbul ignore else */
      if (!modalRegistered.current) {
        modalManager.addModal(ref, setTriggerRefocusFlag, topModalOverride);

        modalRegistered.current = true;
      }
    },
    [modalManager, setTriggerRefocusFlag, topModalOverride],
  );

  const unregisterModal = useCallback(
    (ref: HTMLElement | null) => {
      if (modalRegistered.current) {
        modalManager.removeModal(ref, triggerRefocusOnClose);

        if (lastFocusedElement.current) {
          setTimeout(() => {
            if (!portalTarget || lastFocusedElement.current?.isConnected) {
              lastFocusedElement.current?.focus();
            }
            lastFocusedElement.current = null;
          }, 0);
        }

        modalRegistered.current = false;
      }
    },
    [modalManager, triggerRefocusOnClose, portalTarget],
  );

  useEffect(() => {
    const ref = modalRef.current;
    if (open) {
      registerModal(ref);
    } else {
      unregisterModal(ref);
    }
  }, [modalRef, open, registerModal, unregisterModal]);

  useEffect(() => {
    const ref = modalRef.current;
    return () => {
      unregisterModal(ref);
    };
  }, [modalRef, unregisterModal]);
};

export default useModalManager;
