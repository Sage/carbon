import { useRef, useCallback, useContext } from "react";

import guid from "../../../__internal__/utils/helpers/guid";
import ScrollBlockManager from "./scroll-block-manager";
import { PortalContext } from "../../../components/portal/portal.context";

// TODO: This component can be refactored to remove redundant code after
// we can confirm that all Sage products use version 105.0.0^
let sharedScrollBlockManager: ScrollBlockManager | undefined;
const scopedManagers = new WeakMap<Node, ScrollBlockManager>();

type Rule = {
  element: HTMLElement;
  property: "position" | "overflow" | "padding-right";
  blockingValue: string;
};

const getRules = (target?: HTMLElement): Rule[] => {
  if (target) {
    return [{ element: target, property: "overflow", blockingValue: "hidden" }];
  }
  /* istanbul ignore next */
  const { documentElement, body } = document || {};
  const scrollBarWidth = window.innerWidth - documentElement.clientWidth;
  const bodyPaddingRight =
    parseInt(window.getComputedStyle(body).getPropertyValue("padding-right")) ||
    0;

  return [
    // TODO: First two entries of this array with the documentElement can be removed
    {
      element: documentElement,
      property: "position",
      blockingValue: "relative",
    },
    {
      element: documentElement,
      property: "overflow",
      blockingValue: "hidden",
    },
    {
      element: body,
      property: "position",
      blockingValue: "relative",
    },
    {
      element: body,
      property: "overflow",
      blockingValue: "hidden",
    },
    {
      element: body,
      property: "padding-right",
      blockingValue: `${bodyPaddingRight + scrollBarWidth}px`,
    },
  ];
};

const useScrollBlock = (): {
  blockScroll: () => void;
  allowScroll: () => void;
} => {
  const { portalTarget } = useContext(PortalContext);
  const root = portalTarget?.getRootNode();
  const target = portalTarget;
  let scrollBlockManager: ScrollBlockManager;
  if (root) {
    let manager = scopedManagers.get(root);
    if (!manager) {
      manager = new ScrollBlockManager(true);
      scopedManagers.set(root, manager);
    }
    scrollBlockManager = manager;
  } else {
    sharedScrollBlockManager ??= new ScrollBlockManager();
    scrollBlockManager = sharedScrollBlockManager;
  }
  const { current: containerGuid } = useRef(guid());
  const originalValuesRef = useRef<string[]>([]);

  const restoreValues = useCallback(() => {
    getRules(target).forEach(({ element, property }, index) => {
      element.style.setProperty(property, originalValuesRef.current[index]);
    });
  }, [target]);

  const blockScroll = useCallback(() => {
    const rules = getRules(target);
    const isBlocked = scrollBlockManager.isBlocked();
    scrollBlockManager.registerComponent(containerGuid);

    if (isBlocked) {
      return;
    }
    const originalValues = rules.map(({ element, property }) =>
      element.style.getPropertyValue(property),
    );

    originalValuesRef.current = originalValues;
    scrollBlockManager.saveRestoreValuesCallback(restoreValues);
    // TODO: saveOriginalValues can be removed
    scrollBlockManager.saveOriginalValues(originalValues);
    // TODO: slice san be removed
    rules.slice(-3).forEach(({ element, property, blockingValue }) => {
      element.style.setProperty(property, blockingValue);
    });
  }, [restoreValues, containerGuid, scrollBlockManager, target]);

  const allowScroll = useCallback(() => {
    scrollBlockManager.unregisterComponent(containerGuid);
    const isBlocked = scrollBlockManager.isBlocked();

    if (isBlocked) return;

    const restoreValuesCallback = scrollBlockManager.getRestoreValuesCallback();

    if (restoreValuesCallback) {
      restoreValuesCallback();
      scrollBlockManager.saveRestoreValuesCallback(null);
      return;
    }

    // TODO: all of the code below can be removed from this block
    const originalValues = scrollBlockManager.getOriginalValues();

    getRules(target).forEach(({ element, property }, index) => {
      element.style.setProperty(property, originalValues[index]);
    });

    scrollBlockManager.saveOriginalValues([]);
  }, [containerGuid, scrollBlockManager, target]);

  return { blockScroll, allowScroll };
};

export default useScrollBlock;
