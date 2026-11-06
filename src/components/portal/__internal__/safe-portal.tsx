import { useContext, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { PortalContext } from "../portal.context";
import getPortalTarget from "./get-portal-target";

// Only exits created by Carbon are owned and removed by Carbon.
const managedNodes = new WeakMap<HTMLElement, number>();
const managedAttributes = new WeakMap<HTMLElement, string[]>();

export interface SafePortalProps {
  children: React.ReactNode;
  id: string;
  className: string;
  attributes: Record<string, string>;
}

/**
 * Renders content within a React Portal.
 *
 * Portal is attached to a DOM node with a matching id. If this node doesn't exist, the component
 * will trigger the creation of one, then re-render.
 */
const SafePortal = ({
  children,
  id,
  className,
  attributes,
}: SafePortalProps) => {
  const { portalTarget } = useContext(PortalContext);
  const [portalNode, setPortalNode] = useState<HTMLElement | null>(null);
  const [didCreateNode, setDidCreateNode] = useState(false);

  useEffect(() => {
    // Find or create portal node
    const target = getPortalTarget(portalTarget);
    const root = target.getRootNode();
    const searchRoot =
      root instanceof Document ||
      root instanceof ShadowRoot ||
      root instanceof Element
        ? root
        : target;
    let node = Array.from(
      searchRoot.querySelectorAll<HTMLElement>("[id]"),
    ).find((candidate) => candidate.id === id && target.contains(candidate));

    if (!node) {
      node = target.ownerDocument.createElement("div");
      node.setAttribute("id", id);
      target.appendChild(node);
      managedNodes.set(node, 0);
    }

    const exit = node;
    const users = managedNodes.get(exit);
    if (users !== undefined) managedNodes.set(exit, users + 1);
    setDidCreateNode(users !== undefined);
    setPortalNode(exit);

    // Cleanup portal node if component created it
    return () => {
      const count = managedNodes.get(exit);
      if (count !== undefined) {
        if (count === 1) {
          exit.remove();
          managedNodes.delete(exit);
        } else {
          managedNodes.set(exit, count - 1);
        }
      }
    };
  }, [id, portalTarget]);

  useEffect(() => {
    // Add attributes to portal node if component created it
    if (!portalNode || !didCreateNode) {
      return;
    }

    managedAttributes
      .get(portalNode)
      ?.forEach((key) => portalNode.removeAttribute(key));
    portalNode.setAttribute("class", className);

    for (const [key, value] of Object.entries(attributes)) {
      portalNode.setAttribute(key, value);
    }
    managedAttributes.set(portalNode, Object.keys(attributes));

    return () => {
      if (managedNodes.has(portalNode)) return;
      portalNode.removeAttribute("class");

      for (const key of Object.keys(attributes)) {
        portalNode.removeAttribute(key);
      }
    };
  }, [attributes, className, portalNode, didCreateNode]);

  if (!portalNode) {
    return null;
  }

  return createPortal(children, portalNode);
};

export default SafePortal;
