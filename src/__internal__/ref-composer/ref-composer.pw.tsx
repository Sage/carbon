import React from "react";
import { test, expect } from "@playwright/experimental-ct-react";
import RerenderControl, { ControlKind } from "./components.test-pw";

const examples: [ControlKind, string | RegExp, "combobox" | "button"][] = [
  ["search", "Search control", "combobox"],
  ["split", "More actions", "button"],
  ["multi", /More actions/, "button"],
  ["select", "Select control", "combobox"],
];

examples.forEach(([kind, name, role]) => {
  test(`${kind} preserves control focus across parent rerenders`, async ({
    mount,
    page,
  }) => {
    await mount(<RerenderControl kind={kind} />);
    const control = page.getByRole(role, { name, exact: true });
    await control.focus();
    await page.getByRole("button", { name: "Rerender parent" }).click();
    await expect(page.getByRole("status", { name: "Generation" })).toHaveText(
      "1",
    );
    await expect(control).toBeFocused();
  });
});

(["split", "multi"] as const).forEach((kind) => {
  test(`${kind} opens its menu after a parent rerender`, async ({
    mount,
    page,
  }) => {
    await mount(<RerenderControl kind={kind} />);
    await page.getByRole("button", { name: "Rerender parent" }).click();
    await page
      .getByRole("button", { name: /More actions/, exact: true })
      .click();
    await expect(
      page.getByRole("button", { name: "Other action" }),
    ).toBeVisible();
  });
});

test("select opens its options after a parent rerender", async ({
  mount,
  page,
}) => {
  await mount(<RerenderControl kind="select" />);
  await page.getByRole("button", { name: "Rerender parent" }).click();
  await page
    .getByRole("combobox", { name: "Select control" })
    .press("ArrowDown");
  await expect(page.getByRole("option", { name: "One" })).toBeVisible();
});
