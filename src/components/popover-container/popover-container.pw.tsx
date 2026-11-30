import React from "react";
import { test, expect } from "../../../playwright/helpers/base-test";
import { checkAccessibility } from "../../../playwright/support/helper";
import {
  PopoverContainerWithSelect,
  Default,
  CoverButton,
  PopoverContainerOverlappingAdaptiveSidebar,
  PopoverContainerInDialog,
} from "./components.test-pw";

for (const controlled of [false, true]) {
  test(`Escape dismisses only the popover before its parent dialog (controlled=${controlled})`, async ({
    mount,
    page,
  }) => {
    await mount(<PopoverContainerInDialog controlled={controlled} />);
    const dialogOpener = page.getByRole("button", {
      name: "Open parent dialog",
    });
    await dialogOpener.click();
    const dialog = page.getByRole("dialog", {
      name: "Parent dialog",
      exact: true,
    });
    const popoverOpener = dialog.getByRole("button", { name: "Actions" });
    await popoverOpener.click();
    const popover = page.getByRole("dialog", {
      name: "Inner popover",
      exact: true,
    });
    await expect(popover).toBeVisible();
    await popover.getByRole("textbox", { name: "Popover field" }).focus();

    await page.keyboard.press("Escape");

    await expect(popover).toBeHidden();
    await expect(dialog).toBeVisible();
    await expect(popoverOpener).toBeFocused();

    await page.keyboard.press("Escape");

    await expect(dialog).toBeHidden();
    await expect(dialogOpener).toBeFocused();
  });
}

test.describe("Check props of Popover Container component", () => {
  test("should not close when an option is selected from a Select component inside", async ({
    mount,
    page,
  }) => {
    await mount(<PopoverContainerWithSelect />);

    const openButton = page.getByRole("button", { name: "Actions" });
    await openButton.click();
    const popoverContainer = page.getByRole("dialog", {
      name: "select example",
    });
    const select = page.getByRole("combobox");
    await select.click();
    const greenOption = page.getByRole("option", { name: "green" });
    await greenOption.click();

    await expect(popoverContainer).toBeVisible();
  });

  test("should not close when the Escape key is pressed and the Select List is open", async ({
    mount,
    page,
  }) => {
    await mount(<PopoverContainerWithSelect />);

    const openButton = page.getByRole("button", { name: "Actions" });
    await openButton.click();
    const popoverContainer = page.getByRole("dialog", {
      name: "select example",
    });
    const select = page.getByRole("combobox");
    await select.click();
    await select.press("Escape");

    await expect(popoverContainer).toBeVisible();
  });

  test("should close when the Escape key is pressed with focus on the Select component", async ({
    mount,
    page,
  }) => {
    await mount(<PopoverContainerWithSelect />);

    const openButton = page.getByRole("button", { name: "Actions" });
    await openButton.click();
    const popoverContainer = page.getByRole("dialog", {
      name: "select example",
    });
    const select = page.getByRole("combobox");
    await select.focus();
    await popoverContainer.press("Escape");

    await expect(popoverContainer).toBeHidden();
  });

  test("should render an adaptive sidebar above an overlapping open popover container when the sidebar is a modal", async ({
    mount,
    page,
  }) => {
    await mount(<PopoverContainerOverlappingAdaptiveSidebar />);

    const popoverZIndex = await page
      .locator('[data-element="popover-container-content"]')
      .evaluate((element) => parseInt(getComputedStyle(element).zIndex, 10));

    const sidebarZIndex = await page
      .getByRole("dialog", { name: "sidebar" })
      .evaluate((element) => parseInt(getComputedStyle(element).zIndex, 10));

    expect(sidebarZIndex).toBeGreaterThan(popoverZIndex);
  });

  test.describe("Accessibility tests", () => {
    test("should check accessibility for Default example", async ({
      mount,
      page,
    }) => {
      await mount(<Default title="Planes, Trains and Automobiles" open />);

      await checkAccessibility(page);
    });

    test("should check accessibility for CoverButton example", async ({
      mount,
      page,
    }) => {
      await mount(<CoverButton />);

      const openButton = page.getByRole("button");
      await openButton.click();

      const popoverContainer = page.getByRole("dialog", {
        name: "Cover Button",
      });

      await checkAccessibility(page, popoverContainer);
    });
  });
});
