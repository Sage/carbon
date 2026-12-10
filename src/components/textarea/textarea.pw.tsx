import React from "react";
import { test, expect } from "../../../playwright/helpers/base-test";

import { checkAccessibility } from "../../../playwright/support/helper";
import {
  CharacterLimitWithButton,
  InScrollableContainer,
  TextareaComponent,
  ValidationExample,
} from "./components.test-pw";

test("should grow when lines are added and shrink back to its original height when they are removed, when expandable is true", async ({
  mount,
  page,
}) => {
  await mount(<TextareaComponent expandable />);

  const textarea = page.getByRole("textbox");
  await textarea.press("t");
  await textarea.press("Enter");
  await textarea.press("e");
  await textarea.press("Enter");
  await textarea.press("s");
  await textarea.press("Enter");
  await textarea.press("t");

  await expect(textarea).toHaveCSS("height", "100px");

  await textarea.press("Backspace");
  await textarea.press("Backspace");

  await expect(textarea).toHaveCSS("height", "79px");

  await textarea.press("Backspace");
  await textarea.press("Backspace");

  await expect(textarea).toHaveCSS("height", "79px");
});

test("should grow to the maxRows height when content exceeding it is pasted, when expandable is true", async ({
  mount,
  page,
}) => {
  await mount(<TextareaComponent expandable maxRows={5} />);

  const textarea = page.getByRole("textbox");
  await textarea.fill("1\n2\n3\n4\n5\n6\n7\n8");

  await expect(textarea).toHaveCSS("height", "121px");
});

test("should grow with content up to the maxRows height when expandable is not set", async ({
  mount,
  page,
}) => {
  await mount(<TextareaComponent maxRows={5} />);

  const textarea = page.getByRole("textbox");
  await textarea.fill("1\n2\n3\n4");

  await expect(textarea).toHaveCSS("height", "100px");

  await textarea.fill("1\n2\n3\n4\n5\n6\n7\n8");

  await expect(textarea).toHaveCSS("height", "121px");
});

test("should render at the maxRows height when the initial value exceeds it", async ({
  mount,
  page,
}) => {
  await mount(
    <TextareaComponent maxRows={5} value={"1\n2\n3\n4\n5\n6\n7\n8"} />,
  );

  await expect(page.getByRole("textbox")).toHaveCSS("height", "121px");
});

test("should shrink back to the minimum height when content is cleared, after rendering with a value exceeding maxRows", async ({
  mount,
  page,
}) => {
  await mount(
    <TextareaComponent maxRows={5} value={"1\n2\n3\n4\n5\n6\n7\n8"} />,
  );

  const textarea = page.getByRole("textbox");
  await textarea.fill("");

  await expect(textarea).toHaveCSS("height", "79px");
});

test("should not render smaller than 3 rows when maxRows is less than 3", async ({
  mount,
  page,
}) => {
  await mount(<TextareaComponent maxRows={2} />);

  const textarea = page.getByRole("textbox");
  await textarea.fill("1\n2\n3\n4\n5");

  await expect(textarea).toHaveCSS("height", "79px");
});

test("should fill the available width before being resized, when resize is both", async ({
  mount,
  page,
}) => {
  await mount(<TextareaComponent resize="both" />);

  const inputWrapperWidth = await page
    .getByTestId("input-wrapper")
    .evaluate((element) => element.getBoundingClientRect().width);

  await expect(page.getByTestId("textarea-input-container")).toHaveCSS(
    "width",
    `${inputWrapperWidth}px`,
  );
});

test("should resize the width of the input when resize is horizontal", async ({
  mount,
  page,
}) => {
  await mount(<TextareaComponent resize="horizontal" />);

  // Mimics the browser's resize handle, which sets an inline width on the textarea
  await page.getByRole("textbox").evaluate((element) => {
    element.style.width = "300px";
  });

  await expect(page.getByRole("textbox")).toHaveCSS("width", "300px");
  await expect(page.getByTestId("textarea-input-container")).toHaveCSS(
    "width",
    "302px",
  );
});

