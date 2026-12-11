import createStrictContext from "../../../__internal__/utils/createStrictContext";
import type { MenuLabels } from "./use-menu-labels";

interface VerticalMenuContextType {
  isFullScreen: boolean;
  /** The menu is collapsed to its icon-only rail */
  isCollapsed?: boolean;
  /** The items are inside a collapsed parent's flyout */
  isInFlyout?: boolean;
  labels?: MenuLabels;
}

const [VerticalMenuProvider, useVerticalMenuContext] =
  createStrictContext<VerticalMenuContextType>({
    name: "VerticalMenuContext",
    errorMessage:
      "Carbon VerticalMenu: Context not found. Have you wrapped your Carbon subcomponents properly? See stack trace for more details.",
    defaultValue: {
      isFullScreen: false,
      isCollapsed: false,
      isInFlyout: false,
    },
  });

export { VerticalMenuProvider, useVerticalMenuContext };
