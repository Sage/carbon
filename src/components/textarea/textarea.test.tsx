import React, { useState } from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { testStyledSystemMargin } from "../../__spec_helper__/__internal__/test-utils";
import Textarea, { TextareaProps } from ".";
import guid from "../../__internal__/utils/helpers/guid";
import Logger from "../../__internal__/utils/logger";
import { parseValueUnit } from "./textarea.component";

jest.mock("../../__internal__/utils/logger");

jest.mock("../../__internal__/utils/helpers/guid");
const mockedGuid = "guid-12345";
(guid as jest.MockedFunction<typeof guid>).mockImplementation(() => mockedGuid);

type CustomType = Omit<TextareaProps, "onChange" | "value"> & {
  value?: string;
};

const MockComponent = (props: CustomType) => {
  const [value, setValue] = useState(() => props.value ?? "Initial content");
  return (
    <Textarea
      {...props}
      value={value}
      onChange={(e) => setValue(e.target.value)}
    />
  );
};

test("should render a textarea element", () => {
  render(<MockComponent />);
  const textarea = screen.getByRole("textbox");
  expect(textarea).toBeInTheDocument();
  expect(textarea.tagName).toEqual("TEXTAREA");
});

test("calls onFocus and onBlur when the textarea gains and loses focus", async () => {
  const user = userEvent.setup();
  const onFocus = jest.fn();
  const onBlur = jest.fn();
  render(<MockComponent onFocus={onFocus} onBlur={onBlur} />);

  await user.click(screen.getByRole("textbox"));

  expect(onFocus).toHaveBeenCalledTimes(1);

  await user.tab();

  expect(onBlur).toHaveBeenCalledTimes(1);
});

test("should not render character counter if no characterLimit prop is given", () => {
  render(<MockComponent />);
  expect(screen.queryByText(/you can enter up to/i)).not.toBeInTheDocument();
});

test("should render character counter if characterLimit prop is given", () => {
  render(<MockComponent characterLimit={5} />);
  expect(screen.getByText(/you can enter up to/i)).toBeInTheDocument();
});

test("should not render a placeholder if disabled", () => {
  render(<MockComponent placeholder="foo" disabled />);
  expect(screen.getByRole("textbox")).toHaveAttribute("placeholder", "");
});

test("should render a placeholder when provided", () => {
  render(<MockComponent placeholder="Enter text here" />);
  expect(screen.getByRole("textbox")).toHaveAttribute(
    "placeholder",
    "Enter text here",
  );
});

test("should apply maxWidth styling correctly", () => {
  render(<MockComponent maxWidth="50%" />);
  expect(screen.getByTestId("input-wrapper")).toHaveStyle({
    "max-width": "50%",
  });
});

test("should focus the textarea on mount when autoFocus is true", () => {
  render(<MockComponent autoFocus />);

  expect(screen.getByRole("textbox")).toHaveFocus();
});

test("should disable the textarea when disabled is true", () => {
  render(<MockComponent disabled />);

  expect(screen.getByRole("textbox")).toBeDisabled();
});

test("should make the textarea read only and still render the placeholder when readOnly is true", () => {
  render(<MockComponent placeholder="foo" readOnly />);

  const textarea = screen.getByRole("textbox");
  expect(textarea).toHaveAttribute("readonly");
  expect(textarea).toHaveAttribute("placeholder", "foo");
});

testStyledSystemMargin(
  (props) => <MockComponent data-role="textarea-wrapper" {...props} />,
  () => screen.getByTestId("textarea-wrapper"),
);

test("should display the correct value when the value prop is set", () => {
  render(<MockComponent />);

  expect(screen.getByRole("textbox")).toHaveTextContent("Initial content");
});

test("styles the textarea appropriately when an icon is present inside", () => {
  render(<MockComponent inputIcon="search" />);
  expect(screen.getByRole("textbox")).toHaveStyleRule(
    "padding-right",
    "var(--global-size-m)",
  );
});

test("should have default min-height of 79px if no minHeight is specified", () => {
  render(<MockComponent />);

  const textarea = screen.getByRole("textbox");

  expect(textarea).toHaveStyle({ "min-height": "79px" });
});

