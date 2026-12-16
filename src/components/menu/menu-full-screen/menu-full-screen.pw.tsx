import React from "react";
import { test, expect } from "../../../../playwright/helpers/base-test";
import DynamicMenuFullscreen from "./menu-full-screen.test-pw";

for (const { change, before, after } of [
  {
    change: "appending",
    before: ["Alpha", "Beta"],
    after: ["Alpha", "Beta", "Gamma"],
  },
  {
    change: "removing",
    before: ["Alpha", "Beta", "Gamma"],
    after: ["Alpha", "Beta"],
  },
]) {
  test(`preserves item state and focus when ${change} a trailing item`, async ({
    mount,
    page,
  }) => {
    const component = await mount(<DynamicMenuFullscreen names={before} />);
    await page.getByRole("button", { name: "Beta - 0", exact: true }).click();
    const item = page.getByRole("button", { name: "Beta - 1", exact: true });
    await expect(item).toBeFocused();

    await component.update(<DynamicMenuFullscreen names={after} />);

    await expect(item).toBeVisible();
    await expect(item).toBeFocused();
  });
}
