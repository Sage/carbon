import React from "react";
import { test } from "../../../playwright/helpers/base-test";
import { checkAccessibility } from "../../../playwright/support/helper";
import ProgressTracker from ".";

test.describe("Accessibility tests for the Progress Tracker bar", () => {
  test("passes accessibility tests for the default bar", async ({
    mount,
    page,
  }) => {
    await mount(<ProgressTracker progress={50} />);

    await checkAccessibility(page);
  });
});
