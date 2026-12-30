import React from "react";
import type { Page } from "@playwright/test";
import Option from "../option";
import { Select } from "..";
import { test, expect } from "../../../../playwright/helpers/base-test";
import waitForModalOpen from "../../../../playwright/helpers/wait-for-modal-open";
import {
  SimpleSelectComponent,
  WithVirtualScrolling,
  WithGroupedVirtualScrolling,
  SimpleSelectNestedInDialog,
  SimpleSelectNestedInDialogWithStickyFooter,
  SelectWithOptionGroupHeader,
  SelectionConfirmed,
  SelectionConfirmedManyOptions,
  SimpleSelectControlled,
  WithObjectAsValue,
  SimpleSelectObjectAsValueComponent,
  VirtualTypeaheadSelect,
  GroupedTypeaheadSelect,
  CustomOptionsSelect,
} from "./components.test-pw";
import { commonDataElementInputPreview } from "../../../../playwright/components";
import { dialogWithRole } from "../../../../playwright/components/dialog";
import { dropdownButton } from "../../../../playwright/components/select";
import { checkAccessibility } from "../../../../playwright/support/helper";
import { CHARACTERS } from "../../../../playwright/support/constants";

test.describe("SimpleSelect with custom Option components", () => {
  test("renders every option with valid listbox markup", async ({
    mount,
    page,
  }) => {
    await mount(<CustomOptionsSelect />);
    await page.getByRole("combobox").click();

    await expect(page.getByRole("option")).toHaveCount(5);
    const input = page.getByRole("combobox");
    await expect(input).toHaveAttribute("aria-controls", /.+/);
    await expect
      .poll(() =>
        input.evaluate((element) => {
          const listId = element.getAttribute("aria-controls");
          return (
            !!listId &&
            document.getElementById(listId)?.getAttribute("role") === "listbox"
          );
        }),
      )
      .toBe(true);
    await expect(
      page.getByRole("option", { name: "Disabled" }),
    ).toHaveAttribute("aria-disabled", "true");
    await expect(page.getByRole("option", { name: "Amber" })).toHaveAttribute(
      "aria-selected",
      "false",
    );
    await expect(
      page.getByRole("option", { name: "Blue A cool color" }),
    ).toBeVisible();
    await checkAccessibility(page, undefined, "scrollable-region-focusable");
  });

  test("navigates custom options and confirms a keyboard selection", async ({
    mount,
    page,
  }) => {
    await mount(<CustomOptionsSelect />);
    const input = page.getByRole("combobox");
    await input.click();
    await input.press("Home");
    await input.press("ArrowDown");
    await expect(page.getByRole("option", { name: "Amber" })).toHaveAttribute(
      "data-has-focus",
      "true",
    );
    await input.press("ArrowDown");
    await expect(
      page.getByRole("option", { name: "Blue A cool color" }),
    ).toHaveAttribute("data-has-focus", "true");
    await expect(input).toHaveAttribute(
      "aria-activedescendant",
      (await page
        .getByRole("option", { name: "Blue A cool color" })
        .getAttribute("id")) as string,
    );
    await input.press("Enter");

    await expect(page.getByTestId("custom-option-value")).toHaveText("blue");
    await expect(input).toHaveValue("Blue");
    await expect(page.getByRole("listbox")).toBeHidden();
  });

  test("clicks custom options and restores the selected option on reopen", async ({
    mount,
    page,
  }) => {
    await mount(<CustomOptionsSelect />);
    const input = page.getByRole("combobox");
    await input.click();
    await page.getByRole("option", { name: "Green" }).click();

    await expect(page.getByTestId("custom-option-value")).toHaveText("green");
    await expect(input).toHaveValue("Green");
    await input.click();
    await expect(page.getByRole("option", { name: "Green" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("shows an initial custom selection and skips disabled options", async ({
    mount,
    page,
  }) => {
    await mount(<CustomOptionsSelect initialValue="amber" />);
    const input = page.getByRole("combobox");
    await expect(input).toHaveValue("Amber");
    await input.click();
    await expect(page.getByRole("option", { name: "Amber" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await page
      .getByRole("option", { name: "Disabled" })
      .evaluate((element) => (element as HTMLElement).click());
    await expect(page.getByTestId("custom-option-value")).toHaveText("amber");
  });

  test("shows a selected Option whose value is internal to its custom component", async ({
    mount,
    page,
  }) => {
    await mount(<CustomOptionsSelect initialValue="green" />);

    const input = page.getByRole("combobox");
    await expect(input).toHaveValue("Green");
    await expect(page.locator('[role="listbox"]')).toBeHidden();
    await expect(input).not.toHaveAttribute("aria-controls");

    await input.click();
    await expect(page.getByRole("option", { name: "Green" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await input.press("Escape");
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(input).toHaveValue("Green");
  });

  test("keeps custom options interactive when virtual scrolling is requested", async ({
    mount,
    page,
  }) => {
    await mount(<CustomOptionsSelect enableVirtualScroll />);
    const input = page.getByRole("combobox");
    await input.click();
    await input.press("End");
    await expect(page.getByRole("option", { name: "Green" })).toHaveAttribute(
      "data-has-focus",
      "true",
    );
    await input.press("Enter");
    await expect(page.getByTestId("custom-option-value")).toHaveText("green");
  });

  test("does not select informational or disabled custom options", async ({
    mount,
    page,
  }) => {
    await mount(<CustomOptionsSelect />);
    const input = page.getByRole("combobox");
    await input.click();
    await page.getByRole("option", { name: "No results found" }).click();
    await expect(page.getByTestId("custom-option-value")).toBeEmpty();
    await expect(page.getByRole("listbox")).toBeVisible();

    await input.press("d");
    await expect(page.getByTestId("custom-option-value")).toBeEmpty();

    await input.press("End");
    await input.press("ArrowUp");
    await expect(
      page.getByRole("option", { name: "Blue A cool color" }),
    ).toHaveAttribute("data-has-focus", "true");
    await input.press("Escape");
    await expect(page.getByRole("listbox")).toBeHidden();
  });

  test("supports typeahead for an Option declared inside a custom component", async ({
    mount,
    page,
  }) => {
    await mount(<CustomOptionsSelect />);
    const input = page.getByRole("combobox");
    await input.click();
    await input.press("g");

    await expect(page.getByTestId("custom-option-value")).toHaveText("green");
    await expect(input).toHaveValue("Green");
  });

  test("confirms a custom option with Space", async ({ mount, page }) => {
    await mount(<CustomOptionsSelect />);
    const input = page.getByRole("combobox");
    await input.click();
    await input.press("Home");
    await input.press("ArrowDown");
    await input.press(" ");

    await expect(page.getByTestId("custom-option-value")).toHaveText("amber");
    await expect(page.getByRole("listbox")).toBeHidden();
  });

  test("confirms a custom option with Tab and leaves the select", async ({
    mount,
    page,
  }) => {
    await mount(<CustomOptionsSelect />);
    const input = page.getByRole("combobox");
    await input.click();
    await input.press("Home");
    await input.press("ArrowDown");
    await input.press("Tab");

    await expect(page.getByTestId("custom-option-value")).toHaveText("amber");
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Next focusable" }),
    ).toBeFocused();
  });
});

const testData = [CHARACTERS.DIACRITICS, CHARACTERS.SPECIALCHARACTERS];
type BoundingBox = { x: number; y: number; width: number; height: number };

async function navigateAndConfirmSelection(
  page: Page,
  key: "ArrowDown" | "ArrowUp",
  highlightedOptions: string[],
) {
  await dropdownButton(page).click();
  await expect(page.getByRole("listbox")).toBeVisible();

  const input = page.getByRole("combobox");
  for (const option of highlightedOptions) {
    await input.press(key);
    await expect(page.getByRole("option", { name: option })).toHaveAttribute(
      "data-has-focus",
      "true",
    );
  }

  await input.press("Enter");
  await expect(page.getByRole("listbox")).toBeHidden();
}

test.describe("SimpleSelect component", () => {
  test("flips above the control when there is no space below", async ({
    mount,
    page,
  }) => {
    await page.setViewportSize({ width: 700, height: 240 });
    await mount(
      <div style={{ position: "fixed", bottom: 0, left: 20, width: 320 }}>
        <SimpleSelectComponent listMaxHeight={100} />
      </div>,
    );

    await page.getByRole("combobox").click();

    await expect(page.getByTestId("menu-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "top",
    );
  });

  test("does not flip when flipEnabled is false", async ({ mount, page }) => {
    await page.setViewportSize({ width: 700, height: 240 });
    await mount(
      <div style={{ position: "fixed", bottom: 0, left: 20, width: 320 }}>
        <SimpleSelectComponent flipEnabled={false} listMaxHeight={100} />
      </div>,
    );

    await page.getByRole("combobox").click();

    await expect(page.getByTestId("menu-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "bottom",
    );
  });

  test("scroll position of option list doesn't change, if the component's options are dynamically changed", async ({
    mount,
    page,
  }) => {
    const { update } = await mount(
      <SimpleSelectComponent label="Colour">
        <Option text="Amber" value="Amber" />
        <Option text="Black" value="Black" />
        <Option text="Cyan" value="Cyan" />
        <Option text="Dark Blue" value="Dark Blue" />
        <Option text="Emerald" value="Emerald" />
        <Option text="Fuchsia" value="Fuchsia" />
        <Option text="Gold" value="Gold" />
      </SimpleSelectComponent>,
    );

    const dropdownIcon = page.getByTestId("input-icon-toggle");
    await dropdownIcon.click();

    const dropdownList = page.getByRole("listbox");
    await dropdownList.waitFor();

    await page.keyboard.press("ArrowUp");

    const scrollPosition = await dropdownList.evaluate(
      (element) => element.scrollTop,
    );

    await update(
      <SimpleSelectComponent label="Colour">
        <Option text="Amber" value="Amber" />
        <Option text="Black" value="Black" />
        <Option text="Cyan" value="Cyan" />
        <Option text="Dark Blue" value="Dark Blue" />
        <Option text="Emerald" value="Emerald" />
        <Option text="Fuchsia" value="Fuchsia" />
        <Option text="Gold" value="Gold" />
        <Option text="Hot Pink" value="Hot Pink" />
        <Option text="Indigo" value="Indigo" />
      </SimpleSelectComponent>,
    );

    await expect(page.getByRole("option")).toHaveCount(11);

    // check that the scroll position hasn't changed
    const newScrollPosition = await dropdownList.evaluate(
      (element) => element.scrollTop,
    );
    expect(newScrollPosition).toBeCloseTo(scrollPosition, 1);
  });

  test("should not highlight previously selected option when value is cleared", async ({
    mount,
    page,
  }) => {
    await mount(<SimpleSelectControlled />);

    const inputElement = page.getByRole("combobox");
    await expect(inputElement).toHaveValue("Green");

    const clearValueButton = page.getByRole("button");
    await clearValueButton.click();

    await expect(inputElement).toHaveValue("");
    await inputElement.click();

    const optionElement = page.getByRole("option", { name: "Green" });
    await expect(optionElement).toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );
  });

  test("should not highlight previously selected option when object as value is cleared", async ({
    mount,
    page,
  }) => {
    await mount(<WithObjectAsValue />);

    const inputElement = page.getByRole("combobox");
    await expect(inputElement).toHaveValue("Green");

    const clearValueButton = page.getByRole("button");
    await clearValueButton.click();

    await expect(inputElement).toHaveValue("");
    await inputElement.click();

    const optionElement = page.getByRole("option", { name: "Green" });
    await expect(optionElement).toHaveCSS(
      "background-color",
      "rgba(0, 0, 0, 0)",
    );
  });

  test("should select another option when one is already selected and the value is an object", async ({
    mount,
    page,
  }) => {
    await mount(<SimpleSelectObjectAsValueComponent />);

    const positionValue = "Amber";
    const inputElement = page.getByRole("combobox");
    await expect(inputElement).toHaveValue("Green");
    await expect(page.getByRole("combobox")).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    await inputElement.click();
    await page.getByRole("option").first().click();
    await expect(inputElement).toHaveValue(positionValue);
  });
});

test("should render an option that wraps onto more than one line correctly", async ({
  mount,
  page,
}) => {
  await mount(<SimpleSelectComponent />);

  const optionValue8 =
    "Like a lot of intelligent animals, most crows are quite social. For instance, American crows spend most of the year living in pairs or small family groups. During the winter months, they will congregate with hundreds or even thousands of their peers to sleep together at night";
  const optionValue9 = "Red";
  const optionValue10 = "White";
  const optionValue11 = "Yellow";
  await page.getByRole("combobox").click();
  const selectListWrapperElement = page.getByRole("listbox");
  await expect(selectListWrapperElement).toBeVisible();
  await page
    .getByRole("option", { name: optionValue11 })
    .scrollIntoViewIfNeeded();
  await expect(
    page.getByRole("option", { name: optionValue8 }),
  ).toBeInViewport();
  await expect(
    page.getByRole("option", { name: optionValue9 }).nth(1),
  ).toBeInViewport();
  await expect(
    page.getByRole("option", { name: optionValue10 }),
  ).toBeInViewport();
  await expect(
    page.getByRole("option", { name: optionValue11 }),
  ).toBeInViewport();
});

test("renders loader when isLoading prop is set to true", async ({
  mount,
  page,
}) => {
  await mount(<SimpleSelectComponent isLoading />);

  const dropdownIcon = page.getByTestId("input-icon-toggle");
  const dropdownList = page.getByRole("listbox");

  await dropdownIcon.click();
  await dropdownList.waitFor();

  await expect(page.getByTestId("select-list-loader")).toBeVisible();
});

test.describe("Check virtual scrolling", () => {
  test("virtualizes grouped options and dividers while preserving navigation", async ({
    mount,
    page,
  }) => {
    await mount(<WithGroupedVirtualScrolling />);

    const inputElement = page.getByRole("combobox");
    await inputElement.click();

    await expect(
      page.getByRole("group", { name: "First group" }).first(),
    ).toBeVisible();
    expect(await page.getByRole("option").count()).toBeLessThan(40);
    expect(await page.getByTestId("divider").count()).toBeLessThan(40);

    await inputElement.press("End");
    const lastOption = page.getByRole("option", {
      name: "Grouped option 40",
    });
    await expect(lastOption).toHaveAttribute("data-has-focus", "true");

    await inputElement.press("Enter");

    await expect(inputElement).toHaveValue("Grouped option 40");
    await expect(page.getByRole("listbox")).toBeHidden();
  });

  test("virtualized options have no extra spacing", async ({ mount, page }) => {
    await mount(
      <Select
        label="Color"
        enableVirtualScroll
        value="Amber"
        onChange={() => {}}
      >
        <Option text="Amber" value="Amber" />
        <Option text="Black" value="Black" />
        <Option text="Blue" value="Blue" />
        <Option text="Green" value="Green" />
        <Option text="Orange" value="Orange" />
      </Select>,
    );

    await page.getByRole("combobox").click();
    await page.getByRole("listbox").waitFor();
    await page.evaluate(async () => {
      await document.fonts.ready;
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
      );
    });

    const gaps = await page.getByRole("option").evaluateAll((options) =>
      options.slice(1).map((option, index) => {
        const previous = options[index].getBoundingClientRect();
        return option.getBoundingClientRect().top - previous.bottom;
      }),
    );
    expect(gaps).toEqual([0, 0, 0, 0]);
  });

  test("does not render all virtualised options", async ({ mount, page }) => {
    await mount(<WithVirtualScrolling />);

    await page.getByRole("combobox").click();

    await expect(
      page.getByRole("option", { name: "Option 1", exact: true }),
    ).toBeInViewport();

    await expect(
      page.getByRole("option", { name: "Option 50" }),
    ).not.toBeAttached();
  });

  test("changes rendered options as dropdown list is scrolled", async ({
    mount,
    page,
  }) => {
    await mount(<WithVirtualScrolling />);

    await page.getByRole("combobox").click();

    const firstOption = page.getByRole("option", {
      name: "Option 1",
      exact: true,
    });
    const lastOption = page.getByRole("option", {
      name: "Option 20",
      exact: true,
    });

    await expect(firstOption).toBeAttached();
    await expect(lastOption).not.toBeAttached();

    // scroll to the bottom of dropdown list
    await page.getByRole("listbox").evaluate((element) => {
      element.scrollBy(0, element.scrollHeight);
    });

    await expect(firstOption).not.toBeAttached();
    await expect(lastOption).toBeAttached();
  });

  test("when reopening the select after selecting an option, the selected option is visible", async ({
    mount,
    page,
  }) => {
    const maxHeight = 200;
    await mount(<SimpleSelectComponent listMaxHeight={maxHeight} />);

    await page.getByRole("combobox").click();
    await page
      .getByRole("listbox")
      .evaluate((wrapper) => wrapper.scrollBy(0, wrapper.scrollHeight));

    await expect(page.getByRole("option", { name: "Yellow" })).toBeInViewport({
      ratio: 1,
    });
    await page.getByRole("option", { name: "Yellow" }).click();

    await expect(page.getByRole("option", { name: "Yellow" })).toBeHidden();

    await page.getByRole("combobox").click();
    await expect(page.getByRole("option", { name: "Yellow" })).toBeInViewport({
      ratio: 1,
    });

    await page.locator("body").click();

    await page.getByRole("combobox").click();
    await expect(page.getByRole("option", { name: "Yellow" })).toBeInViewport({
      ratio: 1,
    });
  });

  test("a selected option stays rendered even when out of view", async ({
    mount,
    page,
  }) => {
    await mount(<WithVirtualScrolling />);

    // open list and select first option
    await page.getByRole("combobox").click();
    const firstOption = page.getByRole("option", {
      name: "Option 1",
      exact: true,
    });
    await firstOption.click();

    // reopen list
    await page.getByRole("combobox").click();

    // scroll to the bottom of dropdown list
    await page.getByRole("listbox").evaluate((element) => {
      element.scrollBy(0, element.scrollHeight);
    });

    await expect(firstOption).toBeAttached();
  });

  for (const grouped of [false, true]) {
    const optionPrefix = grouped ? "Grouped option" : "Option";
    const targets = [
      ["ArrowDown", 20],
      ["ArrowUp", grouped ? 40 : 20],
    ] as const;

    test(`keeps the active option visible during held arrow keys without scroll warnings (grouped=${grouped})`, async ({
      mount,
      page,
    }) => {
      const warnings: string[] = [];
      page.on("console", (message) => {
        if (
          message.type() === "warning" &&
          message.text().includes("Failed to scroll")
        ) {
          warnings.push(message.text());
        }
      });
      await mount(
        grouped ? <WithGroupedVirtualScrolling /> : <WithVirtualScrolling />,
      );
      const input = page.getByRole("combobox");
      await input.click();

      for (const [key, optionNumber] of targets) {
        for (let repeat = 0; repeat < 60; repeat += 1) {
          await page.keyboard.down(key);
        }
        await page.keyboard.up(key);
        // Let outstanding animation-frame retries finish before checking the final position.
        await page.evaluate(async () => {
          for (let frame = 0; frame < 24; frame += 1) {
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() => resolve()),
            );
          }
        });
        const active = page.locator('[role="option"][data-has-focus="true"]');
        await expect(active).toHaveCount(1);
        await expect(active).toHaveAccessibleName(
          `${optionPrefix} ${optionNumber}`,
        );
        await expect(active).toBeInViewport({ ratio: 1 });
        await expect(input).toHaveAttribute(
          "aria-activedescendant",
          (await active.getAttribute("id")) as string,
        );
        await expect(input).toBeFocused();
        expect(warnings).toEqual([]);
      }
    });
  }

  test("supports keyboard navigation and exposes the active virtual option", async ({
    mount,
    page,
  }) => {
    await mount(<WithVirtualScrolling />);

    const inputElement = page.getByRole("combobox");
    await inputElement.click();

    await inputElement.press("ArrowDown");
    await expect(
      page.getByRole("option", { name: "Option 1", exact: true }),
    ).toHaveAttribute("data-has-focus", "true");

    await inputElement.press("End");
    const lastOption = page.getByRole("option", {
      name: "Option 20",
      exact: true,
    });
    await expect(lastOption).toHaveAttribute("data-has-focus", "true");
    await expect(inputElement).toHaveAttribute(
      "aria-activedescendant",
      (await lastOption.getAttribute("id")) as string,
    );

    await inputElement.press("Home");
    await inputElement.press("PageDown");
    await expect(
      page.getByRole("option", { name: "Option 11", exact: true }),
    ).toHaveAttribute("data-has-focus", "true");

    await inputElement.press("PageUp");
    await inputElement.press("Enter");

    await expect(inputElement).toHaveValue("Option 1");
    await expect(inputElement).toBeFocused();
    await expect(page.getByRole("listbox")).toBeHidden();
  });

  test("confirms a typeahead selection after virtual keyboard navigation", async ({
    mount,
    page,
  }) => {
    await mount(<VirtualTypeaheadSelect />);

    const inputElement = page.getByRole("combobox");
    await inputElement.click();
    await inputElement.press("Home");
    await expect(page.getByRole("option", { name: "Amber" })).toHaveAttribute(
      "data-has-focus",
      "true",
    );

    await inputElement.press("b");
    await expect(page.getByRole("option", { name: "Black" })).toHaveAttribute(
      "data-has-focus",
      "true",
    );
    await inputElement.press("Enter");

    await expect(inputElement).toHaveValue("Black");
    await expect(page.getByRole("listbox")).toBeHidden();
  });

  test("selects a virtual option with Space", async ({ mount, page }) => {
    await mount(<WithVirtualScrolling />);

    const inputElement = page.getByRole("combobox");
    await inputElement.click();
    await inputElement.press("ArrowDown");
    await inputElement.press("ArrowDown");
    await inputElement.press(" ");

    await expect(inputElement).toHaveValue("Option 2");
    await expect(inputElement).toBeFocused();
    await expect(page.getByRole("listbox")).toBeHidden();
  });

  test("selects a virtual option with Tab and moves focus onwards", async ({
    mount,
    page,
  }) => {
    await mount(
      <>
        <WithVirtualScrolling />
        <button type="button">Next focusable</button>
      </>,
    );

    const inputElement = page.getByRole("combobox");
    await inputElement.click();
    await inputElement.press("ArrowDown");
    await inputElement.press("Tab");

    await expect(inputElement).toHaveValue("Option 1");
    await expect(
      page.getByRole("button", { name: "Next focusable" }),
    ).toBeFocused();
    await expect(page.getByRole("listbox")).toBeHidden();
  });

  test("scrolls a keyboard-selected virtual option into view when reopened", async ({
    mount,
    page,
  }) => {
    await mount(<WithVirtualScrolling />);

    const inputElement = page.getByRole("combobox");
    await inputElement.click();
    await inputElement.press("End");
    await inputElement.press("Enter");
    await expect(inputElement).toHaveValue("Option 20");

    await inputElement.click();
    await expect(
      page.getByRole("option", { name: "Option 20", exact: true }),
    ).toBeInViewport();
  });

  test("loops virtual keyboard navigation", async ({ mount, page }) => {
    await mount(<WithVirtualScrolling />);

    const inputElement = page.getByRole("combobox");
    await inputElement.click();
    await inputElement.press("Home");
    await inputElement.press("ArrowUp");
    await inputElement.press("Enter");
    await expect(inputElement).toHaveValue("Option 20");

    await inputElement.click();
    await inputElement.press("End");
    await inputElement.press("ArrowDown");
    await inputElement.press("Enter");
    await expect(inputElement).toHaveValue("Option 1");
  });
});

test.describe("When nested inside of a Dialog component", () => {
  test("renders the option list above a sticky form footer", async ({
    mount,
    page,
  }) => {
    await mount(<SimpleSelectNestedInDialogWithStickyFooter />);

    await waitForModalOpen(page);

    await page.getByRole("combobox", { name: "Color" }).click();

    const menuWrapper = page.getByTestId("menu-wrapper");
    const formFooter = page.getByTestId("form-footer");
    const [menuZIndex, footerZIndex] = await Promise.all([
      menuWrapper.evaluate((element) =>
        Number.parseInt(getComputedStyle(element).zIndex, 10),
      ),
      formFooter.evaluate((element) =>
        Number.parseInt(getComputedStyle(element).zIndex, 10),
      ),
    ]);

    expect(menuZIndex).toBeGreaterThan(footerZIndex);

    const [menuBox, footerBox] = (await Promise.all([
      menuWrapper.boundingBox(),
      formFooter.boundingBox(),
    ])) as [BoundingBox, BoundingBox];

    const overlapPoint = {
      x: Math.max(menuBox.x, footerBox.x) + 10,
      y: Math.max(menuBox.y, footerBox.y) + 10,
    };
    expect(overlapPoint.x).toBeLessThan(
      Math.min(menuBox.x + menuBox.width, footerBox.x + footerBox.width),
    );
    expect(overlapPoint.y).toBeLessThan(
      Math.min(menuBox.y + menuBox.height, footerBox.y + footerBox.height),
    );
    expect(
      await page.evaluate(
        ({ x, y }) =>
          document
            .elementFromPoint(x, y)
            ?.closest('[data-role="menu-wrapper"]') !== null,
        overlapPoint,
      ),
    ).toBe(true);
  });

  test("should not close the Dialog when Select is closed by pressing an escape key", async ({
    mount,
    page,
  }) => {
    await mount(<SimpleSelectNestedInDialog />);

    await waitForModalOpen(page);

    await page.getByRole("combobox").click();
    const inputElement = commonDataElementInputPreview(page);
    const dialogElement = dialogWithRole(page, "dialog");
    await inputElement.press("Escape");
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(inputElement).toBeFocused();
    await expect(dialogElement).toBeVisible();
    await inputElement.press("Escape");
    await expect(dialogElement).toBeHidden();
  });

  test("should not refocus the select textbox when closing it by clicking outside", async ({
    mount,
    page,
  }) => {
    await mount(<SimpleSelectNestedInDialog />);

    await waitForModalOpen(page);

    await page.getByRole("combobox").click();
    await dialogWithRole(page, "dialog").click();
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(commonDataElementInputPreview(page)).not.toBeFocused();
  });

  test("should focus the select input and open the list when autoFocus and openOnFocus props set", async ({
    mount,
    page,
  }) => {
    await mount(<SimpleSelectNestedInDialog autofocus openOnFocus />);

    await waitForModalOpen(page);

    await expect(page.getByRole("combobox")).toBeFocused();
    await expect(page.getByRole("listbox")).toBeVisible();
  });

  test("should be able to focus the last item in the select list when the select list has an OptionGroupHeader", async ({
    mount,
    page,
  }) => {
    await mount(<SelectWithOptionGroupHeader />);

    const inputElement = page.getByRole("combobox");
    await inputElement.click();

    await inputElement.press("ArrowDown");
    await inputElement.press("ArrowDown");
    await inputElement.press("ArrowDown");
    const lastOption = page.getByRole("option", { name: "This is the last" });
    await expect(lastOption).toHaveAttribute("data-has-focus", "true");
    await expect(inputElement).toHaveAttribute(
      "aria-activedescendant",
      (await lastOption.getAttribute("id")) as string,
    );
  });
});

test.describe("Selection confirmed", () => {
  test("is set on the event when options are clicked", async ({
    mount,
    page,
  }) => {
    await mount(<SelectionConfirmed />);

    await dropdownButton(page).click();
    await page.getByRole("option", { name: "One" }).click();
    await expect(
      page.locator('[data-element="confirmed-selection-1"]'),
    ).toBeVisible();
    await dropdownButton(page).click();
    await page.getByRole("option", { name: "Five" }).click();
    await expect(
      page.locator('[data-element="confirmed-selection-1"]'),
    ).toBeHidden();
    await expect(
      page.locator('[data-element="confirmed-selection-5"]'),
    ).toBeVisible();
    await dropdownButton(page).click();
    await page.getByRole("option", { name: "Seven" }).click();
    await expect(
      page.locator('[data-element="confirmed-selection-5"]'),
    ).toBeHidden();
    await expect(
      page.locator('[data-element="confirmed-selection-7"]'),
    ).toBeVisible();
  });

  test("is set on the event when Enter key is pressed on an option using ArrowDown key to navigate", async ({
    mount,
    page,
  }) => {
    await mount(<SelectionConfirmed />);

    await navigateAndConfirmSelection(page, "ArrowDown", ["One"]);
    await expect(
      page.locator('[data-element="confirmed-selection-1"]'),
    ).toBeVisible();
    await navigateAndConfirmSelection(page, "ArrowDown", ["Two", "Three"]);
    await expect(
      page.locator('[data-element="confirmed-selection-3"]'),
    ).toBeVisible();
    await navigateAndConfirmSelection(page, "ArrowDown", ["Four", "Five"]);
    await expect(
      page.locator('[data-element="confirmed-selection-5"]'),
    ).toBeVisible();
    await navigateAndConfirmSelection(page, "ArrowDown", ["Six"]);
    await expect(
      page.locator('[data-element="confirmed-selection-6"]'),
    ).toBeVisible();
  });

  test("is set on the event when Enter key is pressed on an option using ArrowUp key to navigate", async ({
    mount,
    page,
  }) => {
    await mount(<SelectionConfirmed />);

    await navigateAndConfirmSelection(page, "ArrowUp", ["Nine"]);
    await expect(
      page.locator('[data-element="confirmed-selection-9"]'),
    ).toBeVisible();
    await navigateAndConfirmSelection(page, "ArrowUp", ["Eight", "Seven"]);
    await expect(
      page.locator('[data-element="confirmed-selection-7"]'),
    ).toBeVisible();
    await navigateAndConfirmSelection(page, "ArrowUp", ["Six", "Five"]);
    await expect(
      page.locator('[data-element="confirmed-selection-5"]'),
    ).toBeVisible();
    await navigateAndConfirmSelection(page, "ArrowUp", ["Four"]);
    await expect(
      page.locator('[data-element="confirmed-selection-4"]'),
    ).toBeVisible();
  });

  test("is set on the event when Enter key is pressed on an option after using alpha key", async ({
    mount,
    page,
  }) => {
    await mount(<SelectionConfirmed />);

    await dropdownButton(page).click();
    const inputElement = page.getByRole("combobox");
    await inputElement.type("t");
    await expect(
      page.locator('[data-element="confirmed-selection-2"]'),
    ).toBeHidden();
    await inputElement.press("Enter");
    await expect(
      page.locator('[data-element="confirmed-selection-2"]'),
    ).toBeVisible();
  });

  test("should not call onListScrollBottom callback when an option is clicked", async ({
    mount,
    page,
  }) => {
    let called = false;
    await mount(
      <SimpleSelectComponent
        onListScrollBottom={() => {
          called = true;
        }}
      />,
    );

    const dropdownIcon = page.getByTestId("input-icon-toggle");
    const optionList = page.getByRole("listbox");

    await dropdownIcon.click();
    await optionList.waitFor();

    const firstOption = page.getByRole("option").first();

    await firstOption.click();

    expect(called).toBeFalsy();
  });

  test("calls onListScrollBottom when the list is scrolled to the bottom", async ({
    mount,
    page,
  }) => {
    let called = false;
    await mount(
      <SimpleSelectComponent
        onListScrollBottom={() => {
          called = true;
        }}
      />,
    );

    await page.getByTestId("input-icon-toggle").click();
    const optionList = page.getByRole("listbox");
    await optionList.evaluate((element) => {
      element.scrollTop = element.scrollHeight;
      element.dispatchEvent(new Event("scroll"));
    });

    await expect.poll(() => called).toBeTruthy();
  });

  test("should not be called when an option is clicked and list is re-opened", async ({
    mount,
    page,
  }) => {
    let called = false;

    await mount(
      <SimpleSelectComponent
        onListScrollBottom={() => {
          called = true;
        }}
      />,
    );

    const dropdownIcon = page.getByTestId("input-icon-toggle");
    const optionList = page.getByRole("listbox");

    await dropdownIcon.click();
    await optionList.waitFor();

    const firstOption = page.getByRole("option").first();

    await firstOption.click();
    await optionList.waitFor({ state: "hidden" });

    await dropdownIcon.click();
    await optionList.waitFor();

    expect(called).toBeFalsy();
  });
});

test.describe("Keyboard navigation", () => {
  test("confirms a grouped typeahead selection without additional navigation", async ({
    mount,
    page,
  }) => {
    await mount(<GroupedTypeaheadSelect />);

    const inputElement = page.getByRole("combobox");
    await inputElement.click();
    await inputElement.press("b");

    const selectedOption = page.getByRole("option", { name: "Black" });
    await expect(selectedOption).toHaveAttribute("aria-selected", "true");
    await expect(selectedOption).toHaveAttribute("data-has-focus", "true");
    await expect(inputElement).toHaveAttribute(
      "aria-activedescendant",
      (await selectedOption.getAttribute("id")) as string,
    );

    await inputElement.press("Enter");

    await expect(inputElement).toHaveValue("Black");
    await expect(page.getByRole("listbox")).toBeHidden();
  });

  (
    ["ArrowDown", "ArrowUp", "Home", "End", "PageDown", "PageUp"] as const
  ).forEach((key) => {
    test(`opens the list when ${key} is pressed on the focused closed select`, async ({
      mount,
      page,
    }) => {
      await mount(<SimpleSelectComponent />);

      const inputElement = page.getByRole("combobox");
      await inputElement.focus();
      await inputElement.press(key);

      await expect(page.getByRole("listbox")).toBeVisible();
      await expect(inputElement).toHaveValue("");
    });
  });

  test("opens the list when Enter is pressed on the focused closed select", async ({
    mount,
    page,
  }) => {
    await mount(<SimpleSelectComponent />);

    await page.getByRole("combobox").focus();
    await expect(page.getByRole("listbox")).toBeHidden();

    await page.getByRole("combobox").press("Enter");

    await expect(page.getByRole("listbox")).toBeVisible();
  });

  test("opens the list when Space is pressed on the focused closed select", async ({
    mount,
    page,
  }) => {
    await mount(<SimpleSelectComponent />);

    await page.getByRole("combobox").focus();
    await expect(page.getByRole("listbox")).toBeHidden();

    await page.getByRole("combobox").press(" ");

    await expect(page.getByRole("listbox")).toBeVisible();
  });

  test("Home moves focus to the first option", async ({ mount, page }) => {
    await mount(<SelectionConfirmed />);

    await dropdownButton(page).click();
    const inputElement = page.getByRole("combobox");
    await inputElement.press("End");
    await inputElement.press("Home");
    await inputElement.press("Enter");

    await expect(
      page.locator('[data-element="confirmed-selection-1"]'),
    ).toBeVisible();
  });

  test("End moves focus to the last option", async ({ mount, page }) => {
    await mount(<SelectionConfirmed />);

    await dropdownButton(page).click();
    const inputElement = page.getByRole("combobox");
    await inputElement.press("End");
    await inputElement.press("Enter");

    await expect(
      page.locator('[data-element="confirmed-selection-9"]'),
    ).toBeVisible();
  });

  test("PageDown moves focus down by a fixed step rather than to the last option", async ({
    mount,
    page,
  }) => {
    await mount(<SelectionConfirmedManyOptions />);

    await dropdownButton(page).click();
    const inputElement = page.getByRole("combobox");
    await inputElement.press("PageDown");
    await inputElement.press("Enter");

    await expect(
      page.locator('[data-element="confirmed-selection-11"]'),
    ).toBeVisible();
  });

  test("PageUp moves focus up by a fixed step rather than to the first option", async ({
    mount,
    page,
  }) => {
    await mount(<SelectionConfirmedManyOptions />);

    await dropdownButton(page).click();
    const inputElement = page.getByRole("combobox");
    await inputElement.press("PageUp");
    await inputElement.press("Enter");

    await expect(
      page.locator('[data-element="confirmed-selection-10"]'),
    ).toBeVisible();
  });

  test("Space selects the focused option", async ({ mount, page }) => {
    await mount(<SelectionConfirmed />);

    await dropdownButton(page).click();
    const inputElement = page.getByRole("combobox");
    await inputElement.press("ArrowDown");
    await inputElement.press(" ");

    await expect(
      page.locator('[data-element="confirmed-selection-1"]'),
    ).toBeVisible();
  });

  test("Tab selects the focused option and moves focus to the next component", async ({
    mount,
    page,
  }) => {
    await mount(<SelectionConfirmedManyOptions />);

    await dropdownButton(page).click();
    const inputElement = page.getByRole("combobox");
    await inputElement.press("ArrowDown");
    await inputElement.press("Tab");

    await expect(
      page.locator('[data-element="confirmed-selection-1"]'),
    ).toBeVisible();
    await expect(page.getByTestId("next-focusable")).toBeFocused();
  });

  test("Tab closes without selecting when no option is focused", async ({
    mount,
    page,
  }) => {
    await mount(
      <>
        <SimpleSelectComponent />
        <button type="button">Next focusable</button>
      </>,
    );

    const inputElement = page.getByRole("combobox");
    await inputElement.focus();
    await inputElement.press("Enter");
    await inputElement.press("Tab");

    await expect(inputElement).toHaveValue("");
    await expect(page.getByRole("listbox")).toBeHidden();
    await expect(
      page.getByRole("button", { name: "Next focusable" }),
    ).toBeFocused();
  });

  test("loops keyboard navigation", async ({ mount, page }) => {
    await mount(<SimpleSelectComponent />);

    const inputElement = page.getByRole("combobox");
    await inputElement.click();
    await inputElement.press("Home");
    await inputElement.press("ArrowUp");
    await inputElement.press("Enter");
    await expect(inputElement).toHaveValue("Yellow");

    await inputElement.click();
    await inputElement.press("End");
    await inputElement.press("ArrowDown");
    await inputElement.press("Enter");
    await expect(inputElement).toHaveValue("Amber");
  });

  test("keeps typed characters in the default typeahead buffer for 1500ms", async ({
    mount,
    page,
  }) => {
    await page.clock.install();
    await mount(<SimpleSelectComponent />);

    const inputElement = page.getByRole("combobox");
    await inputElement.press("b");
    await expect(inputElement).toHaveValue("Black");

    await page.clock.runFor(750);
    await inputElement.press("r");

    await expect(inputElement).toHaveValue("Brown");
  });

  test("resets the typeahead buffer after a custom timeout", async ({
    mount,
    page,
  }) => {
    await page.clock.install();
    await mount(<SimpleSelectComponent typeaheadTimeout={100} />);

    const inputElement = page.getByRole("combobox");
    await inputElement.press("b");
    await expect(inputElement).toHaveValue("Black");

    await page.clock.runFor(150);
    await inputElement.press("r");

    await expect(inputElement).toHaveValue("Red");
  });
});

// see https://github.com/Sage/carbon/issues/6399
test.describe("Test for scroll bug regression", () => {
  test("should show the first option after scrolling through the list, closing and then reopening", async ({
    mount,
    page,
  }) => {
    await mount(<SimpleSelectComponent />);
    const dropdownButtonElement = dropdownButton(page);
    await dropdownButtonElement.click();
    await page
      .getByRole("listbox")
      .evaluate((wrapper) => wrapper.scroll(0, 500));
    await commonDataElementInputPreview(page).press("Escape");
    await dropdownButtonElement.click();
    await expect(page.getByRole("option", { name: "Amber" })).toBeInViewport();
  });
});

// all accessibility tests that run with the select list open fail on "scrollable region must have keyboard access",
// so this must be disabled in each such test. (See FE-5764.)
// This is a false positive (confirmed by Accessibility team) as the select list can be accessed via the select input and the arrow keys.
test.describe("Accessibility tests for SimpleSelect component", () => {
  test("should pass accessibility tests with default example", async ({
    mount,
    page,
  }) => {
    await mount(<SimpleSelectComponent />);

    await dropdownButton(page).click();
    await checkAccessibility(page, undefined, "scrollable-region-focusable");
  });

  test("should pass accessibility tests with option group headers", async ({
    mount,
    page,
  }) => {
    await mount(<SelectWithOptionGroupHeader />);

    await dropdownButton(page).click();
    await checkAccessibility(page);
  });

  test("should pass accessibility tests when nested in a dialog", async ({
    mount,
    page,
  }) => {
    await mount(<SimpleSelectNestedInDialog />);

    await waitForModalOpen(page);

    await page.getByRole("combobox").click();
    await checkAccessibility(page, undefined, "scrollable-region-focusable");
  });

  testData.forEach((placeholderValue) => {
    test(`should pass accessibility tests with placeholder prop using ${placeholderValue} special characters`, async ({
      mount,
      page,
    }) => {
      await mount(<SimpleSelectComponent placeholder={placeholderValue} />);

      await checkAccessibility(page);
    });
  });
});