test("should have default min-height for specified size if the minHeight is smaller", () => {
  render(<MockComponent size="medium" minHeight={10} />);

  const textarea = screen.getByRole("textbox");

  expect(textarea).toHaveStyle({ "min-height": "79px" });
});

test("should keep the size default min-height when rows is provided and scrollHeight is 0", () => {
  const scrollHeightSpy = jest
    .spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get")
    .mockReturnValue(0);

  render(<MockComponent rows={3} />);

  expect(screen.getByRole("textbox")).toHaveStyle({ "min-height": "79px" });

  scrollHeightSpy.mockRestore();
});

test("should have default min-height of 71px if size is small", () => {
  render(<MockComponent size="small" />);

  const textarea = screen.getByRole("textbox");

  expect(textarea).toHaveStyle({ "min-height": "71px" });
});

test("should have default min-height of 96px if size is large", () => {
  render(<MockComponent size="large" />);

  const textarea = screen.getByRole("textbox");

  expect(textarea).toHaveStyle({ "min-height": "96px" });
});

test("should apply the correct min-height if minHeight is specified", () => {
  render(<MockComponent minHeight={200} />);

  const textarea = screen.getByRole("textbox");

  expect(textarea).toHaveStyle({ "min-height": "200px" });
});

test.each([
  "enter",
  "done",
  "go",
  "next",
  "previous",
  "search",
  "send",
] as NonNullable<
  React.TextareaHTMLAttributes<HTMLTextAreaElement>["enterKeyHint"]
>[])(
  "'enterKeyHint' is correctly passed to the input when prop value is '%s'",
  (keyHint) => {
    render(<MockComponent enterKeyHint={keyHint} />);

    expect(screen.getByRole("textbox")).toHaveAttribute(
      "enterkeyhint",
      keyHint,
    );
  },
);

test.each(["error", "warning"])(
  "when %s validation prop is true, does not render a validation message",
  (validationProp) => {
    render(<MockComponent {...{ [validationProp]: true }} />);
    expect(screen.queryByTestId("validation-message")).not.toBeInTheDocument();
  },
);

test.each(["warning", "error"])(
  "with id prop provided, a string %s validation message provides an accessible description",
  (validationType) => {
    render(
      <MockComponent id="foo" label="bar" {...{ [validationType]: "test" }} />,
    );
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("test");
  },
);

test.each(["warning", "error"])(
  "without an id prop, a string %s validation message provides an accessible description",
  (validationType) => {
    render(<MockComponent label="bar" {...{ [validationType]: "test" }} />);
    expect(screen.getByRole("textbox")).toHaveAccessibleDescription("test");
  },
);

test("renders the hint when inputHint prop is provided", () => {
  render(<MockComponent label="Textarea" inputHint="foo" />);
  expect(screen.getByText("foo")).toBeInTheDocument();
});

test("assigns the input hint as the accessible description of the textarea", () => {
  render(<MockComponent label="Textarea" inputHint="bar" />);
  expect(screen.getByRole("textbox")).toHaveAccessibleDescription("bar");
});

test("renders the deprecated labelHelp as hint text when inputHint is not provided", () => {
  render(<MockComponent label="Textarea" labelHelp="legacy label help" />);
  expect(screen.getByText("legacy label help")).toBeVisible();
});

test("renders the hint when inputHint is provided without a label", () => {
  render(<MockComponent inputHint="hint with no label" />);

  expect(screen.getByText("hint with no label")).toBeInTheDocument();
  expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
    "hint with no label",
  );
});

test("sets the accessible label to the provided aria-labelledby", () => {
  const Component = () => (
    <>
      <p id="test">label</p>
      <MockComponent aria-labelledby="test" />
    </>
  );
  render(<Component />);

  expect(screen.getByRole("textbox")).toHaveAccessibleName("label");
});

test("appends the provided `aria-describedby` to the accessible description", () => {
  const Component = () => (
    <>
      <p id="test">description</p>
      <MockComponent
        label="Textarea"
        inputHint="hint text"
        aria-describedby="test"
      />
    </>
  );
  render(<Component />);

  expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
    "hint text description",
  );
});

test("assigns the character limit hint as the textarea's accessible description", () => {
  render(<MockComponent id="textarea-id" value="foo" characterLimit={73} />);
  expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
    "You can enter up to 73 characters",
  );
});

