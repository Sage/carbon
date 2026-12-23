import React from "react";
import { test, expect } from "../../../playwright/helpers/base-test";
import {
  actionPopover,
  actionPopoverButton,
  actionPopoverInnerItem,
  actionPopoverWrapper,
} from "../../../playwright/components/action-popover";
import { dialog } from "../../../playwright/components/dialog";
import { getDataElementByValue } from "../../../playwright/components/index";
import { checkAccessibility } from "../../../playwright/support/helper";
import { Accordion } from "../../../src/components/accordion";
import {
  ActionPopoverMenuButton,
  RenderButtonProps,
} from "../../../src/components/action-popover";
import {
  ActionPopoverCustom,
  ActionPopoverWithProps,
  ActionPopoverWithDownloadButton,
  Default,
  AdditionalOptions,
  ContentAlignedRight,
  CustomMenuButton,
  DisabledItems,
  DisabledSubmenu,
  DownloadButton,
  Icons,
  InOverflowHiddenContainer,
  KeyboardNavigationRightAlignedSubmenu,
  KeyboardNavigation,
  MenuOpeningAbove,
  MenuNearBottomOfViewport,
  MenuRightAligned,
  NoIcons,
  OpeningAModal,
  Submenu,
  SubmenuPositionedRight,
  ActionPopoverNestedInDialog,
  LongMenuExample,
  ActionPopoverWithDifferentSubmenus,
} from "../../../src/components/action-popover/components.test-pw";

test("holding the open trigger across animation frames closes the menu on release", async ({
  mount,
  page,
}) => {
  await mount(<Default />);
  const trigger = actionPopoverButton(page).first();
  await trigger.click();
  const menu = page.getByRole("list");
  await expect(
    menu.getByRole("button", { disabled: false }).first(),
  ).toBeFocused();

  await trigger.hover();
  await page.mouse.down();
  await page.evaluate(
    () =>
      new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      ),
  );
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.mouse.up();

  await expect(menu).toHaveCount(0);
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
});

test("should close opened submenu by keyboard event when another submenu is opened by click event", async ({
  mount,
  page,
}) => {
  await mount(<ActionPopoverWithDifferentSubmenus />);

  const openButton = page.getByRole("button");
  await openButton.click();

  const businessItem = page
    .getByRole("listitem")
    .filter({ hasText: "Business" });

  const businessSubmenuItem = businessItem
    .getByRole("listitem")
    .filter({ hasText: "Business Sub Menu Item" });

  await businessItem.getByRole("button", { name: /Business/ }).press("Enter");

  await expect(businessSubmenuItem).toBeVisible();

  const emailItem = page.getByRole("listitem").filter({ hasText: "Email" });

  const emailSubmenuItem = emailItem
    .getByRole("listitem")
    .filter({ hasText: "Email Sub Menu Item" });

  await emailItem.getByRole("button", { name: /Email/ }).click();

  await expect(emailSubmenuItem).toBeVisible();

  await expect(businessSubmenuItem).toBeHidden();
});

test("menu and submenu buttons expand to fit their content", async ({
  mount,
  page,
}) => {
  await mount(<ActionPopoverWithDifferentSubmenus />);

  await page.getByRole("button", { name: "Actions" }).click();

  const businessItem = page.getByRole("button", { name: /Business/ });
  await expect(businessItem).toBeVisible();
  expect(
    await businessItem.evaluate(
      (element) => element.clientWidth >= element.scrollWidth,
    ),
  ).toBe(true);

  await businessItem.click();

  const submenuItem = page.getByRole("button", {
    name: "Business Sub Menu Item",
  });
  await expect(submenuItem).toBeVisible();
  expect(
    await submenuItem.evaluate(
      (element) => element.clientWidth >= element.scrollWidth,
    ),
  ).toBe(true);
});

