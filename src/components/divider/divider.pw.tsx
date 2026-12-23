import React from "react";
import { test, expect } from "../../../playwright/helpers/base-test";
import {
  DividerComponent,
  DarkBackgroundOnInverseDivider,
  DividerInMenu,
} from "./components.test-pw";
import { checkAccessibility } from "../../../playwright/support/helper";

test.describe("Horizontal divider in forced colors", () => {
  for (const inverse of [false, true]) {
    test(`renders a visible border with inverse=${inverse}`, async ({
      mount,
      page,
    }) => {
      await page.emulateMedia({ forcedColors: "active" });
      const component = await mount(
        <div style={{ backgroundColor: "Canvas" }}>
          <DividerComponent type="horizontal" inverse={inverse} />
        </div>,
      );
      const divider = component.getByTestId("divider");

      expect(
        await page.evaluate(
          () => matchMedia("(forced-colors: active)").matches,
        ),
      ).toBe(true);
      await expect(divider).toBeVisible();
      await expect(divider).toHaveCSS("border-bottom-style", "solid");
      await expect(divider).toHaveCSS("border-bottom-width", "1px");
      const borderColor = await divider.evaluate(
        (element) => getComputedStyle(element).borderBottomColor,
      );
      const backgroundColor = await component.evaluate(
        (element) => getComputedStyle(element).backgroundColor,
      );
      expect(borderColor).not.toBe(backgroundColor);
      expect(borderColor).not.toBe("rgba(0, 0, 0, 0)");
    });
  }
});

test.describe("Accessibility tests for Divider component", () => {
  test("should pass accessibility checks for the default vertical divider", async ({
    mount,
    page,
  }) => {
    await mount(<DividerComponent />);

    await checkAccessibility(page);
  });

  test("should pass accessibility checks for the inverse divider on a dark background", async ({
    mount,
    page,
  }) => {
    await mount(<DarkBackgroundOnInverseDivider />);

    await checkAccessibility(page);
  });

  test("should pass accessibility checks when passed as a child of Menu", async ({
    mount,
    page,
  }) => {
    await mount(<DividerInMenu />);

    await checkAccessibility(page);
  });
});
