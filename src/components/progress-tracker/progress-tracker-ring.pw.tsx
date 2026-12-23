import React from "react";
import type { Locator } from "@playwright/test";
import { expect, test } from "../../../playwright/helpers/base-test";
import { checkAccessibility } from "../../../playwright/support/helper";
import ProgressTracker from ".";

const boundingBox = async (locator: Locator) => {
  const box = await locator.boundingBox();
  if (!box) throw new Error("Expected a visible element with a bounding box");
  return box;
};

type Box = NonNullable<Awaited<ReturnType<Locator["boundingBox"]>>>;

const isBeside = (left: Box, right: Box) =>
  right.x >= left.x + left.width &&
  right.y < left.y + left.height &&
  right.y + right.height > left.y;

const isBelow = (top: Box, bottom: Box) => bottom.y >= top.y + top.height;

const resize = async (container: Locator, width: number) =>
  container.evaluate((element, w) => {
    element.style.width = `${w}px`;
  }, width);

test("updates the layout as the container narrows and widens", async ({
  mount,
  page,
}) => {
  const component = await mount(
    <div data-role="container" style={{ width: 400 }}>
      <ProgressTracker
        variantType="ring"
        size="extra-small"
        currentProgressLabel="3"
        maxProgressLabel="5"
        description="Descriptive text optional test"
      />
    </div>,
  );
  const ring = component.locator("svg");
  const value = component.locator('[data-element="progress-ring-value"]');
  const description = component.locator(
    '[data-element="progress-tracker-description"]',
  );
  const positions = async () => ({
    ring: await boundingBox(ring),
    value: await boundingBox(value),
    description: await boundingBox(description),
  });

  // When the description fits beside the ring and value, it stays beside the ring.
  await expect
    .poll(async () => {
      const p = await positions();
      return isBeside(p.ring, p.description);
    })
    .toBe(true);
  // When the description would wrap beyond three lines, it moves below the ring.
  await resize(page.getByTestId("container"), 120);
  await expect
    .poll(async () => {
      const p = await positions();
      return isBelow(p.ring, p.description) && isBeside(p.ring, p.value);
    })
    .toBe(true);
  // When the value no longer fits beside the ring, it moves below the ring too.
  await resize(page.getByTestId("container"), 50);
  await expect
    .poll(async () => {
      const p = await positions();
      return isBelow(p.ring, p.value) && isBelow(p.value, p.description);
    })
    .toBe(true);
  // When the description fits beside the ring again, the original layout returns.
  await resize(page.getByTestId("container"), 400);
  await expect
    .poll(async () => {
      const p = await positions();
      return isBeside(p.ring, p.description);
    })
    .toBe(true);
});

test("wraps long description text without overflowing", async ({ mount }) => {
  const description =
    "Extraordinary progress and averylongunbrokenidentifierthatmustremainvisible";
  const component = await mount(
    <div style={{ width: 160 }} lang="en">
      <ProgressTracker
        variantType="ring"
        size="medium"
        labelsPosition="inside"
        description={description}
      />
    </div>,
  );
  const text = component.locator(
    '[data-element="progress-tracker-description"]',
  );
  await expect(text).toHaveText(description);
  const dimensions = await text.evaluate((element) => ({
    width: element.clientWidth,
    scrollWidth: element.scrollWidth,
    height: element.clientHeight,
    lineHeight: parseFloat(getComputedStyle(element).lineHeight),
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width);
  expect(dimensions.height).toBeGreaterThan(dimensions.lineHeight);
});

test("stacks and restores a long description for a medium ring", async ({
  mount,
  page,
}) => {
  const component = await mount(
    <div data-role="container" style={{ width: 800 }}>
      <ProgressTracker
        variantType="ring"
        size="medium"
        currentProgressLabel="3"
        maxProgressLabel="5"
        description="This description has enough words to require more than three lines when the available width is narrow."
      />
    </div>,
  );
  const ring = component.locator("svg");
  const description = component.locator(
    '[data-element="progress-tracker-description"]',
  );
  const positions = async () => ({
    ring: await boundingBox(ring),
    description: await boundingBox(description),
  });
  // A long description moves below the medium ring when it cannot fit beside it,
  // and returns beside it when the available space increases.
  await expect
    .poll(async () => {
      const p = await positions();
      return isBeside(p.ring, p.description);
    })
    .toBe(true);
  await resize(page.getByTestId("container"), 150);
  await expect
    .poll(async () => {
      const p = await positions();
      return isBelow(p.ring, p.description);
    })
    .toBe(true);
  await resize(page.getByTestId("container"), 800);
  await expect
    .poll(async () => {
      const p = await positions();
      return isBeside(p.ring, p.description);
    })
    .toBe(true);
});

for (const size of ["medium", "large"] as const) {
  test(`${size} keeps its inside label within the ring`, async ({
    mount,
    page,
  }) => {
    const component = await mount(
      <ProgressTracker
        variantType="ring"
        size={size}
        labelsPosition="inside"
        currentProgressLabel="3"
        maxProgressLabel="5"
      />,
    );
    await page.evaluate(() => document.fonts.ready);
    const ring = await boundingBox(component.locator("svg"));
    const value = await boundingBox(
      component.locator('[data-element="progress-ring-value"]'),
    );
    expect(value.x).toBeGreaterThanOrEqual(ring.x);
    expect(value.y).toBeGreaterThanOrEqual(ring.y);
    expect(value.x + value.width).toBeLessThanOrEqual(ring.x + ring.width);
    expect(value.y + value.height).toBeLessThanOrEqual(ring.y + ring.height);
  });
}

test("keeps an inside label in the ring when the description stacks", async ({
  mount,
}) => {
  const component = await mount(
    <div style={{ width: 140 }}>
      <ProgressTracker
        variantType="ring"
        size="medium"
        labelsPosition="inside"
        currentProgressLabel="3"
        maxProgressLabel="5"
        description="A long description that needs more than three lines beside the ring at this width."
      />
    </div>,
  );
  const ring = component.locator("svg");
  const value = component.locator('[data-element="progress-ring-value"]');
  const description = component.locator(
    '[data-element="progress-tracker-description"]',
  );
  await expect
    .poll(async () => {
      const r = await boundingBox(ring);
      const d = await boundingBox(description);
      return isBelow(r, d);
    })
    .toBe(true);
  const ringBox = await boundingBox(ring);
  const valueBox = await boundingBox(value);
  expect(valueBox.x).toBeGreaterThanOrEqual(ringBox.x);
  expect(valueBox.y).toBeGreaterThanOrEqual(ringBox.y);
  expect(valueBox.x + valueBox.width).toBeLessThanOrEqual(
    ringBox.x + ringBox.width,
  );
  expect(valueBox.y + valueBox.height).toBeLessThanOrEqual(
    ringBox.y + ringBox.height,
  );
});

test("passes accessibility tests for the ring", async ({ mount, page }) => {
  await mount(<ProgressTracker variantType="ring" progress={50} />);
  await checkAccessibility(page);
});