test("positions the submenu flush against the edge of the parent menu", async ({
  mount,
  page,
}) => {
  await mount(<ActionPopoverWithDifferentSubmenus />);

  await page.getByRole("button", { name: "Actions" }).click();
  await page.getByRole("button", { name: /Business/ }).click();
  await expect(
    page.getByRole("button", { name: "Business Sub Menu Item" }),
  ).toBeVisible();

  const menus = page.locator('[data-role="menu-wrapper"]');
  const parentMenu = await menus.nth(0).boundingBox();
  const submenu = await menus.nth(1).boundingBox();

  expect(submenu?.x).toBeCloseTo(
    (parentMenu?.x ?? 0) + (parentMenu?.width ?? 0),
    0,
  );
});

test.describe("test menu animations", () => {
  // ensure menu does not flip mid-reveal and renders in its final position
  test("keeps the menu flipped above its trigger while revealing near the bottom of the viewport", async ({
    mount,
    page,
  }) => {
    await page.setViewportSize({ width: 1200, height: 400 });
    await mount(<MenuNearBottomOfViewport />);

    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.evaluate(() => {
      document.addEventListener("transitionrun", ({ target }) => {
        if (
          target instanceof Element &&
          target.matches('[data-role="menu-content"]')
        ) {
          target.getAnimations().forEach((animation) => animation.pause());
        }
      });
    });

    await actionPopoverButton(page).click();

    const menu = actionPopover(page);
    const menuContent = page.getByTestId("menu-content");
    await expect
      .poll(() =>
        menuContent.evaluate((element) =>
          element
            .getAnimations()
            .some((animation) => animation.playState === "paused"),
        ),
      )
      .toBe(true);

    // advance by less than the reveal timer to let the menu reposition
    await page.clock.runFor(50);
    await expect(menu).toHaveAttribute("data-floating-placement", "top-end");

    await page.clock.resume();

    await expect(menuContent).toHaveCSS("transition-duration", "0s");
    await expect(menu).toHaveAttribute("data-floating-placement", "top-end");
    await expect(page.getByRole("list")).toBeInViewport({ ratio: 1 });
  });

  test("renders the menu without a reveal when reduced motion is preferred", async ({
    mount,
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await mount(<Default />);

    await actionPopoverButton(page).first().click();

    await expect(page.getByTestId("menu-content")).toHaveCSS(
      "transition-duration",
      "0s",
    );
    await expect(page.getByRole("list")).toBeInViewport({ ratio: 1 });
  });
});

test.describe("check functionality for ActionPopover component", () => {
  test("should render component", async ({ mount, page }) => {
    await mount(<ActionPopoverCustom />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    const actionPopoverElement = actionPopover(page).first();
    await expect(actionPopoverElement).toBeVisible();
  });

  test("should open and focus last element when up keyboard key is used to open menu", async ({
    mount,
    page,
  }) => {
    await mount(<LongMenuExample />);
    await page.setViewportSize({ width: 600, height: 600 });

    const actionPopoverButtonElement = actionPopoverButton(page).first();
    await actionPopoverButtonElement.press("ArrowUp");
    const focusedElement = page.locator("*:focus");

    await expect(focusedElement).toContainText("Download CSV");
    await expect(focusedElement).toBeVisible();
  });

  test("should render component in a hidden container", async ({
    mount,
    page,
  }) => {
    await mount(
      <Accordion title="Heading">
        <ActionPopoverCustom />
      </Accordion>,
    );
    const accordionDefaultTitleElement = page.getByRole("button", {
      name: "Heading",
    });
    await accordionDefaultTitleElement.press("Enter");
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    const actionPopoverElement = actionPopover(page).first();
    await expect(actionPopoverElement).toBeVisible();
  });

  test("when download prop is passed to an item, the item has the 'download' property and clicking it downloads the referenced file", async ({
    mount,
    page,
  }, testInfo) => {
    await mount(<ActionPopoverWithDownloadButton />);

    // open ActionPopover
    await actionPopoverButton(page).click();

    // check download item has 'download' property
    const downloadItem = page.getByRole("link", { name: "Download" });
    await expect(downloadItem).toHaveAttribute("download", "");

    // click download item and wait for download to start
    const [download] = await Promise.all([
      page.waitForEvent("download"),
      downloadItem.click(),
    ]);

    // open and check file contents to verify if download was a success
    const file = testInfo.outputPath(download.suggestedFilename());
    await download.saveAs(file);
    await page.goto(`file:///${file}`);
    await expect(page.locator("body")).toHaveText(
      "This is some example text in a file to test downloading functionality.",
    );
  });

  test("hides and restores the menu when page scrolling clips its trigger", async ({
    mount,
    page,
  }) => {
    await page.setViewportSize({
      width: 700,
      height: 300,
    });
    await mount(
      <Accordion mt="300px" title="Heading">
        <ActionPopoverCustom />
      </Accordion>,
    );
    const accordionDefaultTitleElement = page.getByRole("button", {
      name: "Heading",
    });
    await accordionDefaultTitleElement.press("Enter");
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    const actionPopoverElement = actionPopover(page).first();
    await actionPopoverButtonElement.scrollIntoViewIfNeeded();
    await expect(actionPopoverElement).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, 0));

    await expect(actionPopoverButtonElement).not.toBeInViewport();
    await expect(actionPopoverElement).toBeHidden();
    await expect(actionPopoverElement).toBeAttached();
    await expect(actionPopoverButtonElement).toHaveAttribute(
      "aria-expanded",
      "true",
    );
    await actionPopoverButtonElement.scrollIntoViewIfNeeded();

    await expect(actionPopoverElement).toBeVisible();
  });
});

