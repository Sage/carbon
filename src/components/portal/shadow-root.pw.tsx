import React from "react";
import { test, expect } from "@playwright/experimental-ct-react";
import type { Locator, Page } from "@playwright/test";
import ShadowRootFixture, { OverlayFamily } from "./shadow-root.test-pw";

const openSelect = async (page: Page) => {
  await page.getByRole("combobox").focus();
  await page.getByRole("combobox").press("ArrowDown");
};
const openMenu = async (page: Page) => {
  await page.getByRole("button", { name: "Menu trigger" }).click();
};

const families: {
  family: OverlayFamily;
  getOverlay: (target: Locator) => Locator;
  show?: (page: Page) => Promise<void>;
  afterThemeChange?: (page: Page) => Promise<void>;
}[] = [
  { family: "dialog", getOverlay: (target) => target.getByRole("dialog") },
  { family: "sidebar", getOverlay: (target) => target.getByRole("dialog") },
  { family: "toast", getOverlay: (target) => target.getByText("Shadow toast") },
  { family: "tooltip", getOverlay: (target) => target.getByRole("tooltip") },
  {
    family: "popover",
    getOverlay: (target) => target.getByText("Popover content"),
  },
  {
    family: "menu",
    getOverlay: (target) =>
      target.getByRole("link", { name: "Shadow menu item" }),
    show: openMenu,
    afterThemeChange: openMenu,
  },
  {
    family: "select",
    getOverlay: (target) =>
      target.getByRole("option", { name: "Shadow option" }),
    show: openSelect,
    afterThemeChange: openSelect,
  },
  {
    family: "mentions",
    getOverlay: (target) => target.getByRole("group"),
    show: async (page) => {
      await page.getByRole("textbox").click();
      await page.getByRole("textbox").pressSequentially("@sh");
    },
    afterThemeChange: async (page) => {
      await page.getByRole("textbox").focus();
      await page.getByRole("textbox").press("Backspace");
    },
  },
];

for (const { family, getOverlay, show, afterThemeChange } of families) {
  test(`${family} stays visible, themed and bounded inside a real shadow root`, async ({
    mount,
    page,
  }) => {
    const storage = await page.evaluate(() => ({
      local: { ...localStorage },
      session: { ...sessionStorage },
    }));
    const headStyles = await page.locator("head style").count();
    const component = await mount(<ShadowRootFixture family={family} />, {
      hooksConfig: { skipProviders: true },
    });
    const target = page.locator('[data-role="shadow-portals"]');
    await show?.(page);
    const overlay = getOverlay(target);

    await expect(overlay).toBeVisible();
    const host = page.locator('[data-role="shadow-host"]');
    await expect(host).toHaveCSS("overflow", "auto");
    await expect
      .poll(async () => {
        const box = await host.boundingBox();
        const rect = await overlay.boundingBox();
        return {
          inside:
            !!box &&
            !!rect &&
            rect.width > 0 &&
            rect.height > 0 &&
            rect.x >= box.x &&
            rect.y >= box.y &&
            rect.x + rect.width <= box.x + box.width + 1 &&
            rect.y + rect.height <= box.y + box.height + 1,
          host: box,
          overlay: rect,
        };
      })
      .toMatchObject({ inside: true });

    await expect
      .poll(() =>
        page.evaluate(() => ({
          inert: document.body.hasAttribute("inert"),
          hidden: document.body.getAttribute("aria-hidden"),
          overflow: document.body.style.overflow,
          leaked: document.querySelectorAll(
            ".carbon-portal, .carbon-portal-scoped-tokens-provider",
          ).length,
          globals: Object.keys(window).filter((key) =>
            key.startsWith("__CARBON"),
          ),
        })),
      )
      .toEqual({
        inert: false,
        hidden: null,
        overflow: "",
        leaked: 0,
        globals: [],
      });
    await expect(page.locator('[data-role="outside-witness"]')).toBeVisible();
    await expect(page.locator("head style")).toHaveCount(headStyles);

    const token = () =>
      overlay.evaluate((element) =>
        getComputedStyle(element)
          .getPropertyValue("--container-standard-bg-default")
          .trim(),
      );
    const lightToken = await token();
    expect(lightToken).not.toBe("");
    await page.getByRole("button", { name: "Toggle mode" }).click();
    await afterThemeChange?.(page);
    await expect(overlay).toBeVisible();
    await expect.poll(token).not.toBe(lightToken);
    await page.getByRole("button", { name: "Toggle overlay" }).click();
    await expect(target).toBeEmpty();
    await page.getByRole("button", { name: "Toggle overlay" }).click();
    await show?.(page);
    await expect(overlay).toBeVisible();
    await page.getByRole("button", { name: "Toggle overlay" }).click();
    await expect(target).toBeEmpty();
    await component.unmount();
    await expect(host).toHaveCount(0);
    await expect(page.locator("head style")).toHaveCount(headStyles);
    expect(
      await page.evaluate(() => ({
        local: { ...localStorage },
        session: { ...sessionStorage },
      })),
    ).toEqual(storage);
  });
}