describe('when the "expandable" prop is set to "true"', () => {
  it("sets the height of the textarea to the same as its scrollHeight on window resize", () => {
    render(<MockComponent expandable />);
    const expectedScrollHeight = 500;

    const textarea = screen.getByRole("textbox");

    jest
      .spyOn(textarea, "scrollHeight", "get")
      .mockImplementation(() => expectedScrollHeight);

    fireEvent.resize(window);

    expect(textarea).toHaveStyle({ height: `${expectedScrollHeight}px` });
  });

  it("sets the height of the textarea to the same as its scrollHeight on component update", async () => {
    const ControlledExpandableTextArea = () => {
      const [value, setValue] = useState("");
      return (
        <Textarea
          expandable
          value={value}
          onChange={(e) => setValue(e.target.value)}
        />
      );
    };
    render(<ControlledExpandableTextArea />);
    const expectedScrollHeight = 500;
    const user = userEvent.setup();

    const textarea = screen.getByRole("textbox");
    jest
      .spyOn(textarea, "scrollHeight", "get")
      .mockImplementation(() => expectedScrollHeight);

    await user.clear(textarea);
    await user.type(textarea, "abc");

    expect(textarea).toHaveStyle({ height: `${expectedScrollHeight}px` });
  });
});

test('when the "expandable" prop is false, the height of the textarea remains unchanged when the window is resized', () => {
  render(<MockComponent />);

  const expectedScrollHeight = 500;
  const originalHeight = "50px";
  const textarea = screen.getByRole("textbox");

  textarea.style.height = originalHeight;
  jest
    .spyOn(textarea, "scrollHeight", "get")
    .mockImplementation(() => expectedScrollHeight);

  fireEvent.resize(window);

  expect(textarea.style.height).toEqual(originalHeight);
});

test('when the "expandable" prop is true, and maxRows is set, the height of the textarea will not go over the height of the maxRows', async () => {
  const paddingTop = 8;
  const paddingBottom = 8;
  const rowHeight = 21;
  const maxRows = 5;
  const maxHeight = rowHeight * maxRows + paddingTop + paddingBottom;

  let mockScrollHeight = rowHeight + paddingTop + paddingBottom;
  jest
    .spyOn(HTMLTextAreaElement.prototype, "scrollHeight", "get")
    .mockImplementation(() => mockScrollHeight);

  render(<MockComponent expandable maxRows={maxRows} size="medium" />);

  const user = userEvent.setup();
  const textarea = screen.getByRole("textbox") as HTMLTextAreaElement;

  await user.click(textarea);

  const lines = ["1", "2", "3", "4", "5", "6", "7"];
  for (const line of lines) {
    await user.keyboard(line);
    await user.keyboard("{Enter}");
    mockScrollHeight += rowHeight;
  }

  const height = parseFloat(window.getComputedStyle(textarea).height);

  expect(height).toBe(maxHeight);
});

test("renders a label that is linked to the TextArea, if the label prop is promoted", () => {
  render(<MockComponent label="This is a Text Area" />);

  expect(screen.getByLabelText("This is a Text Area")).toBe(
    screen.getByRole("textbox"),
  );
});

test("when labelInline is set, the label uses the supported inline layout", () => {
  render(<MockComponent label="foo" labelInline />);

  expect(screen.getByTestId("label-wrapper")).toHaveStyle({
    alignItems: "end",
    width: "20%",
  });
});

test("inputWidth sets the width of the input", () => {
  render(<MockComponent label="foo" inputWidth={50} />);

  expect(screen.getByTestId("input-wrapper")).toHaveStyle({ width: "50%" });
});

test("inputWidth supports a width of zero", () => {
  render(<MockComponent label="foo" inputWidth={0} />);

  expect(screen.getByTestId("input-wrapper")).toHaveStyle({ width: "0%" });
});

test("when labelInline is set, inputWidth sets the input width and the label takes the remaining width", () => {
  render(<MockComponent label="foo" labelInline inputWidth={70} />);

  expect(screen.getByTestId("label-wrapper")).toHaveStyle({ width: "30%" });
  expect(screen.getByTestId("input-wrapper")).toHaveStyle({ width: "70%" });
});

