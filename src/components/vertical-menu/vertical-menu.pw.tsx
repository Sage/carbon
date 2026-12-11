import React from "react";
import type { Locator } from "@playwright/test";
import { test, expect } from "../../../playwright/helpers/base-test";
import {
  VerticalMenuDefaultComponent,
  VerticalMenuFullScreenCustom,
  VerticalMenuFullScreenCustomWithDialog,
  VerticalMenuFullScreenBackgroundScrollTest,
  CollapsedVerticalMenu,
  ActiveItem,
  NestedItems,
  CollapsedMenuWithPortalledChildDialog,
  VerticalMenuReviewCases,
  VerticalMenuWithActionDialog,
  VerticalMenuWithOtherControl,
} from "./components.test-pw";
import {
  assertCssValueIsApproximately,
  checkAccessibility,
  waitForAnimationEnd,
} from "../../../playwright/support/helper";
import {
  verticalMenuItem,
  verticalMenuTrigger,
  verticalMenuFullScreen,
} from "../../../playwright/components/vertical-menu";
import { closeIconButton } from "../../../playwright/components/index";

test.describe("with beforeEach for VerticalMenuFullScreen", () => {
  test.beforeEach(async ({ page }) => {
    await page.setViewportSize({
      width: 320,
      height: 599,
    });
  });

  test(`should render the VerticalMenuTrigger with a height of 40px when the viewport is reduced to trigger responsive mode`, async ({
    mount,
    page,
  }) => {
    await page.setViewportSize({ width: 1300, height: 768 });
    await mount(<VerticalMenuFullScreenCustom />);

    await expect(verticalMenuTrigger(page)).toBeHidden();

    await page.setViewportSize({ width: 599, height: 768 });

    await expect(verticalMenuTrigger(page)).toBeVisible();
    await assertCssValueIsApproximately(
      verticalMenuTrigger(page),
      "height",
      40,
    );
  });

  test("should render dividers only between top-level items of the VerticalMenuFullScreen", async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuFullScreenCustom isOpen />);
    await waitForAnimationEnd(verticalMenuFullScreen(page));

    await page.getByRole("button", { name: "Item 1" }).click();

    const topLevelList = verticalMenuFullScreen(page).locator("ul").first();
    const beforeBorderTop = (items: Locator, index: number) =>
      items
        .nth(index)
        .evaluate(
          (el) => window.getComputedStyle(el, "::before").borderTopWidth,
        );

    const topLevelItems = topLevelList.locator(":scope > li");
    expect(await beforeBorderTop(topLevelItems, 0)).toBe("0px");
    expect(await beforeBorderTop(topLevelItems, 1)).toBe("1px");

    const nestedItems = topLevelList.locator("li ul > li");
    expect(await beforeBorderTop(nestedItems, 1)).toBe("0px");
  });

  test("when a Vertical Menu Fullscreen is opened and then closed, the call to action element should be focused", async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuFullScreenCustom />);

    const item = page.getByRole("button").filter({ hasText: "Menu" });
    await item.click();
    await waitForAnimationEnd(verticalMenuFullScreen(page));
    const closeButton = page.getByLabel("Close");
    await closeButton.click();
    await expect(item).toBeFocused();
  });

  test("when Vertical Menu Fullscreen is open on render, then closed, opened and then closed again, the call to action element should be focused", async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuFullScreenCustom isOpen />);

    await waitForAnimationEnd(verticalMenuFullScreen(page));
    await expect(verticalMenuFullScreen(page)).toBeVisible();
    const closeButton = page.getByLabel("Close");
    await closeButton.click();

    const item = page.getByRole("button").filter({ hasText: "Menu" });
    await expect(item).not.toBeFocused();
    await expect(verticalMenuFullScreen(page)).toBeHidden();

    await item.click();
    await waitForAnimationEnd(verticalMenuFullScreen(page));
    await expect(verticalMenuFullScreen(page)).toBeVisible();
    await closeButton.click();
    await expect(item).toBeFocused();
  });

  test(`should return focus to Vertical Menu Full Screen close button with tabbing`, async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuFullScreenCustom isOpen />);

    await expect(verticalMenuItem(page).first()).toBeVisible();
    await verticalMenuFullScreen(page).locator("div").nth(0).click();
    await verticalMenuFullScreen(page).press("Tab");
    await expect(closeIconButton(page)).toBeFocused();
  });

  test(`should navigate to the 3rd item using Tab key`, async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuDefaultComponent />);

    await verticalMenuItem(page).first().focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");

    await expect(
      verticalMenuItem(page).filter({ hasText: "Item 3" }),
    ).toBeFocused();
  });

  test(`should navigate to the 4th item using Shift Tab key`, async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuDefaultComponent />);

    await verticalMenuItem(page).nth(5).focus();
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");

    await expect(
      verticalMenuItem(page).filter({ hasText: "Item 4" }),
    ).toBeFocused();
  });

  test(`should navigate to the children element using Tab key`, async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuDefaultComponent />);

    await verticalMenuItem(page).first().focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");

    await expect(
      verticalMenuItem(page).nth(4).filter({ hasText: "Active item" }),
    ).toBeFocused();
  });

  test(`should check the focus styling`, async ({ mount, page }) => {
    await mount(<VerticalMenuDefaultComponent />);

    await verticalMenuItem(page).first().focus();
    await page.keyboard.press("Tab");
    const menuItem2 = verticalMenuItem(page).nth(1);

    await expect(menuItem2).toHaveCSS(
      "box-shadow",
      "rgb(255, 181, 0) 0px 0px 0px 2px inset, rgb(0, 0, 0) 0px 0px 0px 4px inset",
    );
    await expect(menuItem2).toHaveCSS("outline", "rgba(0, 0, 0, 0) solid 3px");
  });
});

