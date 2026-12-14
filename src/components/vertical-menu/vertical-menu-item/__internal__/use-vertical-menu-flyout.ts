import React, {
  useState,
  useContext,
  useRef,
  useEffect,
  useMemo,
  useCallback,
} from "react";
import guid from "../../../../__internal__/utils/helpers/guid";
import { defaultFocusableSelectors } from "../../../../__internal__/focus-trap/focus-trap-utils";
import TopModalContext from "../../../carbon-provider/__internal__/top-modal.context";
import type { MenuLabels } from "../../__internal__/use-menu-labels";

const flyoutItems = (flyout: HTMLElement) =>
  Array.from(
    flyout.querySelectorAll<HTMLElement>(defaultFocusableSelectors),
  ).filter((element) => {
    if (
      element.tabIndex < 0 ||
      element.matches(":disabled, [aria-disabled='true']") ||
      element.closest("[hidden], [inert]")
    )
      return false;
    for (
      let ancestor: HTMLElement | null = element;
      ancestor && ancestor !== flyout;
      ancestor = ancestor.parentElement
    ) {
      const style = getComputedStyle(ancestor);
      if (style.display === "none" || style.visibility === "hidden")
        return false;
    }
    return true;
  });

interface UseVerticalMenuFlyoutOptions {
  collapsed: boolean;
  labels?: MenuLabels;
}