test("should not resize the width of the input when resize is vertical", async ({
  mount,
  page,
}) => {
  await mount(<TextareaComponent resize="vertical" />);

  const inputWrapperWidth = await page
    .getByTestId("input-wrapper")
    .evaluate((element) => element.getBoundingClientRect().width);

  await page.getByRole("textbox").evaluate((element) => {
    element.style.width = "300px";
  });

  await expect(page.getByTestId("textarea-input-container")).toHaveCSS(
    "width",
    `${inputWrapperWidth}px`,
  );
});

test("typing in the textarea should not change scroll position of the parent container", async ({
  mount,
  page,
}) => {
  await mount(<InScrollableContainer />);
  await page.evaluate(() => document.fonts.ready);

  const textareaElement = page.getByRole("textbox");
  const scrollableBox = page.getByTestId("scrollable-box");

  // Select all textarea text, then move cursor to the end, to ensure that the box is scrolled to the bottom
  await textareaElement.selectText();
  await textareaElement.press("ArrowRight");

  const initialScrollPosition = await scrollableBox.evaluate(
    (element) => element.scrollTop,
  );

  expect(initialScrollPosition).toBeGreaterThan(0);

  await textareaElement.press("a");

  await expect
    .poll(() => scrollableBox.evaluate((element) => element.scrollTop))
    .toBeCloseTo(initialScrollPosition);
});

test("should set aria-live attribute on Character Count to `polite` when component is focused and then change back to `off` when component is blurred", async ({
  mount,
  page,
}) => {
  await mount(<CharacterLimitWithButton />);

  const characterCount = page.getByTestId("visually-hidden-character-count");
  const textarea = page.getByRole("textbox");

  await expect(characterCount).toHaveAttribute("aria-live", "off");

  await textarea.fill("Foo");

  await expect(characterCount).toHaveAttribute("aria-live", "polite");

  await page.getByRole("button", { name: "Click Me" }).click();

  await expect(characterCount).toHaveAttribute("aria-live", "off");
});

test.describe("Accessibility tests for Textarea component", () => {
  test("should pass accessibility tests with default", async ({
    mount,
    page,
  }) => {
    await mount(<TextareaComponent />);

    await checkAccessibility(page);
  });

  test("should pass accessibility tests with inputHint and characterLimit", async ({
    mount,
    page,
  }) => {
    await mount(
      <TextareaComponent
        inputHint="Hint text (optional)."
        characterLimit={50}
        value="Foo"
      />,
    );

    await checkAccessibility(page);
  });

  test("should pass accessibility tests with required", async ({
    mount,
    page,
  }) => {
    await mount(<TextareaComponent required />);

    await checkAccessibility(page);
  });

  test("should pass accessibility tests with disabled", async ({
    mount,
    page,
  }) => {
    await mount(
      <TextareaComponent
        disabled
        inputHint="Hint text (optional)."
        characterLimit={50}
      />,
    );

    await checkAccessibility(page);
  });

  test("should pass accessibility tests with readOnly", async ({
    mount,
    page,
  }) => {
    await mount(<TextareaComponent readOnly value="Read only value" />);

    await checkAccessibility(page);
  });

  test("should pass accessibility tests with labelInline", async ({
    mount,
    page,
  }) => {
    await mount(<TextareaComponent labelInline />);

    await checkAccessibility(page);
  });

  test("should pass accessibility tests with inputIcon", async ({
    mount,
    page,
  }) => {
    await mount(<TextareaComponent inputIcon="search" />);

    await checkAccessibility(page);
  });

  test("should pass accessibility tests with validation", async ({
    mount,
    page,
  }) => {
    await mount(<ValidationExample />);

    await checkAccessibility(page);
  });

  test("should pass accessibility tests with validation message below the input", async ({
    mount,
    page,
  }) => {
    await mount(<ValidationExample validationMessagePositionTop={false} />);

    await checkAccessibility(page);
  });

  test("should pass accessibility tests with validation and labelInline", async ({
    mount,
    page,
  }) => {
    await mount(<ValidationExample labelInline />);

    await checkAccessibility(page);
  });
});
