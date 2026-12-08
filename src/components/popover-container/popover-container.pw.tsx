import React from "react";
import type { Locator } from "@playwright/test";
import { test, expect } from "../../../playwright/helpers/base-test";
import { checkAccessibility } from "../../../playwright/support/helper";
import {
  PopoverContainerWithSelect,
  Default,
  CoverButton,
  PopoverContainerOverlappingAdaptiveSidebar,
  MenuItemAsOpenComponent,
  MenuItemAsOpenComponentInSubmenu,
  MenuItemReplacingItsRoot,
  MenuItemAsOpenComponentInDialog,
  PopoverContainerOpenInDialog,
  PopoverContainerInDialogWithStrictMode,
} from "./components.test-pw";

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

test("Escape dismisses only a menu item popover before its parent dialog", async ({
  mount,
  page,
}) => {
  await mount(<MenuItemAsOpenComponentInDialog />);
  const dialog = page.getByRole("dialog", {
    name: "Parent dialog",
    exact: true,
  });
  await expect(dialog).toBeFocused();
  await page.getByRole("button", { name: "Notifications" }).click();
  const popover = page.getByRole("dialog", {
    name: "Inner popover",
    exact: true,
  });
  await expect(popover).toBeVisible();

  await page.keyboard.press("Escape");

  await expect(popover).toBeHidden();
  await expect(dialog).toBeVisible();

  await page.keyboard.press("Escape");

  await expect(dialog).toBeHidden();
});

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

  test("should close when a MenuItem open component is clicked twice", async ({
    mount,
    page,
  }) => {
    await mount(<MenuItemAsOpenComponent />);

    const openButton = page.getByRole("button", { name: "Notifications" });
    const popoverContainer = page.getByRole("dialog", {
      name: "notifications",
    });
    await openButton.click();
    await expect(popoverContainer).toBeVisible();
    await openButton.click();

    await expect(popoverContainer).toBeHidden();
  });

  test("should handle clicks and the Escape key for a MenuItem open component", async ({
    mount,
    page,
  }) => {
    await mount(<MenuItemAsOpenComponent />);

    const openButton = page.getByRole("button", { name: "Notifications" });
    const popoverContainer = page.getByRole("dialog", {
      name: "notifications",
    });

    await openButton.click();
    await popoverContainer.getByText("You are all caught up!").click();
    await expect(popoverContainer).toBeVisible();

    await page.mouse.click(1000, 600);
    await expect(popoverContainer).toBeHidden();

    await openButton.click();
    await expect(popoverContainer).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(popoverContainer).toBeHidden();
  });

  test("should follow and close from a replaced trigger root while the popup is open", async ({
    mount,
    page,
  }) => {
    const onOpen = [] as number[];
    const onClose = [] as number[];
    await mount(
      <MenuItemReplacingItsRoot
        onOpen={() => onOpen.push(1)}
        onClose={() => onClose.push(1)}
      />,
    );

    const popoverContainer = page.getByRole("dialog", {
      name: "notifications",
    });
    await page.getByRole("button", { name: "Old trigger" }).click();
    await expect(popoverContainer).toBeVisible();
    const oldPopup = await popoverContainer.boundingBox();

    // click inside the popup, which is not an outside click
    await popoverContainer
      .getByRole("button", { name: "Replace trigger" })
      .click();
    const newTrigger = page.getByRole("button", { name: "New trigger" });
    await expect(newTrigger).toBeVisible();
    await expect(popoverContainer).toBeVisible();

    // polled because the popup is repositioned by the observer
    await expect(async () => {
      const trigger = await newTrigger.boundingBox();
      const popup = await popoverContainer.boundingBox();

      expect(Math.abs((popup?.x ?? 0) - (trigger?.x ?? 0))).toBeLessThan(2);
      expect(popup?.y ?? 0).toBeGreaterThanOrEqual(
        (trigger?.y ?? 0) + (trigger?.height ?? 0) - 2,
      );
      expect(Math.abs((popup?.x ?? 0) - (oldPopup?.x ?? 0))).toBeGreaterThan(
        100,
      );
    }).toPass();

    await newTrigger.click();
    await expect(popoverContainer).toBeHidden();
    await page.evaluate(
      () => new Promise((resolve) => setTimeout(resolve, 500)),
    );
    await expect(popoverContainer).toBeHidden();
    expect(onClose).toHaveLength(1);
    expect(onOpen).toHaveLength(1);
  });

  test("should position the popup below a MenuItem open component", async ({
    mount,
    page,
  }) => {
    await mount(<MenuItemAsOpenComponent />);

    const openButton = page.getByRole("button", { name: "Notifications" });
    const popoverContainer = page.getByRole("dialog", {
      name: "notifications",
    });
    await openButton.click();

    // polled because the popup is positioned and animated after it mounts
    await expect(async () => {
      const listItem = await page
        .getByRole("listitem")
        .filter({ has: openButton })
        .boundingBox();
      const popup = await popoverContainer.boundingBox();

      expect(Math.abs((popup?.x ?? 0) - (listItem?.x ?? 0))).toBeLessThan(2);
      expect(popup?.y ?? 0).toBeGreaterThanOrEqual(
        (listItem?.y ?? 0) + (listItem?.height ?? 0),
      );
    }).toPass();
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
    test("should check accessibility for MenuItem as open component inside a Menu", async ({
      mount,
      page,
    }) => {
      await mount(<MenuItemAsOpenComponent />);

      await checkAccessibility(page);

      await page.getByRole("button", { name: "Notifications" }).click();
      await page.getByRole("dialog", { name: "notifications" }).waitFor();

      await checkAccessibility(page);
    });

    // only checks the DOM structure and accessibility of the open submenu. Opening
    // the popover from a submenu item is a pre-existing limitation and is not
    // covered here.
    test("should have no accessibility violations for MenuItem as open component inside an open submenu (popover closed)", async ({
      mount,
      page,
    }) => {
      await mount(<MenuItemAsOpenComponentInSubmenu />);

      await page.getByRole("button", { name: "More" }).click();
      await page.getByRole("button", { name: "Notifications" }).waitFor();

      await checkAccessibility(page);
    });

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
