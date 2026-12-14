import React from "react";
import { test, expect } from "../../../playwright/helpers/base-test";
import type { HooksConfig } from "../../../playwright";
import { checkAccessibility } from "../../../playwright/support/helper";
import {
  Default,
  BoxShadow,
  Color,
  Flex,
  Gap,
  GapTokenResolution,
  EmptyThemeGapTokenResolution,
  NegativeSpacing,
  Layout,
  OverflowWrap,
  Position,
  Scroll,
  Spacing,
} from "../../../src/components/box/components.test-pw";

test.describe("Box spacing token resolution", () => {
  for (const emptyTheme of [false, true]) {
    test(`falls back to legacy variables with ${emptyTheme ? "an empty theme" : "no provider"} and no token wrapper`, async ({
      mount,
      page,
    }) => {
      await mount<HooksConfig>(
        emptyTheme ? <EmptyThemeGapTokenResolution /> : <GapTokenResolution />,
        {
          hooksConfig: {
            withoutCarbonProvider: true,
            withoutTokensWrapper: true,
          },
        },
      );

      const box = page.getByTestId("gap-token-resolution");
      for (const property of ["padding", "gap", "row-gap", "column-gap"]) {
        await expect(box).toHaveCSS(property, "99px");
      }
    });
  }

  for (const withoutCarbonProvider of [true, false]) {
    test(`uses gap tokens ${withoutCarbonProvider ? "without" : "with"} CarbonProvider`, async ({
      mount,
      page,
    }) => {
      await mount<HooksConfig>(<GapTokenResolution />, {
        hooksConfig: { withoutCarbonProvider },
      });

      const box = page.getByTestId("gap-token-resolution");
      expect(
        await box.evaluate((element) =>
          getComputedStyle(element).getPropertyValue("--spacing200").trim(),
        ),
      ).toBe("99px");
      await expect(box).toHaveCSS(
        "gap",
        withoutCarbonProvider ? "16px" : "99px",
      );
      await expect(box).toHaveCSS(
        "row-gap",
        withoutCarbonProvider ? "16px" : "99px",
      );
      await expect(box).toHaveCSS(
        "column-gap",
        withoutCarbonProvider ? "16px" : "99px",
      );
      // Ordinary spacing still honours CarbonProvider's legacy scale.
      await expect(box).toHaveCSS(
        "padding",
        withoutCarbonProvider ? "16px" : "99px",
      );
    });

    test(`handles negative spacing ${withoutCarbonProvider ? "without" : "with"} CarbonProvider`, async ({
      mount,
      page,
    }) => {
      await mount<HooksConfig>(<NegativeSpacing />, {
        hooksConfig: { withoutCarbonProvider },
      });

      const box = page.getByTestId("negative-margin");
      for (const property of [
        "margin-top",
        "margin-right",
        "margin-bottom",
        "margin-left",
      ]) {
        await expect(box).toHaveCSS(property, "-16px");
      }

      const negativeNumbers = page.getByTestId("negative-numbers");
      await expect(negativeNumbers).toHaveCSS("margin-top", "0px");
      await expect(negativeNumbers).toHaveCSS("padding-top", "0px");
    });
  }
});

test.describe("Accessibility tests for Box", () => {
  test("should pass accessibility tests for BoxDefault", async ({
    mount,
    page,
  }) => {
    await mount(<Default />);
    await checkAccessibility(page);
  });

  test("should pass accessibility tests for BoxShadow story", async ({
    mount,
    page,
  }) => {
    await mount(<BoxShadow />);
    await checkAccessibility(page);
  });

  test("should pass accessibility tests for Color story", async ({
    mount,
    page,
  }) => {
    await mount(<Color />);
    await checkAccessibility(page);
  });

  test("should pass accessibility tests for Flex story", async ({
    mount,
    page,
  }) => {
    await mount(<Flex />);
    await checkAccessibility(page);
  });

  test("should pass accessibility tests for Gap story", async ({
    mount,
    page,
  }) => {
    await mount(<Gap />);
    await checkAccessibility(page);
  });

  test("should pass accessibility tests for Layout story", async ({
    mount,
    page,
  }) => {
    await mount(<Layout />);
    await checkAccessibility(page);
  });

  test("should pass accessibility tests for OverflowWrap story", async ({
    mount,
    page,
  }) => {
    await mount(<OverflowWrap />);
    await checkAccessibility(page);
  });

  test("should pass accessibility tests for Position story", async ({
    mount,
    page,
  }) => {
    await mount(<Position />);
    await checkAccessibility(page);
  });

  test("should pass accessibility tests for Scroll story", async ({
    mount,
    page,
  }) => {
    await mount(<Scroll />);
    await checkAccessibility(page);
  });

  test("should pass accessibility tests for Spacing story", async ({
    mount,
    page,
  }) => {
    await mount(<Spacing />);
    await checkAccessibility(page);
  });
});