test.describe("VerticalMenuFullScreen test background scroll when tabbing", () => {
  test(`tabbing forward through the menu and back to the start should not make the background scroll to the bottom`, async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuFullScreenBackgroundScrollTest />);

    await verticalMenuFullScreen(page).focus();
    await expect(verticalMenuFullScreen(page)).toBeFocused();

    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");

    await expect(closeIconButton(page)).toBeFocused();

    const offscreenText = page.getByText("I should not be scrolled into view");
    await expect(offscreenText).not.toBeInViewport();
  });

  test(`tabbing backward through the menu and back to the start should not make the background scroll to the bottom`, async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuFullScreenBackgroundScrollTest />);

    await verticalMenuFullScreen(page).focus();
    await expect(verticalMenuFullScreen(page)).toBeFocused();

    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");
    await page.keyboard.press("Shift+Tab");

    await expect(closeIconButton(page)).toBeFocused();

    const offscreenText = page.getByText("I should not be scrolled into view");
    await expect(offscreenText).not.toBeInViewport();
  });
});

test.describe("Events test", () => {
  test(`should be available when a Dialog is opened in the background`, async ({
    mount,
    page,
  }) => {
    let callbackCount = 0;
    await page.setViewportSize({
      width: 320,
      height: 599,
    });
    await mount(
      <VerticalMenuFullScreenCustomWithDialog
        onClose={() => {
          callbackCount += 1;
        }}
      />,
    );

    await verticalMenuTrigger(page).click();

    await closeIconButton(page).click();

    expect(callbackCount).toBe(1);

    const dialogText = page.getByText("Do you want to leave before saving?");
    await expect(dialogText).toBeInViewport();
  });
});

test.describe("should check the accessibility tests", () => {
  test(`should pass accessibility tests for default component`, async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuDefaultComponent />);

    await checkAccessibility(page);
  });

  test(`should pass accessibility tests when open`, async ({ mount, page }) => {
    await mount(<VerticalMenuDefaultComponent />);

    await verticalMenuItem(page).first().focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await page.keyboard.press("Enter");

    await checkAccessibility(page);
  });

  test(`should pass accessibility tests with FullScreen`, async ({
    mount,
    page,
  }) => {
    await page.setViewportSize({
      width: 320,
      height: 599,
    });
    await mount(<VerticalMenuFullScreenCustom />);

    await checkAccessibility(page);
  });

  test(`should pass accessibility tests with FullScreen open`, async ({
    mount,
    page,
  }) => {
    await page.setViewportSize({
      width: 320,
      height: 599,
    });
    await mount(<VerticalMenuFullScreenCustom isOpen />);

    await checkAccessibility(page);
  });

  test(`should pass accessibility tests when collapsed with a flyout open`, async ({
    mount,
    page,
  }) => {
    await mount(<CollapsedVerticalMenu />);

    await page.getByRole("button", { name: "Transactions" }).click();
    await waitForAnimationEnd(
      page.getByRole("group", { name: "Transactions" }),
    );

    await checkAccessibility(page);
  });
});

