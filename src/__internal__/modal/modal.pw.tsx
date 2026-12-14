import React from "react";
import type { Locator } from "@playwright/test";
import { test, expect } from "../../../playwright/helpers/base-test";
import Modal from "./modal.component";
import ModalWithFocusTrap from "./modal-focus.test-pw";

const pauseAnimations = (content: Locator) =>
  content.evaluate((element) => {
    element.getAnimations().forEach((animation) => animation.pause());
  });

const finishAnimations = (content: Locator) =>
  content.evaluate((element) => {
    element.getAnimations().forEach((animation) => animation.finish());
  });

// Proves a paused transition is not completed by the old 300 ms timeout
const expectClosedUntilFinished = async (modal: Locator, content: Locator) => {
  await pauseAnimations(content);
  await expect(modal).toHaveAttribute("data-state", "closed");
  // eslint-disable-next-line playwright/no-wait-for-timeout
  await modal.page().waitForTimeout(500);
  await expect(modal).toHaveAttribute("data-state", "closed");
  await finishAnimations(content);
  await expect(modal).toHaveAttribute("data-state", "open");
};

for (const enableBackgroundUI of [false, true]) {
  test(`modal waits for content opacity with enableBackgroundUI=${enableBackgroundUI}`, async ({
    mount,
    page,
  }) => {
    await mount(
      <Modal open enableBackgroundUI={enableBackgroundUI}>
        <button type="button">Content</button>
      </Modal>,
    );

    const modal = page.locator('[data-component="modal"]');
    const content = modal.locator(".modal-appear-active");
    await expect(content).toHaveCount(1);
    await expectClosedUntilFinished(modal, content);
  });
}

test("modal opens when transitions are disabled", async ({ mount, page }) => {
  await page.addStyleTag({ content: "* { transition: none !important; }" });
  await mount(
    <Modal open enableBackgroundUI>
      <button type="button">Content</button>
    </Modal>,
  );
  await expect(page.locator('[data-component="modal"]')).toHaveAttribute(
    "data-state",
    "open",
  );
});

test("focus moves into the modal after its content transition finishes", async ({
  mount,
  page,
}) => {
  await mount(<ModalWithFocusTrap />);
  const content = page.locator(".modal-appear-active");
  await pauseAnimations(content);
  const target = page.getByTestId("focus-target");
  await expect(target).not.toBeFocused();
  await finishAnimations(content);
  await expect(target).toBeFocused();
});

test("closing during entry cannot mark a reopened modal open prematurely", async ({
  mount,
  page,
}) => {
  const component = await mount(
    <Modal open enableBackgroundUI>
      <button type="button">Content</button>
    </Modal>,
  );
  const modal = page.locator('[data-component="modal"]');
  await modal.locator(".modal-appear-active").evaluate((element) => {
    element.getAnimations().forEach((animation) => {
      animation.pause();
      animation.currentTime = 200;
    });
  });
  await component.update(
    <Modal open={false} enableBackgroundUI>
      <button type="button">Content</button>
    </Modal>,
  );
  await expect(modal).toHaveAttribute("data-state", "closed");
  await component.update(
    <Modal open enableBackgroundUI>
      <button type="button">Content</button>
    </Modal>,
  );
  await expectClosedUntilFinished(modal, modal.locator(".modal-enter-active"));
});
