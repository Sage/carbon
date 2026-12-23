import { addons, types } from "storybook/manager-api";
import sageTheme from "./sage-docs-theme";
import { ADDON_ID, TOOL_ID } from "./version-picker/constants";
import {
  INTERACTION_TOGGLE_ADDON_ID,
  INTERACTION_TOGGLE_TOOL_ID,
} from "./interaction-toggle/constants";
import { InteractionToggle } from "./interaction-toggle/reduced-motion";
import VersionPicker from "./version-picker";
import { isColorModeEnabled } from "./color-mode";
import ColorModeTool from "./color-mode-tool";

if (isColorModeEnabled) {
  addons.register("carbon/color-mode", () => {
    addons.add("carbon/color-mode/tool", {
      type: types.TOOL,
      title: "Development theme",
      match: ({ viewMode }) => viewMode === "story" || viewMode === "docs",
      render: ColorModeTool,
    });
  });
}

addons.register(ADDON_ID, () => {
  addons.add(TOOL_ID, {
    type: types.TOOL,
    title: "Version picker",
    match: ({ viewMode }) => !!(viewMode && viewMode.match(/^(story|docs)$/)),
    render: VersionPicker,
  });
});

addons.register(INTERACTION_TOGGLE_ADDON_ID, () => {
  addons.add(INTERACTION_TOGGLE_TOOL_ID, {
    type: types.TOOL,
    title: "Interaction toggle",
    match: ({ viewMode }) => viewMode === "story",
    render: InteractionToggle,
  });
});

addons.setConfig({
  theme: sageTheme,
  layout: {
    panelPosition: "bottom",
  },
  selectedPanel: "storybook/a11y/panel",
});