test("should keep the active marker visible on hover and focus", async ({
  mount,
  page,
}) => {
  await mount(<ActiveItem />);

  const item = page.getByRole("link", { name: "Home" });
  const markerColor = () =>
    item.evaluate((el) => getComputedStyle(el, "::before").backgroundColor);
  const resting = await markerColor();
  expect(resting).not.toBe("rgba(0, 0, 0, 0)");

  await item.hover();
  expect(await markerColor()).toBe(resting);

  await item.focus();
  expect(await markerColor()).toBe(resting);
});

test("should line children up with the parent's title when it has an icon, and indent them otherwise", async ({
  mount,
  page,
}) => {
  await mount(<NestedItems />);

  const textLeft = (name: string) =>
    page.getByText(name, { exact: true }).evaluate((el) => {
      return el.getBoundingClientRect().left;
    });

  expect(await textLeft("Icon child")).toBeCloseTo(
    await textLeft("With icon"),
    0,
  );
  expect(
    (await textLeft("Plain child")) - (await textLeft("Without icon")),
  ).toBeCloseTo(16, 0);
});

test("should render the active marker 4px wide, 20px tall and vertically centred", async ({
  mount,
  page,
}) => {
  await mount(<ActiveItem />);

  const marker = await page
    .getByRole("link", { name: "Home" })
    .evaluate((el) => {
      const style = getComputedStyle(el, "::before");
      return {
        width: style.width,
        height: style.height,
        borderRadius: style.borderRadius,
        top: style.top,
        transform: style.transform,
      };
    });

  expect(marker).toEqual({
    width: "4px",
    height: "20px",
    borderRadius: "2px",
    top: "20px",
    transform: "matrix(1, 0, 0, 1, 0, -10)",
  });
});

