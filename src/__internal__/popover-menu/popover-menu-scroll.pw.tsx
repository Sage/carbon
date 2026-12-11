import React from "react";
import { test, expect } from "../../../playwright/helpers/base-test";
import { PopoverMenuScrollExample } from "./components.test-pw";

for (const strategy of ["absolute", "fixed"] as const) {
  for (const disablePortal of [false, true]) {
    for (const grouped of [false, true]) {
      test(`scrolls only the owning list (strategy=${strategy}, disablePortal=${disablePortal}, grouped=${grouped})`, async ({
        mount,
        page,
      }) => {
        await mount(
          <PopoverMenuScrollExample
            strategy={strategy}
            disablePortal={disablePortal}
            grouped={grouped}
          />,
        );
        const host = page.getByRole("region", { name: "Scroll host" });
        await host.evaluate((element) => {
          element.scrollTop = 180;
        });
        await page.evaluate(() => window.scrollTo(0, 1478));
        const scrollBefore = await host.evaluate((element) => ({
          host: element.scrollTop,
          page: window.scrollY,
        }));
        const control = page.getByRole("combobox", { name: "Scroll dropdown" });
        await control.click();
        const list = page.locator(
          '[data-component="scroll-wrapper"] > [role="listbox"]',
        );

        const expectVisibleInList = async (name: string) => {
          const option = page.getByRole("option", { name, exact: true });
          await expect(option).toBeVisible();
          await expect
            .poll(async () => {
              const viewport = await list.boundingBox();
              const item = await option.boundingBox();
              return (
                !!viewport &&
                !!item &&
                item.y >= viewport.y - 1 &&
                item.y + item.height <= viewport.y + viewport.height + 1
              );
            })
            .toBe(true);
          expect(
            await host.evaluate((element) => ({
              host: element.scrollTop,
              page: window.scrollY,
            })),
          ).toEqual(scrollBefore);
          await expect(control).toBeFocused();
        };

        await expectVisibleInList("Option 19");
        await expect(control).toHaveAttribute(
          "aria-activedescendant",
          "scroll-option-18",
        );
        await expect(page.getByTestId("menu-wrapper")).toHaveAttribute(
          "data-floating-placement",
        );
        for (const [key, name] of [
          ["End", "Option 30"],
          ["Home", "Option 1"],
          ["PageDown", "Option 11"],
          ["PageUp", "Option 1"],
          ["ArrowDown", "Option 2"],
          ["ArrowUp", "Option 1"],
        ]) {
          await control.press(key);
          await expectVisibleInList(name);
        }
        await control.press("Escape");
        await expect(list).toHaveCount(0);
        await control.click();
        await expectVisibleInList("Option 19");
      });
    }
  }
}
