import type { Page } from "@playwright/test";
import BUTTON_TOGGLE_PREVIEW from "./locators";

// component preview locators
const buttonTogglePreview = (page: Page) => page.locator(BUTTON_TOGGLE_PREVIEW);

export default buttonTogglePreview;