test("when an expandable textarea unmounts, the event listener is removed from the window", () => {
  const removeEventListenerSpy = jest.spyOn(window, "removeEventListener");

  const { unmount } = render(
    <Textarea
      value="foo"
      name="textarea"
      onChange={jest.fn()}
      label="Label"
      expandable
      rows={10}
      characterLimit={100}
    />,
  );

  unmount();

  expect(removeEventListenerSpy).toHaveBeenCalledWith(
    "resize",
    expect.any(Function),
  );

  removeEventListenerSpy.mockRestore();
});

test("when textarea cannot be expanded, it does not remove any event listener from the window", () => {
  const removeEventListenerSpy = jest.spyOn(window, "removeEventListener");

  const { unmount } = render(
    <Textarea
      id="Dummy Area"
      name="textarea"
      value="foo"
      onChange={jest.fn()}
      label="Label"
      rows={10}
    />,
  );

  unmount();

  expect(removeEventListenerSpy).not.toHaveBeenCalledWith(
    "resize",
    expect.any(Function),
  );

  removeEventListenerSpy.mockRestore();
});

test("the required prop is passed to the input", () => {
  render(<MockComponent required label="required" />);
  expect(screen.getByRole("textbox")).toBeRequired();
});

describe("validation messages", () => {
  it.each(["error", "warning"])(
    "the validation text is assigned as the accessible description for textarea element",
    (validationType) => {
      render(
        <MockComponent
          label="Textarea"
          inputHint="Hint"
          {...{ [validationType]: "Validation" }}
        />,
      );

      expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
        "Hint Validation",
      );
    },
  );

  it.each(["error", "warning"])(
    "the validation text is assigned as the accessible description for textarea element when validationMessagePositionTop is false",
    (validationType) => {
      render(
        <MockComponent
          label="Textarea"
          inputHint="Hint"
          {...{ [validationType]: "Validation" }}
          validationMessagePositionTop={false}
        />,
      );

      expect(screen.getByRole("textbox")).toHaveAccessibleDescription(
        "Hint Validation",
      );
    },
  );
});

test("accepts ref as a ref object", () => {
  const ref = { current: null };
  render(<Textarea ref={ref} value="" onChange={jest.fn} />);

  expect(ref.current).toBe(screen.getByRole("textbox"));
});

test("accepts ref as a ref callback", () => {
  const ref = jest.fn();
  render(<Textarea ref={ref} value="" onChange={jest.fn} />);

  expect(ref).toHaveBeenCalledWith(screen.getByRole("textbox"));
});

test("sets ref to empty after unmount", () => {
  const ref = { current: null };
  const { unmount } = render(
    <Textarea ref={ref} value="" onChange={jest.fn} />,
  );

  unmount();

  expect(ref.current).toBe(null);
});

test("applies the requested resize behavior", () => {
  render(<MockComponent resize="both" />);
  expect(screen.getByRole("textbox")).toHaveStyle({ resize: "both" });
});

describe("parseValueUnit", () => {
  const validCases: Array<[string, number]> = [
    ["12px", 12],
    ["1.5rem", 1.5],
    ["2em", 2],
    ["50%", 50],
    ["-4px", -4],
  ];

  it.each(validCases)("parses %s to %d", (input, expected) => {
    expect(parseValueUnit(input)).toBe(expected);
  });

  it("returns 0 and logs a warning on invalid input", () => {
    expect(parseValueUnit("12pixels")).toBe(0);
    expect(Logger.warn).toHaveBeenCalledWith(
      'Unexpected value/unit format: "12pixels"',
    );
  });
});

test("keeps the consumer ref attached and label focus working after rerendering", async () => {
  const user = userEvent.setup();
  const ref = jest.fn<void, [HTMLTextAreaElement | null]>();
  const example = () => (
    <Textarea ref={ref} label="Message" value="" onChange={() => {}} />
  );
  const { rerender } = render(example());
  const textarea = screen.getByRole("textbox");
  const calls = ref.mock.calls.length;

  rerender(example());
  await user.click(screen.getByText("Message"));

  expect(textarea).toHaveFocus();
  expect(ref).toHaveBeenCalledTimes(calls);
  expect(ref).toHaveBeenLastCalledWith(textarea);
});