test.describe("check props for ActionPopover component", () => {
  test("should render with unique id", async ({ mount, page }) => {
    await mount(<ActionPopoverWithProps id="playwright" />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    const actionPopoverWrapperElement = actionPopoverWrapper(page);
    await expect(actionPopoverWrapperElement).toHaveAttribute(
      "id",
      "playwright",
    );
  });

  (
    [
      [true, "bottom-start"],
      [false, "bottom-end"],
    ] as [boolean, string][]
  ).forEach(([rightAlignMenu, placement]) => {
    test(`should render with rightAlignMenu set to ${rightAlignMenu}`, async ({
      mount,
      page,
    }) => {
      await mount(<ActionPopoverWithProps rightAlignMenu={rightAlignMenu} />);
      const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
      await actionPopoverButtonElement.click();
      const actionPopoverElement = actionPopover(page).first();
      await expect(actionPopoverElement).toHaveAttribute(
        "data-floating-placement",
        placement,
      );
    });
  });

  test("should render with aria-label prop", async ({ mount, page }) => {
    await mount(<ActionPopoverWithProps aria-label="test-aria-label" />);
    await expect(actionPopoverButton(page).nth(0)).toHaveAttribute(
      "aria-label",
      "test-aria-label",
    );
  });
});

test.describe("Accessibility tests for ActionPopover", () => {
  test("should pass accessibility tests with custom button", async ({
    mount,
    page,
  }) => {
    await mount(
      <ActionPopoverWithProps
        renderButton={({
          tabIndex,
          "data-element": dataElement,
          ariaAttributes,
        }: RenderButtonProps) => (
          <ActionPopoverMenuButton
            buttonType="tertiary"
            iconType="dropdown"
            iconPosition="after"
            size="small"
            tabIndex={tabIndex}
            data-element={dataElement}
            ariaAttributes={ariaAttributes}
          >
            More
          </ActionPopoverMenuButton>
        )}
      />,
    );
    await checkAccessibility(page);
  });

  test("should pass accessibility tests in default example", async ({
    mount,
    page,
  }) => {
    await mount(<Default />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with icons", async ({
    mount,
    page,
  }) => {
    await mount(<Icons />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with disabled items", async ({
    mount,
    page,
  }) => {
    await mount(<DisabledItems />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with menu right aligned", async ({
    mount,
    page,
  }) => {
    await mount(<MenuRightAligned />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with item content right aligned", async ({
    mount,
    page,
  }) => {
    await mount(<ContentAlignedRight />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with a right submenu position", async ({
    mount,
    page,
  }) => {
    await mount(<SubmenuPositionedRight />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with no icons", async ({
    mount,
    page,
  }) => {
    await mount(<NoIcons />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with custom menu button", async ({
    mount,
    page,
  }) => {
    await mount(<CustomMenuButton />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with submenu", async ({
    mount,
    page,
  }) => {
    await mount(<Submenu />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    const submenuTrigger = actionPopoverInnerItem(page, 0);
    await submenuTrigger.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with disabled submenu", async ({
    mount,
    page,
  }) => {
    await mount(<DisabledSubmenu />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with menu opening above", async ({
    mount,
    page,
  }) => {
    await mount(<MenuOpeningAbove />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with keyboard navigation", async ({
    mount,
    page,
  }) => {
    await mount(<KeyboardNavigation />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with keyboard navigation in right aligned submenu", async ({
    mount,
    page,
  }) => {
    await mount(<KeyboardNavigationRightAlignedSubmenu />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    const submenuTrigger = actionPopoverInnerItem(page, 0);
    await submenuTrigger.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with additional options", async ({
    mount,
    page,
  }) => {
    await mount(<AdditionalOptions />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests with download button", async ({
    mount,
    page,
  }) => {
    await mount(<DownloadButton />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests in overflow hidden container", async ({
    mount,
    page,
  }) => {
    await mount(<InOverflowHiddenContainer />);
    const accordionIcon = getDataElementByValue(page, "accordion-icon");
    await accordionIcon.click();
    await checkAccessibility(
      page,
      page.getByTestId("accordion-content-container"),
    );
  });

  test("should pass accessibility tests when opening a modal", async ({
    mount,
    page,
  }) => {
    await mount(<OpeningAModal />);
    const actionPopoverButtonElement = actionPopoverButton(page).nth(0);
    await actionPopoverButtonElement.click();
    await checkAccessibility(page);
  });
});

test.describe("when nested inside a Dialog component", () => {
  test("Escape closes the main menu before the dialog", async ({
    mount,
    page,
  }) => {
    await mount(<ActionPopoverNestedInDialog />);
    const dialogElement = dialog(page);
    await expect(dialogElement).toBeFocused();
    const trigger = actionPopoverButton(page).nth(0);
    await trigger.click();

    await page.keyboard.press("Escape");

    await expect(actionPopover(page)).toBeHidden();
    await expect(dialogElement).toBeVisible();
    await expect(trigger).toBeFocused();

    await page.keyboard.press("Escape");

    await expect(dialogElement).toBeHidden();
  });

  test("Escape closes the submenu, main menu and dialog separately", async ({
    mount,
    page,
  }) => {
    await mount(<ActionPopoverNestedInDialog withSubmenu />);
    const dialogElement = dialog(page);
    await expect(dialogElement).toBeFocused();
    const trigger = actionPopoverButton(page).nth(0);
    await trigger.click();
    const parentItem = page.getByRole("button", { name: /Email Invoice/ });
    await parentItem.click();
    const submenuItem = page.getByRole("button", { name: "Submenu item" });
    await expect(submenuItem).toBeFocused();
    const caretSpacing = await parentItem.evaluate((button) => {
      const caret = button.querySelector('[data-element="submenu-icon"]');
      if (!caret) throw new Error("Expected a submenu caret");
      return {
        inset:
          button.getBoundingClientRect().right -
          caret.getBoundingClientRect().right,
        expectedInset: parseFloat(getComputedStyle(button).paddingRight),
      };
    });
    expect(
      Math.abs(caretSpacing.inset - caretSpacing.expectedInset),
    ).toBeLessThan(1);
    await expect(
      parentItem.locator('[data-role="button-child-container"]'),
    ).toHaveCSS("justify-content", "start");
    await expect(
      submenuItem.locator('[data-role="button-child-container"]'),
    ).toHaveCSS("justify-content", "start");

    await page.keyboard.press("Escape");

    await expect(submenuItem).toBeHidden();
    await expect(parentItem).toBeFocused();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(dialogElement).toBeVisible();

    await page.keyboard.press("Escape");

    await expect(actionPopover(page)).toBeHidden();
    await expect(dialogElement).toBeVisible();
    await expect(trigger).toBeFocused();

    await page.keyboard.press("Escape");

    await expect(dialogElement).toBeHidden();
  });
});