test.describe("when collapsed", () => {
  test("should keep portalled dialog keyboard and link events out of the flyout handlers", async ({
    mount,
    page,
  }) => {
    await mount(<CollapsedMenuWithPortalledChildDialog />);
    const parent = page.getByRole("button", { name: "Actions", exact: true });
    await parent.focus();
    await page.keyboard.press("Enter");
    const opener = page.getByRole("button", { name: "Open child dialog" });
    await expect(opener).toBeFocused();
    await page.keyboard.press("Enter");
    const dialog = page.getByRole("dialog", {
      name: "Child dialog",
      exact: true,
    });
    await expect(dialog).toBeVisible();
    const link = page.getByRole("link", { name: "Dialog link" });
    await link.focus();
    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Next dialog control" }),
    ).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(link).toBeFocused();
    await link.click();
    await expect(
      page.getByRole("status", { name: "Dialog link activations" }),
    ).toHaveText("1");
    await expect(dialog).toBeVisible();
    await expect(page.getByTestId("vertical-menu-flyout")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
    await expect(
      page.getByRole("group", { name: "Actions", exact: true }),
    ).toBeVisible();
  });

  test("should leave Escape and focus to a dialog opened by a flyout action", async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuWithActionDialog />);
    const parent = page.getByRole("button", { name: "Actions", exact: true });
    await parent.focus();
    await page.keyboard.press("Enter");
    const action = page.getByRole("button", { name: "Open action dialog" });
    await expect(action).toBeFocused();
    await page.keyboard.press("Enter");

    const dialog = page.getByRole("dialog", {
      name: "Action dialog",
      exact: true,
    });
    await expect(dialog).toBeVisible();
    await page
      .getByRole("button", { name: "Dialog action", exact: true })
      .click();
    await expect(page.getByTestId("vertical-menu-flyout")).toHaveCount(1);
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(
      page.getByRole("group", { name: "Actions", exact: true }),
    ).toBeVisible();
    await expect(action).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("group", { name: "Actions", exact: true }),
    ).toBeHidden();
    await expect(parent).toBeFocused();
  });

  test("should not let a hovered label intercept Escape in a separate non-modal dialog", async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuWithActionDialog nonModalDialog />);
    const opener = page.getByRole("button", { name: "Open separate dialog" });
    await opener.focus();
    await page.getByRole("link", { name: "Home" }).hover();
    await expect(page.getByTestId("vertical-menu-item-label")).toHaveText(
      "Home",
    );
    await opener.press("Enter");
    const dialog = page.getByRole("dialog", {
      name: "Action dialog",
      exact: true,
    });
    await expect(dialog).toBeVisible();
    await page
      .getByRole("button", { name: "Dialog action", exact: true })
      .focus();
    await expect(page.getByTestId("vertical-menu-item-label")).toHaveCount(1);

    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test("should skip non-focusable flyout entries and preserve focus after client-side navigation", async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuReviewCases />);
    const parent = page.getByRole("button", { name: "Transactions" });
    await parent.focus();
    await page.keyboard.press("Enter");
    const first = page.getByRole("link", { name: "Draft", exact: true });
    const last = page.getByRole("link", { name: "Completed", exact: true });
    await expect(first).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(last).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(first).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(last).toBeFocused();
    await page.keyboard.press("Shift+Tab");
    await expect(first).toBeFocused();

    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("status", { name: "Navigation result" }),
    ).toHaveText("Draft");
    await expect(
      page.getByRole("group", { name: "Transactions" }),
    ).toBeHidden();
    await expect(parent).toBeFocused();
  });

  test("should name and position labels for custom links without forwarded refs or handlers", async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuReviewCases />);
    const link = page.getByRole("link", { name: "Custom link", exact: true });
    const label = page.getByTestId("vertical-menu-item-label");
    await link.hover();
    await expect(label).toHaveText("Custom link");
    const railBox = await page.getByRole("navigation").boundingBox();
    const labelBox = await label.boundingBox();
    expect(labelBox?.x).toBeCloseTo(
      (railBox?.x ?? 0) + (railBox?.width ?? 0),
      0,
    );

    await page.mouse.move(600, 600);
    await expect(label).toBeHidden();
    await page.keyboard.press("Tab");
    await expect(link).toBeFocused();
    await expect(label).toHaveText("Custom link");
    await page.keyboard.press("Escape");
    await expect(label).toBeHidden();
    await expect(link).toBeFocused();
  });

  test("should keep the label hoverable beside the rail", async ({
    mount,
    page,
  }) => {
    await mount(<CollapsedVerticalMenu />);
    const link = page.getByRole("link", { name: "Home" });
    const label = page.getByTestId("vertical-menu-item-label");
    await link.hover();
    await expect(label).toHaveText("Home");
    await expect(label).toHaveAttribute("data-floating-placement", "right");
    const labelCenter = await label.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return {
        x: bounds.x + bounds.width / 2,
        y: bounds.y + bounds.height / 2,
      };
    });
    await page.mouse.move(labelCenter.x, labelCenter.y, { steps: 12 });
    await expect(label).toBeVisible();
    expect(await label.evaluate((element) => element.matches(":hover"))).toBe(
      true,
    );

    await page.keyboard.press("Escape");
    await expect(label).toBeHidden();
    await link.hover();
    await expect(label).toBeVisible();
    await page.mouse.move(600, 600);
    await expect(label).toBeHidden();
  });

  test("should dismiss the item label on Escape after focus", async ({
    mount,
    page,
  }) => {
    await mount(<CollapsedVerticalMenu />);

    const home = page.getByRole("link", { name: "Home" });
    const label = page.getByTestId("vertical-menu-item-label");

    await page.keyboard.press("Tab");
    await expect(home).toBeFocused();

    await expect(label).toBeVisible();
    await expect(label).toHaveText("Home");

    await page.keyboard.press("Escape");

    await expect(label).toBeHidden();
    await expect(home).toBeFocused();
  });

  test("should dismiss a hovered label on Escape without moving focus and reopen it on re-entry", async ({
    mount,
    page,
  }) => {
    await mount(<CollapsedVerticalMenu />);
    const home = page.getByRole("link", { name: "Home" });
    const banking = page.getByRole("link", { name: "Banking" });
    const label = page.getByTestId("vertical-menu-item-label");

    await page.keyboard.press("Tab");
    await expect(home).toBeFocused();
    await banking.hover();
    await expect(label).toHaveCount(1);
    await expect(label).toHaveText("Banking");
    await expect(label).toBeVisible();

    await page.keyboard.press("ArrowRight");
    await expect(label).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(label).toBeHidden();
    await expect(home).toBeFocused();
    expect(await banking.evaluate((element) => element.matches(":hover"))).toBe(
      true,
    );

    await page.mouse.move(600, 600);
    await expect(label).toHaveCount(0);
    await banking.hover();
    await expect(label).toBeVisible();
    await expect(home).toBeFocused();
  });

  test("should show a single label, prioritise hover, and restore the focused label after leaving", async ({
    mount,
    page,
  }) => {
    await mount(<CollapsedVerticalMenu />);
    const home = page.getByRole("link", { name: "Home" });
    const banking = page.getByRole("link", { name: "Banking" });
    const label = page.getByTestId("vertical-menu-item-label");
    await page.keyboard.press("Tab");
    await expect(label).toHaveCount(1);
    await expect(label).toHaveText("Home");

    await banking.hover();
    await expect(label).toHaveCount(1);
    await expect(label).toHaveText("Banking");
    await expect(home).toBeFocused();
    const center = await label.evaluate((element) => {
      const bounds = element.getBoundingClientRect();
      return {
        x: bounds.x + bounds.width / 2,
        y: bounds.y + bounds.height / 2,
      };
    });
    await page.mouse.move(center.x, center.y, { steps: 12 });
    await expect(label).toHaveCount(1);
    await expect(label).toHaveText("Banking");

    await page.mouse.move(600, 600);
    await expect(label).toHaveCount(1);
    await expect(label).toHaveText("Home");
    await expect(home).toBeFocused();
  });

  test("should show a newly focused label after Escape dismissed the focus and hover labels", async ({
    mount,
    page,
  }) => {
    await mount(<CollapsedVerticalMenu />);
    const label = page.getByTestId("vertical-menu-item-label");
    await page.keyboard.press("Tab");
    await page.getByRole("link", { name: "Banking" }).hover();
    await expect(label).toHaveCount(1);
    await expect(label).toHaveText("Banking");
    await page.keyboard.press("Escape");
    await expect(label).toHaveCount(0);
    const banking = page.getByRole("link", { name: "Banking" });
    expect(await banking.evaluate((element) => element.matches(":hover"))).toBe(
      true,
    );

    await page.keyboard.press("Tab");
    await expect(
      page.getByRole("button", { name: "Transactions" }),
    ).toBeFocused();
    await expect(label).toHaveCount(1);
    await expect(label).toHaveText("Transactions");
    expect(await banking.evaluate((element) => element.matches(":hover"))).toBe(
      true,
    );
  });

  test("should let another navigation control handle Escape while a label is hovered", async ({
    mount,
    page,
  }) => {
    await mount(<VerticalMenuWithOtherControl />);
    const control = page.getByRole("button", {
      name: "Other navigation control",
    });
    await control.focus();
    await page.getByRole("link", { name: "Home" }).hover();
    const label = page.getByTestId("vertical-menu-item-label");
    await expect(label).toHaveText("Home");

    await page.keyboard.press("Escape");
    await expect(
      page.getByRole("status", { name: "Escape events" }),
    ).toHaveText("1");
    await expect(control).toBeFocused();
    await expect(label).toHaveCount(0);
  });

  test("should show the item title beside the rail on keyboard focus", async ({
    mount,
    page,
  }) => {
    await mount(<CollapsedVerticalMenu />);

    await page.keyboard.press("Tab");

    const home = page.getByRole("link", { name: "Home" });
    const label = page.locator('[data-role="vertical-menu-item-label"]');
    await expect(home).toBeFocused();
    await expect(label).toHaveText("Home");

    const navBox = await page.getByRole("navigation").boundingBox();
    const labelBox = await label.boundingBox();
    // The label sits on the rail's edge, with its arrow overlapping the rail.
    expect(
      (labelBox?.x ?? 0) - ((navBox?.x ?? 0) + (navBox?.width ?? 0)),
    ).toBeCloseTo(0, 0);
    await expect(label).toHaveCSS("border-radius", "6px");
    await checkAccessibility(page);
  });

  test("should open the flyout beside the rail from the keyboard, keep Tab inside it, and return focus on Escape", async ({
    mount,
    page,
  }) => {
    await mount(<CollapsedVerticalMenu />);

    const parent = page.getByRole("button", { name: "Transactions" });
    await parent.focus();
    await page.keyboard.press("Enter");

    const flyout = page.getByRole("group", { name: "Transactions" });
    await expect(flyout).toBeVisible();
    await expect(page.getByRole("link", { name: "Draft" })).toBeFocused();

    await waitForAnimationEnd(flyout);
    const navBox = await page.getByRole("navigation").boundingBox();
    const flyoutBox = await flyout.boundingBox();
    expect(
      (flyoutBox?.x ?? 0) - ((navBox?.x ?? 0) + (navBox?.width ?? 0)),
    ).toBeCloseTo(8, 0);

    await page.keyboard.press("Tab");
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Draft" })).toBeFocused();

    await page.keyboard.press("Escape");
    await expect(flyout).toBeHidden();
    await expect(parent).toBeFocused();
  });

  test("should keep the flyout a fixed width and wrap long titles", async ({
    mount,
    page,
  }) => {
    await mount(<CollapsedVerticalMenu />);

    await page.getByRole("button", { name: "Transactions" }).click();

    const flyout = page.getByRole("group", { name: "Transactions" });
    await expect(flyout).toHaveCSS("width", "210px");

    const short = await page.getByRole("link", { name: "Draft" }).boundingBox();
    const long = await page
      .getByRole("link", {
        name: "A long item title that wraps inside the flyout",
      })
      .boundingBox();
    expect(long?.height).toBeGreaterThan(short?.height ?? 0);
  });

  test("should scroll the flyout when it is taller than the viewport", async ({
    mount,
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 120 });
    await mount(<CollapsedVerticalMenu />);

    await page.getByRole("button", { name: "Transactions" }).click();

    const flyout = page.getByRole("group", { name: "Transactions" });
    const flyoutBox = await flyout.boundingBox();
    expect(flyoutBox?.height).toBeLessThanOrEqual(120);
    await expect(flyout).toHaveCSS("overflow-y", "auto");
  });

  test("should reach and activate the last item in a tall flyout using the keyboard", async ({
    mount,
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 240 });
    await mount(<CollapsedVerticalMenu withTallFlyout />);

    await page.getByRole("button", { name: "Transactions" }).focus();
    await page.keyboard.press("Enter");
    const flyout = page.getByRole("group", { name: "Transactions" });
    await waitForAnimationEnd(flyout);
    await expect(page.getByRole("link", { name: "Draft" })).toBeFocused();
    expect(
      await flyout.evaluate(
        (element) => element.scrollHeight > element.clientHeight,
      ),
    ).toBe(true);

    // Shift+Tab wraps to the last item and should scroll it into view.
    await page.keyboard.press("Shift+Tab");
    const lastItem = page.getByRole("link", {
      name: "Extra item 20",
      exact: true,
    });
    await expect(lastItem).toBeFocused();
    await expect(lastItem).toBeInViewport();
    expect(
      await flyout.evaluate((element) => element.scrollTop),
    ).toBeGreaterThan(0);

    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#extra-20$/);
    await expect(flyout).toBeHidden();
  });
});
