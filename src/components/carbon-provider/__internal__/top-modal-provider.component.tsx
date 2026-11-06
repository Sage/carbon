import React, { useState, useEffect, useContext, ReactNode } from "react";
import { getModalManager } from "../../../__internal__/modal/modal-manager";
import { PortalContext } from "../../portal/portal.context";
import TopModalContext from "./top-modal.context";

export const TopModalProvider = ({ children }: { children: ReactNode }) => {
  const [topModal, setTopModal] = useState<HTMLElement | null>(null);
  const { portalTarget } = useContext(PortalContext);

  useEffect(() => {
    if (portalTarget) {
      return getModalManager(portalTarget).subscribe(setTopModal);
    }
    if (!window.__CARBON_INTERNALS_MODAL_SETTER_LIST) {
      window.__CARBON_INTERNALS_MODAL_SETTER_LIST = [];
    }

    window.__CARBON_INTERNALS_MODAL_SETTER_LIST.push(setTopModal);

    return () => {
      window.__CARBON_INTERNALS_MODAL_SETTER_LIST =
        window.__CARBON_INTERNALS_MODAL_SETTER_LIST?.filter(
          (setter) => setter !== setTopModal,
        );
    };
  }, [portalTarget]);

  return (
    <TopModalContext.Provider value={{ topModal }}>
      {children}
    </TopModalContext.Provider>
  );
};

export default TopModalProvider;
