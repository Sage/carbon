import React from "react";
import type { Locator } from "@playwright/test";
import { test, expect } from "../../../playwright/helpers/base-test";
import { checkAccessibility } from "../../../playwright/support/helper";
import {
  PopoverContainerWithSelect,
  PopoverContainerWithMultiSelect,
  Default,
  CoverButton,
  PopoverContainerOverlappingAdaptiveSidebar,
  PopoverContainerOpenInDialog,
  PopoverContainerInDialogWithStrictMode,
} from "./components.test-pw";

for (const initialValues of [["red"], ["red", "green"]]) {
  test(`tabs from a MultiSelect to its first pill inside a PopoverContainer (${initialValues.length} selected)`, async ({
    mount,
    page,
  }) => {
    await mount(
      <PopoverContainerWithMultiSelect initialValues={initialValues} />,
    );
    await page
      .locator('[data-element="popover-container-open-component"]')
      .click();
    const popover = page.getByRole("dialog", { name: "multiSelect example" });
    const input = popover.getByRole("combobox", { name: "my multiselect" });
    await input.focus();

    await page.keyboard.press("Tab");

    await expect(
      popover.getByRole("button", { name: "Remove red pill" }),
    ).toBeFocused();
    await expect(popover).toBeVisible();

    for (const value of initialValues.slice(1)) {
      await page.keyboard.press("Tab");
      await expect(
        popover.getByRole("button", { name: `Remove ${value} pill` }),
      ).toBeFocused();
    }

    await page.keyboard.press("Tab");
    await expect(popover).toBeHidden();
  });
}

for (const controlled of [false, true]) {
  test(`Escape dismisses only the popover before its parent dialog (controlled=${controlled})`, async ({
    mount,
    page,
  }) => {
    await mount(
      <PopoverContainerInDialogWithStrictMode controlled={controlled} />,
    );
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

for (const controlled of [false, true]) {
  for (const disableEscKey of [false, true]) {
    test(`custom trigger without a ref allows Escape dismissal (controlled=${controlled}, disableEscKey=${disableEscKey})`, async ({
      mount,
      page,
    }) => {
      await mount(
        <PopoverContainerInDialogWithStrictMode
          controlled={controlled}
          omitTriggerRef
          disableEscKey={disableEscKey}
        />,
      );
      await page.getByRole("button", { name: "Open parent dialog" }).click();
      const dialog = page.getByRole("dialog", {
        name: "Parent dialog",
        exact: true,
      });
      const opener = page.getByRole("button", {
        name: "Custom trigger",
        exact: true,
      });
      await opener.click();
      const popover = page.getByRole("dialog", {
        name: "Inner popover",
        exact: true,
      });
      await popover.getByRole("textbox", { name: "Popover field" }).focus();

      await page.keyboard.press("Escape");

      await expect(popover).toBeHidden();
      await expect(opener).toHaveAttribute("aria-expanded", "false");
      await expect(dialog).toBeVisible();
      // Focus restoration requires the supplied ref; dismissal does not.
      await opener.focus();
      await page.keyboard.press("Escape");
      await expect(dialog).toHaveCount(disableEscKey ? 1 : 0);
    });
  }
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

  test("should be visible and aligned with its trigger when initially open in a Dialog, on mount and after scrolling", async ({
    mount,
    page,
  }) => {
    await mount(<PopoverContainerOpenInDialog />);

    const popover = page.getByRole("dialog", {
      name: "Popover title",
      exact: true,
    });
    const reference = page.locator(".popover-open-component");

    const getBox = async (locator: Locator) => {
      const box = await locator.boundingBox();
      expect(box).not.toBeNull();
      return box as { x: number; y: number; width: number; height: number };
    };

    const getGap = async () => {
      const popoverBox = await getBox(popover);
      const referenceBox = await getBox(reference);

      return {
        // distance between the reference's bottom edge and the popover's
        // top edge, expected to equal the default 6px offset
        vertical: popoverBox.y - (referenceBox.y + referenceBox.height),
        // position="right" maps to bottom-start, so the left edges line up
        left: Math.abs(popoverBox.x - referenceBox.x),
      };
    };

    const expectAligned = async () => {
      await expect(popover).toBeVisible();
      await expect(reference).toBeVisible();
      await expect
        .poll(async () => (await getGap()).vertical)
        .toBeGreaterThanOrEqual(4);
      await expect
        .poll(async () => (await getGap()).vertical)
        .toBeLessThanOrEqual(8);
      await expect
        .poll(async () => (await getGap()).left)
        .toBeLessThanOrEqual(2);
    };

    await expectAligned();

    const yBefore = (await getBox(reference)).y;

    await page.getByRole("dialog", { name: "Dialog", exact: true }).hover();
    await page.mouse.wheel(0, 100);

    await expect
      .poll(async () => (await getBox(reference)).y)
      .toBeLessThan(yBefore);

    await expectAligned();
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