/** Manages the collapsed item's flyout and its coordinated hover/focus label. */
const useVerticalMenuFlyout = ({
  collapsed,
  labels,
}: UseVerticalMenuFlyoutOptions) => {
  const { topModal } = useContext(TopModalContext);
  const [itemElement, setItemElement] = useState<HTMLElement | null>(null);
  const listItemRef = useRef<HTMLLIElement | null>(null);
  const setListItemRef = useCallback(
    (element: HTMLLIElement | null) => {
      listItemRef.current = element;
      setItemElement(
        collapsed && element
          ? (element.querySelector<HTMLElement>(defaultFocusableSelectors) ??
              (element.firstElementChild as HTMLElement | null))
          : null,
      );
    },
    [collapsed],
  );
  const flyoutRef = useRef<HTMLDivElement>(null);
  const flyoutId = useMemo(() => guid(), []);
  const [isFlyoutOpen, setIsFlyoutOpen] = useState(false);
  const showLabel = labels?.visibleId === flyoutId;
  const labelDispatch = labels?.dispatch;
  const focusFirstChild = useRef(false);

  const isInActiveLayer = useCallback(
    (event: Event) => {
      if (!listItemRef.current || topModal) {
        return false;
      }

      const targetDialog =
        event.target instanceof Element
          ? event.target.closest(
              "[role='dialog'], [role='alertdialog'], dialog[open]",
            )
          : null;

      return !targetDialog;
    },
    [topModal],
  );

  useEffect(() => {
    if (!collapsed) {
      setIsFlyoutOpen(false);
    }
  }, [collapsed]);

  useEffect(() => {
    if (!collapsed) return;
    return () => labelDispatch?.({ type: "remove", id: flyoutId });
  }, [collapsed, labelDispatch, flyoutId]);

  useEffect(() => {
    if (!collapsed || !showLabel || isFlyoutOpen) return;

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isInActiveLayer(e)) {
        labelDispatch?.({ type: "dismiss" });
      }
    };

    // Hover-only labels dismiss after the focused control has received Escape.
    document.addEventListener("keyup", handleKeyUp);

    return () => document.removeEventListener("keyup", handleKeyUp);
  }, [collapsed, showLabel, isFlyoutOpen, isInActiveLayer, labelDispatch]);

  useEffect(() => {
    if (!isFlyoutOpen) return;

    if (focusFirstChild.current) {
      focusFirstChild.current = false;
      // The Popover renders synchronously in the browser, so the flyout is mounted.
      const flyout = flyoutRef.current as HTMLDivElement;
      (flyoutItems(flyout)[0] ?? flyout).focus({ preventScroll: true });
    }

    const handleOutsideInteraction = (e: MouseEvent | FocusEvent) => {
      if (!isInActiveLayer(e)) return;
      const target = e.target as Node;
      if (
        !itemElement?.contains(target) &&
        !flyoutRef.current?.contains(target)
      ) {
        setIsFlyoutOpen(false);
      }
    };

    const handleKey = (e: KeyboardEvent) => {
      if (
        e.key !== "Escape" ||
        !isInActiveLayer(e) ||
        !(e.target instanceof Node) ||
        (!itemElement?.contains(e.target) &&
          !flyoutRef.current?.contains(e.target))
      )
        return;
      e.preventDefault();
      e.stopPropagation();
      setIsFlyoutOpen(false);
      itemElement?.focus();
      labelDispatch?.({ type: "dismiss" });
    };

    document.addEventListener("mousedown", handleOutsideInteraction);
    document.addEventListener("focusin", handleOutsideInteraction);
    document.addEventListener("keyup", handleKey, true);

    return () => {
      document.removeEventListener("mousedown", handleOutsideInteraction);
      document.removeEventListener("focusin", handleOutsideInteraction);
      document.removeEventListener("keyup", handleKey, true);
    };
  }, [isFlyoutOpen, itemElement, isInActiveLayer, labelDispatch]);

  const toggleFlyout = (event: { detail: number }) => {
    // A keyboard click (detail 0) moves focus into the flyout it opens.
    focusFirstChild.current = !isFlyoutOpen && event.detail === 0;
    labelDispatch?.({ type: "dismiss" });
    setIsFlyoutOpen((state) => !state);
  };

  // The flyout is portalled, so Tab cycles through its items rather than
  // leaving for the end of the page.
  const handleFlyoutKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.target as Node)) return;
    if (e.key === "Tab") {
      const items = flyoutItems(e.currentTarget);

      if (!items.length) return;

      e.preventDefault();
      const currentIndex = items.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey
        ? currentIndex <= 0
          ? items.length - 1
          : currentIndex - 1
        : currentIndex === items.length - 1
          ? 0
          : currentIndex + 1;
      items[next].focus();
    }
  };

  const labelHandlers = collapsed
    ? {
        onMouseEnter: () => labelDispatch?.({ type: "hover", id: flyoutId }),
        // React's leave event covers the item and its portalled label as one subtree.
        onMouseLeave: () => labelDispatch?.({ type: "leave", id: flyoutId }),
        onFocusCapture: (e: React.FocusEvent<HTMLElement>) =>
          labelDispatch?.({
            type: (e.target as HTMLElement).matches(":focus-visible")
              ? "focus"
              : "blur",
            id: flyoutId,
          }),
        onBlurCapture: () => labelDispatch?.({ type: "blur", id: flyoutId }),
      }
    : {};

  const handleLabelMouseLeave = (e: React.MouseEvent<HTMLElement>) => {
    if (
      !(e.relatedTarget instanceof Node) ||
      !listItemRef.current?.contains(e.relatedTarget)
    )
      labelDispatch?.({ type: "leave", id: flyoutId });
  };

  const handleFlyoutClick = (e: React.MouseEvent<HTMLElement>) => {
    if (!e.currentTarget.contains(e.target as Node)) return;
    if ((e.target as HTMLElement).closest("a")) {
      if (flyoutRef.current?.contains(document.activeElement))
        itemElement?.focus();
      setIsFlyoutOpen(false);
    }
  };

  return {
    itemElement,
    setListItemRef,
    flyoutRef,
    flyoutId,
    isFlyoutOpen,
    showLabel,
    toggleFlyout,
    labelHandlers,
    handleLabelMouseLeave,
    handleFlyoutKeyDown,
    handleFlyoutClick,
  };
};

export default useVerticalMenuFlyout;
