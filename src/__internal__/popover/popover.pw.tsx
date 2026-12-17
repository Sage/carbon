import React from "react";
import type { Locator } from "@playwright/test";
import { test, expect } from "../../../playwright/helpers/base-test";
import FloatingChildReplacement, { PopoverInFlex } from "./components.test-pw";

const getBox = async (locator: Locator) => {
  const box = await locator.boundingBox();
  expect(box).not.toBeNull();
  return box as NonNullable<typeof box>;
};

for (const override of [false, true]) {
  test(`repositions a replaced floating child (override=${override})`, async ({
    mount,
    page,
  }) => {
    const component = await mount(
      <FloatingChildReplacement override={override} />,
    );
    const anchor = page.getByRole("button", { name: "Anchor", exact: true });
    await expect(
      page.getByText("Floating original", { exact: true }),
    ).toHaveAttribute("data-floating-placement");

    await component.update(
      <FloatingChildReplacement override={override} replacement />,
    );

    const floating = page.getByText("Floating replacement", { exact: true });
    await expect(floating).toHaveAttribute("data-floating-placement");
    const alignmentError = async () => {
      const anchorBox = await getBox(anchor);
      const floatingBox = await getBox(floating);
      return Math.max(
        Math.abs(
          anchorBox.x + anchorBox.width - floatingBox.x - floatingBox.width,
        ),
        Math.abs(anchorBox.y + anchorBox.height - floatingBox.y),
      );
    };
    await expect.poll(alignmentError).toBeLessThanOrEqual(1);

    await component.update(
      <FloatingChildReplacement
        override={override}
        replacement
        anchorWidth={180}
      />,
    );

    await expect.poll(alignmentError).toBeLessThanOrEqual(1);
  });
}

test("opening a popover does not change spacing in a flex container", async ({
  mount,
  page,
}) => {
  await mount(<PopoverInFlex />);
  const adjacent = page.getByText("Adjacent content");
  const before = await getBox(adjacent);

  await page.getByRole("button", { name: "Toggle popover" }).click();
  await expect(page.getByText("Popover content")).toBeVisible();
  const after = await getBox(adjacent);
  expect(after.x).toBeCloseTo(before.x, 1);
});
