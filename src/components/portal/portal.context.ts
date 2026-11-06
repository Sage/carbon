import { createContext } from "react";

export interface PortalContextProps {
  /** Container for Carbon overlays. When omitted, portals use document.body. */
  portalTarget?: HTMLElement;
}

/** Provides a shared overlay destination, including containers inside a ShadowRoot. */
export const PortalContext = createContext<PortalContextProps>({});
