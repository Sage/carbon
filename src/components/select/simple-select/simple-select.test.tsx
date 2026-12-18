import React, { useState } from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Box from "../../box";
import Button from "../../button";
import Dialog from "../../dialog";
import { testStyledSystemMargin } from "../../../__spec_helper__/__internal__/test-utils";

import SimpleSelect, { CustomSelectChangeEvent, SimpleSelectProps } from ".";
import StyledSelect from "../select.style";
import ActionOption from "../action-option";
import Option from "../option";
import OptionGroupHeader from "../option-group-header";
import { CHARACTERS } from "../../../../playwright/support/constants";
import setupSelectMocks from "../setup-select-mocks";

jest.mock("../../../hooks/useMediaQuery", () => ({
  __esModule: true,
  default: jest.fn(() => true),
}));

jest.mock("@floating-ui/react-dom", () => {
  const actual = jest.requireActual("@floating-ui/react-dom");

  return {
    ...actual,
    autoUpdate: jest.fn(() => () => {}),
    useFloating: jest.fn((options) => ({
      ...actual.useFloating(options),
      isPositioned: true,
    })),
  };
});

beforeEach(() => {
  setupSelectMocks();
});

afterEach(() => {
  jest.restoreAllMocks();
});

type InteractiveComponentProps = Omit<
  SimpleSelectProps,
  "onChange" | "value"
> & {
  children: React.ReactNode;
  onChange: (
    ev: CustomSelectChangeEvent | React.ChangeEvent<HTMLInputElement>,
  ) => void;
  value?: string;
};

const InteractiveComponent = ({
  children,
  onChange,
  value = "",
  ...props
}: InteractiveComponentProps) => {
  const [internalValue, setValue] = useState(value);
  return (
    <SimpleSelect
      onChange={(event) => {
        setValue(event.target.value);
        onChange(event);
      }}
      value={internalValue}
      {...props}
    >
      {children}
    </SimpleSelect>
  );
};

test("renders a visually-hidden input box", () => {
  render(
    <SimpleSelect label="Colour" onChange={() => {}} value="">
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  const input = screen.getByRole("combobox");
  expect(input).toBeInTheDocument();
  expect(input).not.toBeVisible();
});

// Styling test for coverage - styles are covered by Chromatic
test("keeps transparent as a compatibility alias for the subtle variant", () => {
  render(
    <SimpleSelect label="Colour" onChange={() => {}} transparent value="">
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  expect(screen.getByRole("combobox")).toHaveStyle(
    "background-color: rgba(0, 0, 0, 0)",
  );
});

test("applies the subtle variant to the input", () => {
  render(
    <SimpleSelect label="Colour" onChange={() => {}} variant="subtle" value="">
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  expect(screen.getByTestId("input-container")).toHaveAttribute(
    "data-is-subtle",
    "true",
  );
});

test("applies each input size when multiple sizes are rendered together", () => {
  const sizes = [
    {
      size: "small",
      height: "var(--global-size-s)",
      padding: "var(--global-space-comp-xs) var(--global-space-comp-s)",
    },
    {
      size: "medium",
      height: "var(--global-size-m)",
      padding: "var(--global-space-comp-s) var(--global-space-comp-m)",
    },
    {
      size: "large",
      height: "var(--global-size-l)",
      padding: "var(--global-space-comp-m) var(--global-space-comp-l)",
    },
  ] as const;

  render(
    <>
      {sizes.map(({ size }) => (
        <SimpleSelect
          key={size}
          label="Colour"
          onChange={() => {}}
          size={size}
          value="amber"
        >
          <Option text="amber" value="amber" />
        </SimpleSelect>
      ))}
    </>,
  );

  screen.getAllByTestId("input-container").forEach((input, index) => {
    expect(input).toHaveStyleRule("max-height", sizes[index].height);
    expect(input).toHaveStyleRule("padding", sizes[index].padding);
  });
});

test("uses the inline label gap for small and large selects", () => {
  render(
    <>
      <StyledSelect
        data-role="select-small"
        $labelInline
        $size="small"
        isOpen={false}
      />
      <StyledSelect
        data-role="select-medium"
        $labelInline
        $size="medium"
        isOpen={false}
      />
      <StyledSelect
        data-role="select-large"
        $labelInline
        $size="large"
        isOpen={false}
      />
    </>,
  );

  expect(screen.getByTestId("select-small")).toHaveStyleRule(
    "gap",
    "var(--global-space-comp-l)",
    { modifier: '& [data-role="select-textbox"]' },
  );
  expect(screen.getByTestId("select-large")).toHaveStyleRule(
    "gap",
    "var(--global-space-comp-xl)",
    { modifier: '& [data-role="select-textbox"]' },
  );
  expect(screen.getByTestId("select-medium")).not.toHaveStyleRule(
    "gap",
    expect.anything(),
    { modifier: '& [data-role="select-textbox"]' },
  );
});

test("supports the non-deprecated TextInput props", async () => {
  render(
    <SimpleSelect
      autoFocus
      formattedValue="Formatted amber"
      inputHint="Choose a colour"
      label="Colour"
      maxWidth="400px"
      onChange={() => {}}
      prefix="Tone"
      value="amber"
    >
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  expect(screen.getByRole("combobox")).toHaveFocus();
  expect(screen.getByText("Formatted amber")).toBeVisible();
  expect(screen.getByText("Choose a colour")).toBeVisible();
  expect(screen.getByText("Tone")).toBeVisible();
});

test("accepts deprecated props without applying or forwarding them", async () => {
  const user = userEvent.setup();
  const deprecatedCallback = jest.fn();

  render(
    <SimpleSelect
      adaptiveLabelBreakpoint={500}
      align="right"
      deferTimeout={1}
      fieldHelp="Deprecated field help"
      helpAriaLabel="Deprecated help label"
      iconOnClick={deprecatedCallback}
      iconOnMouseDown={deprecatedCallback}
      iconTabIndex={0}
      inert=""
      info="Deprecated info"
      inputIcon="home"
      isRequired
      label="Colour"
      labelAlign="right"
      labelHelp="Deprecated label help"
      labelSpacing={2}
      labelWidth={50}
      listPlacement="top"
      listWidth={600}
      multiColumn
      onChange={() => {}}
      onChangeDeferred={deprecatedCallback}
      placeholder="Deprecated placeholder"
      reverse
      tableHeader={<span>Deprecated table header</span>}
      tooltipId="deprecated-tooltip"
      tooltipPosition="left"
      validationOnLabel
      value=""
    >
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  const input = screen.getByRole("combobox");
  expect(input).not.toHaveAttribute("align");
  expect(input).not.toHaveAttribute("inert");
  expect(input).not.toHaveAttribute("placeholder");
  expect(input).not.toBeRequired();
  expect(screen.queryByText("Deprecated field help")).not.toBeInTheDocument();
  expect(screen.queryByText("Deprecated label help")).not.toBeInTheDocument();
  expect(screen.queryByText("Deprecated table header")).not.toBeInTheDocument();

  await user.click(screen.getByTestId("input-icon-toggle"));
  await user.keyboard("a");

  expect(deprecatedCallback).not.toHaveBeenCalled();
  expect(screen.getByTestId("menu-wrapper")).toHaveAttribute(
    "data-floating-placement",
    "bottom",
  );
});

test("displays the selected option text, when value prop matches an option", () => {
  render(
    <SimpleSelect label="Colour" onChange={() => {}} value="amber">
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  expect(screen.getByText("amber", { ignore: "li" })).toBeVisible();
});

test("displays a selected value supplied by a custom Option component", async () => {
  const CustomOption = ({ text, value }: { text: string; value: string }) => (
    <Option text={text} value={value} />
  );

  render(
    <SimpleSelect label="Colour" onChange={() => {}} value="blue">
      <CustomOption text="Blue" value="blue" />
    </SimpleSelect>,
  );

  expect(screen.getByRole("combobox")).toHaveValue("Blue");
});

test("clears the selected label when a wrapper stops rendering its Option", async () => {
  const WrappedOption = ({ renderOption }: { renderOption: boolean }) =>
    renderOption ? <Option text="Blue" value="blue" /> : null;
  const renderSelect = (renderOption: boolean) => (
    <SimpleSelect label="Colour" onChange={() => {}} value="blue">
      <WrappedOption renderOption={renderOption} />
    </SimpleSelect>
  );
  const { rerender } = render(renderSelect(true));
  const input = screen.getByRole("combobox");

  expect(input).toHaveValue("Blue");
  rerender(renderSelect(false));

  await waitFor(() => expect(input).toHaveValue(""));
});

test("does not treat an empty custom Option value as a selection", () => {
  const WrappedOption = ({ value }: { value: string }) => (
    <Option text="Empty" value={value} />
  );
  render(
    <SimpleSelect label="Colour" onChange={() => {}} value="">
      <WrappedOption value="" />
    </SimpleSelect>,
  );

  expect(screen.getByRole("combobox")).toHaveValue("");
});

test("shows an empty input when no value is supplied for a custom Option", () => {
  const WrappedOption = () => <Option text="Amber" value="amber" />;
  // JavaScript consumers can omit the value required by the TypeScript API.
  const props = {
    label: "Colour",
    onChange: () => {},
  } as unknown as SimpleSelectProps;
  render(
    <SimpleSelect {...props}>
      <WrappedOption />
    </SimpleSelect>,
  );

  expect(screen.getByRole("combobox")).toHaveValue("");
});

test("displays the resolved text after selecting a custom Option with internal props", async () => {
  const user = userEvent.setup();
  const WrappedOption = () => <Option text="Green" value="green" />;

  render(
    <InteractiveComponent label="Colour" onChange={() => {}}>
      <WrappedOption />
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");
  await user.click(input);
  await user.click(await screen.findByRole("option", { name: "Green" }));
  await waitFor(() => expect(input).toHaveValue("Green"));
});

test("displays an initially selected custom Option with internal props", async () => {
  const WrappedOption = () => <Option text="Green" value="green" />;

  render(
    <SimpleSelect label="Colour" onChange={() => {}} value="green">
      <WrappedOption />
    </SimpleSelect>,
  );

  expect(screen.getByRole("combobox")).toHaveValue("Green");
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
});

test("uses a custom Option's resolved text for typeahead", async () => {
  const user = userEvent.setup();
  const WrappedOption = () => <Option text="Green" value="green" />;

  render(
    <InteractiveComponent label="Colour" onChange={() => {}}>
      <WrappedOption />
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");
  await user.click(input);
  await user.keyboard("g");
  await waitFor(() => expect(input).toHaveValue("Green"));
});

test("uses custom Option metadata for typeahead while the list is closed", async () => {
  const user = userEvent.setup();
  const WrappedOption = () => <Option text="Green" value="green" />;

  render(
    <InteractiveComponent label="Colour" onChange={() => {}}>
      <WrappedOption />
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  input.focus();
  await user.keyboard("g");

  await waitFor(() => expect(input).toHaveValue("Green"));
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
});

test("walks fragments and ignores non-option children during typeahead", async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  const WrappedOption = () => <Option text="Green" value="green" />;

  render(
    <InteractiveComponent label="Colour" onChange={onChange}>
      {null}
      text child
      <span>Ignored child</span>
      <React.Fragment>
        <OptionGroupHeader label="Cool colours" />
        <WrappedOption />
      </React.Fragment>
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");
  input.focus();
  await user.keyboard("g");

  await waitFor(() => expect(input).toHaveValue("Green"));
  expect(onChange).toHaveBeenCalledWith(
    expect.objectContaining({ target: { value: "green" } }),
  );
});

test("cycles wrapped Options in their current rendered order", async () => {
  const user = userEvent.setup();
  const WrappedOptions = ({ reverse }: { reverse: boolean }) =>
    reverse ? (
      <>
        <Option id="black" text="Black" value="black" />
        <Option id="blue" text="Blue" value="blue" />
      </>
    ) : (
      <>
        <Option id="blue" text="Blue" value="blue" />
        <Option id="black" text="Black" value="black" />
      </>
    );
  const renderSelect = (reverse: boolean) => (
    <InteractiveComponent label="Colour" onChange={() => {}}>
      <WrappedOptions reverse={reverse} />
    </InteractiveComponent>
  );
  const { rerender } = render(renderSelect(false));
  rerender(renderSelect(true));

  const input = screen.getByRole("combobox");
  input.focus();
  await user.keyboard("bb");

  await waitFor(() => expect(input).toHaveValue("Blue"));
});

test("removes custom Option metadata when its value becomes undefined", async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  const WrappedOption = ({
    text = "Delta",
    value,
  }: {
    text?: string;
    value?: string;
  }) => <Option id="custom-delta" text={text} value={value as string} />;
  const { rerender } = render(
    <SimpleSelect label="Colour" onChange={onChange} value="delta">
      <WrappedOption value="delta" />
    </SimpleSelect>,
  );
  const input = screen.getByRole("combobox");
  expect(input).toHaveValue("Delta");
  await user.click(input);

  rerender(
    <SimpleSelect label="Colour" onChange={onChange} value="delta">
      <WrappedOption />
    </SimpleSelect>,
  );
  await waitFor(() => expect(input).not.toHaveValue("Delta"));
  rerender(
    <SimpleSelect label="Colour" onChange={onChange} value="delta">
      <WrappedOption text="Missing" />
    </SimpleSelect>,
  );

  input.focus();
  await user.keyboard("d");
  expect(onChange).not.toHaveBeenCalled();
});

test("does not select a disabled custom Option through typeahead", async () => {
  const user = userEvent.setup();
  const WrappedOption = () => (
    <Option text="Disabled" value="disabled" disabled />
  );

  render(
    <InteractiveComponent label="Colour" onChange={() => {}}>
      <WrappedOption />
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");
  await user.click(input);
  await user.keyboard("d");
  expect(input).toHaveValue("");
});

test("skips callback-backed ActionOptions inside custom wrappers during typeahead", async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  const onAction = jest.fn();
  const WrappedOptions = () => (
    <>
      <ActionOption text="Add animal" value="add-animal" onClick={onAction} />
      <Option text="Alpaca" value="alpaca" />
    </>
  );

  render(
    <InteractiveComponent label="Animal" onChange={onChange}>
      <WrappedOptions />
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");
  input.focus();
  await user.keyboard("a");

  await waitFor(() => expect(input).toHaveValue("Alpaca"));
  expect(onAction).not.toHaveBeenCalled();
  expect(onChange).toHaveBeenCalledWith(
    expect.objectContaining({ target: { value: "alpaca" } }),
  );
});

test("skips resolved disabled custom Options in typeahead order", async () => {
  const user = userEvent.setup();
  const DisabledOption = () => <Option text="Dingo" value="dingo" disabled />;
  const EnabledOption = () => <Option text="Dolphin" value="dolphin" />;

  render(
    <InteractiveComponent label="Animal" onChange={() => {}}>
      <DisabledOption />
      <EnabledOption />
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");
  input.focus();
  await user.keyboard("d");

  await waitFor(() => expect(input).toHaveValue("Dolphin"));
});

test("keeps resolved custom Option metadata stable across equivalent object values", async () => {
  const user = userEvent.setup();

  const WrappedOption = ({ value }: { value: { id: string } }) => (
    <Option id="custom-blue" text="Blue" value={value} />
  );
  const makeSelect = () => (
    <SimpleSelect label="Colour" onChange={() => {}} value={{ id: "blue" }}>
      <WrappedOption value={{ id: "blue" }} />
    </SimpleSelect>
  );

  const { rerender } = render(makeSelect());
  const input = screen.getByRole("combobox");
  await user.click(input);
  rerender(makeSelect());

  await waitFor(() => expect(input).toHaveValue("Blue"));
});

test("updates an equivalent selected object reference in wrapped Option metadata", async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  const WrappedOption = ({ value }: { value: { code: string } }) => (
    <Option id="custom-blue" text="Blue" value={value} />
  );
  const OtherOption = () => (
    <Option id="custom-green" text="Green" value={{ code: "green" }} />
  );
  const renderSelect = (selectedValue: { code: string }) => (
    <SimpleSelect label="Colour" onChange={onChange} value={selectedValue}>
      <WrappedOption value={selectedValue} />
      <OtherOption />
    </SimpleSelect>
  );
  const initialValue = { code: "blue" };
  const updatedValue = { code: "blue" };
  const { rerender } = render(renderSelect(initialValue));
  rerender(renderSelect(updatedValue));

  const input = screen.getByRole("combobox");
  await waitFor(() => expect(input).toHaveValue("Blue"));
  input.focus();
  await user.keyboard("b");

  await waitFor(() => expect(onChange).toHaveBeenCalled());
  expect(onChange.mock.calls.at(-1)?.[0].target.value).toBe(updatedValue);
});

test("keeps equivalent unselected wrapped Option metadata stable", async () => {
  const WrappedOption = ({ value }: { value: { code: string } }) => (
    <Option id="custom-blue" text="Blue" value={value} />
  );
  const renderSelect = () => (
    <SimpleSelect label="Colour" onChange={() => {}} value={{ code: "red" }}>
      <WrappedOption value={{ code: "blue" }} />
    </SimpleSelect>
  );
  const { rerender } = render(renderSelect());
  rerender(renderSelect());

  await waitFor(() => expect(screen.getByRole("combobox")).toHaveValue(""));
});

test("keeps equivalent wrapped Option metadata stable without a selection", async () => {
  const WrappedOption = ({ value }: { value: { code: string } }) => (
    <Option id="custom-blue" text="Blue" value={value} />
  );
  const props = {
    label: "Colour",
    onChange: () => {},
  } as unknown as SimpleSelectProps;
  const renderSelect = () => (
    <SimpleSelect {...props}>
      <WrappedOption value={{ code: "blue" }} />
    </SimpleSelect>
  );
  const { rerender } = render(renderSelect());
  rerender(renderSelect());

  await waitFor(() => expect(screen.getByRole("combobox")).toHaveValue(""));
});

test("updates a custom Option when its rendered value changes", async () => {
  const user = userEvent.setup();
  const WrappedOption = ({ text, value }: { text: string; value: string }) => (
    <Option id="custom-colour" text={text} value={value} />
  );
  const OtherWrappedOption = () => (
    <Option id="custom-amber" text="Amber" value="amber" />
  );
  const { rerender } = render(
    <SimpleSelect label="Colour" onChange={() => {}} value="green">
      <WrappedOption text="Blue" value="blue" />
      <OtherWrappedOption />
    </SimpleSelect>,
  );
  const input = screen.getByRole("combobox");
  await user.click(input);
  rerender(
    <SimpleSelect label="Colour" onChange={() => {}} value="green">
      <WrappedOption text="Green" value="green" />
      <OtherWrappedOption />
    </SimpleSelect>,
  );

  await waitFor(() => expect(input).toHaveValue("Green"));
});

test("updates wrapped object payload metadata when an ID stays the same", async () => {
  const WrappedOption = ({
    text,
    value,
  }: {
    text: string;
    value: { id: string; colour: string };
  }) => <Option id="custom-blue" text={text} value={value} />;
  const renderSelect = (text: string, colour: string) => (
    <SimpleSelect
      label="Colour"
      onChange={() => {}}
      value={{ id: "blue", colour }}
    >
      <WrappedOption text={text} value={{ id: "blue", colour }} />
    </SimpleSelect>
  );
  const { rerender } = render(renderSelect("Blue", "light"));

  rerender(renderSelect("Navy", "dark"));

  await waitFor(() => expect(screen.getByRole("combobox")).toHaveValue("Navy"));
});

test("keeps a selectable ActionOption displayed and selected in a controlled flow", async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();

  render(
    <InteractiveComponent label="Colour" onChange={onChange}>
      <Option text="amber" value="amber" />
      <ActionOption text="Add an item" value="add" />
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");
  await user.click(input);
  await user.click(await screen.findByRole("option", { name: "Add an item" }));

  expect(onChange).toHaveBeenCalledWith(
    expect.objectContaining({
      target: expect.objectContaining({ value: "add" }),
      selectionConfirmed: true,
    }),
  );
  await waitFor(() => expect(input).toHaveValue("Add an item"));

  await user.click(input);
  const selectedAction = await screen.findByRole("option", {
    name: "Add an item",
  });
  expect(selectedAction).toHaveAttribute("aria-selected", "true");
  expect(within(selectedAction).getByTestId("selected-icon")).toBeVisible();
});

test("clears option selection when value prop is set to an empty string", () => {
  const { rerender } = render(
    <SimpleSelect label="Colour" onChange={() => {}} value="amber">
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );
  rerender(
    <SimpleSelect label="Colour" onChange={() => {}} value="">
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  expect(screen.getByRole("combobox")).toHaveValue("");
});

test("hides select text overlay from screen readers using aria-hidden", () => {
  render(
    <SimpleSelect label="Colour" onChange={() => {}} value="">
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  expect(screen.getByTestId("select-text")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
});

describe("accessible name of the input", () => {
  it("is set to the label prop when provided", () => {
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    expect(screen.getByRole("combobox")).toHaveAccessibleName("Colour");
  });

  it("is set to the aria-label prop when provided", () => {
    render(
      <SimpleSelect aria-label="Colour" onChange={() => {}} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    expect(screen.getByRole("combobox")).toHaveAccessibleName("Colour");
  });

  it("is set to the aria-label when both aria-label and label props are passed", () => {
    render(
      <SimpleSelect
        label="foobar"
        onChange={() => {}}
        aria-label="Colour"
        value=""
      >
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    expect(screen.getByRole("combobox")).toHaveAccessibleName("Colour");
  });

  it("is set to the text referenced by the aria-labelledby prop when provided", () => {
    render(
      <>
        <h2 id="my-select-heading">My Select</h2>
        <SimpleSelect
          aria-labelledby="my-select-heading"
          onChange={() => {}}
          value=""
        >
          <Option text="amber" value="amber" />
        </SimpleSelect>
      </>,
    );

    expect(screen.getByRole("combobox")).toHaveAccessibleName("My Select");
  });

  it("is set to the text referenced by aria-labelledby when both aria-labelledby and aria-label props are passed", () => {
    render(
      <>
        <h2 id="my-select-heading">My Select</h2>
        <SimpleSelect
          aria-labelledby="my-select-heading"
          aria-label="foobar"
          onChange={() => {}}
          value=""
        >
          <Option text="amber" value="amber" />
        </SimpleSelect>
      </>,
    );

    expect(screen.getByRole("combobox")).toHaveAccessibleName("My Select");
  });
});

test("associates the dropdown list with the correct accessible name from the label prop", async () => {
  const user = userEvent.setup();
  render(
    <SimpleSelect label="Colour" onChange={() => {}} value="">
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  await user.click(screen.getByRole("combobox"));

  expect(await screen.findByRole("listbox")).toHaveAccessibleName("Colour");
});

test("updates input’s aria-activedescendant value when navigating options via keyboard", async () => {
  const user = userEvent.setup();
  render(
    <SimpleSelect label="Colour" onChange={() => {}} value="amber">
      <Option text="amber" value="amber" />
      <Option text="blue" value="blue" />
      <Option id="cherry" text="cherry" value="cherry" />
    </SimpleSelect>,
  );

  const input = screen.getByRole("combobox");
  await user.click(input);

  expect(await screen.findByRole("listbox")).toBeVisible();

  await user.keyboard("{End}");

  expect(input).toHaveFocus();
  expect(input).toHaveAttribute("aria-activedescendant", "cherry");
});

test("positions the dropdown at bottom by default", async () => {
  const user = userEvent.setup();
  render(
    <SimpleSelect label="Colour" onChange={() => {}} value="amber">
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  await user.click(screen.getByRole("combobox"));

  expect(screen.getByTestId("menu-wrapper")).toHaveAttribute(
    "data-floating-placement",
    "bottom",
  );
});

test("applies listMaxHeight and inputWidth to the open list", async () => {
  const user = userEvent.setup();
  render(
    <SimpleSelect
      label="Colour"
      onChange={() => {}}
      value=""
      listMaxHeight={240}
      inputWidth={60}
    >
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  await user.click(screen.getByRole("combobox"));

  expect(await screen.findByRole("listbox")).toHaveStyle("max-height: 240px");
});

test("calls onListScrollBottom when the open list reaches the bottom", async () => {
  const user = userEvent.setup();
  const onListScrollBottom = jest.fn();
  render(
    <SimpleSelect
      label="Colour"
      onChange={() => {}}
      onListScrollBottom={onListScrollBottom}
      value=""
    >
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  await user.click(screen.getByRole("combobox"));
  const listbox = screen.getByRole("listbox");
  Object.defineProperties(listbox, {
    clientHeight: { configurable: true, value: 100 },
    scrollHeight: { configurable: true, value: 300 },
    scrollTop: { configurable: true, writable: true, value: 200 },
  });

  fireEvent.scroll(listbox);

  expect(onListScrollBottom).toHaveBeenCalledTimes(1);
});

describe("loading state", () => {
  it("renders only the loader when isLoading is set and no options are provided", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="" isLoading>
        {[]}
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-loader")).toBeVisible();
    expect(
      screen.queryByRole("option", { name: /amber/i }),
    ).not.toBeInTheDocument();
  });

  it("renders the loader alongside the options when isLoading is set with options", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="" isLoading>
        <Option text="amber" value="amber" />
        <Option text="blue" value="blue" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByRole("option", { name: "amber" })).toBeVisible();
    expect(screen.getByRole("option", { name: "blue" })).toBeVisible();
    expect(screen.getByTestId("select-list-loader")).toBeVisible();
  });

  it("maps the select size to the loader size", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect
        label="Colour"
        onChange={() => {}}
        value=""
        size="large"
        isLoading
      >
        {[]}
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-loader")).toBeVisible();
    expect(screen.getByTestId("ring-loader-svg")).toHaveStyleRule(
      "height",
      "80px",
    );
  });
});

test("ignores the deprecated listPlacement prop", async () => {
  const user = userEvent.setup();
  render(
    <SimpleSelect
      label="Colour"
      onChange={() => {}}
      value="amber"
      listPlacement="top-start"
    >
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  await user.click(screen.getByRole("combobox"));

  expect(screen.getByTestId("menu-wrapper")).toHaveAttribute(
    "data-floating-placement",
    "bottom",
  );
});

describe("typing into the input", () => {
  it("skips callback-backed ActionOptions", async () => {
    const user = userEvent.setup();
    const onAction = jest.fn();
    const onChange = jest.fn();
    render(
      <InteractiveComponent label="Colour" onChange={onChange}>
        <ActionOption
          text="Add an option"
          value="add-option"
          onClick={onAction}
        />
        <Option text="Amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.type(screen.getByRole("combobox"), "a");

    expect(onAction).not.toHaveBeenCalled();
    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        target: expect.objectContaining({ value: "amber" }),
      }),
    );
    expect(screen.getByRole("combobox")).toHaveValue("Amber");
  });

  it("includes selectable ActionOptions", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(
      <InteractiveComponent label="Colour" onChange={onChange}>
        <ActionOption text="Add an option" value="add-option" />
      </InteractiveComponent>,
    );

    await user.type(screen.getByRole("combobox"), "a");

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        target: expect.objectContaining({ value: "add-option" }),
      }),
    );
    expect(screen.getByRole("combobox")).toHaveValue("Add an option");
  });

  it("uses filtered candidate indexes when cycling matches", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" value="amber" onChange={() => {}}>
        <ActionOption
          text="Add an option"
          value="add-option"
          onClick={() => {}}
        />
        <Option text="Amber" value="amber" />
        <Option text="Azure" value="azure" />
      </InteractiveComponent>,
    );

    await user.type(screen.getByRole("combobox"), "a");

    expect(screen.getByRole("combobox")).toHaveValue("Azure");
  });

  it("selects the first option with text starting with the typed printable character", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="amber" value="amber" />
        <Option text="blue" value="blue" />
        <Option text="black" value="black" />
      </InteractiveComponent>,
    );

    await user.type(screen.getByRole("combobox"), "b");

    expect(
      screen.getByText("blue", {
        ignore: 'li, [data-element="menu-item-label"]',
      }),
    ).toBeVisible();
  });

  it("selects the second option with text starting with the typed printable character when typed twice", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="amber" value="amber" />
        <Option text="blue" value="blue" />
        <Option text="black" value="black" />
      </InteractiveComponent>,
    );

    await user.type(screen.getByRole("combobox"), "bb");

    expect(
      screen.getByText("black", {
        ignore: 'li, [data-element="menu-item-label"]',
      }),
    ).toBeVisible();
  });

  test("cycles typeahead across wrapped Options in their rendered order", async () => {
    const user = userEvent.setup();
    const BlueOption = () => <Option text="Blue" value="blue" />;
    const BlackOption = () => <Option text="Black" value="black" />;

    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <BlueOption />
        <BlackOption />
      </InteractiveComponent>,
    );

    const input = screen.getByRole("combobox");
    input.focus();
    await user.keyboard("bb");

    await waitFor(() => expect(input).toHaveValue("Black"));
  });

  it("does not change the selected option when no option text starts with the typed printable character", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="amber" value="amber" />
        <Option text="blue" value="blue" />
        <Option text="black" value="black" />
      </InteractiveComponent>,
    );

    await user.type(screen.getByRole("combobox"), "bx");

    expect(
      screen.getByText("blue", {
        ignore: 'li, [data-element="menu-item-label"]',
      }),
    ).toBeVisible();
  });

  it("selects the first option with text matching the typed substring when typed quickly", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="blue" value="blue" />
        <Option text="black" value="black" />
        <Option text="brown" value="brown" />
      </InteractiveComponent>,
    );

    await user.type(screen.getByRole("combobox"), "bla");

    expect(
      screen.getByText("black", {
        ignore: 'li, [data-element="menu-item-label"]',
      }),
    ).toBeVisible();
  });

  it("keeps the typeahead buffer after a one second pause", async () => {
    jest.useFakeTimers();

    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="blue" value="blue" />
        <Option text="black" value="black" />
      </InteractiveComponent>,
    );

    const input = screen.getByRole("combobox");
    await user.type(input, "bl");
    act(() => jest.advanceTimersByTime(1000));
    await user.type(input, "u");

    expect(
      screen.getByText("blue", {
        ignore: 'li, [data-element="menu-item-label"]',
      }),
    ).toBeVisible();

    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it("uses the typeaheadTimeout prop to control the buffer duration", async () => {
    jest.useFakeTimers();

    const onChange = jest.fn();
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <InteractiveComponent
        label="Colour"
        onChange={onChange}
        typeaheadTimeout={200}
      >
        <Option text="blue" value="blue" />
        <Option text="black" value="black" />
        <Option text="green" value="green" />
      </InteractiveComponent>,
    );

    const input = screen.getByRole("combobox");
    await user.type(input, "bl");
    act(() => jest.advanceTimersByTime(300));
    await user.type(input, "g");

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        target: expect.objectContaining({ value: "green" }),
      }),
    );

    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  it("selects the first option starting with the latest printable character typed after a long pause", async () => {
    jest.useFakeTimers();

    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="blue" value="blue" />
        <Option text="black" value="black" />
        <Option text="brown" value="brown" />
        <Option text="green" value="green" />
      </InteractiveComponent>,
    );

    const input = screen.getByRole("combobox");
    await user.type(input, "bla");
    act(() => jest.runOnlyPendingTimers());
    await user.type(input, "g");

    expect(
      screen.getByText("green", {
        ignore: 'li, [data-element="menu-item-label"]',
      }),
    ).toBeVisible();

    jest.runOnlyPendingTimers();
    jest.useRealTimers();
  });

  ["Meta", "Control"].forEach((specialKey) => {
    test(`does not select any option when a printable character is typed while holding down the ${specialKey} key`, async () => {
      const user = userEvent.setup();
      render(
        <InteractiveComponent label="Colour" onChange={() => {}}>
          <Option text="amber" value="amber" />
          <Option text="blue" value="blue" />
          <Option text="black" value="black" />
        </InteractiveComponent>,
      );

      // Hold special key down while typing 'b'
      await user.type(screen.getByRole("combobox"), `{${specialKey}>}b`);

      expect(screen.getByRole("combobox")).toHaveValue("");
    });
  });

  it("does not change selected option when value prop is set", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="amber">
        <Option text="amber" value="amber" />
        <Option text="blue" value="blue" />
      </SimpleSelect>,
    );

    await user.type(screen.getByRole("combobox"), "blue");

    expect(
      screen.queryByText("blue", {
        ignore: 'li, [data-element="menu-item-label"]',
      }),
    ).not.toBeInTheDocument();
  });

  it("calls onChange prop each time a character typed into the input", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(
      <InteractiveComponent label="Colour" onChange={onChange}>
        <Option text="blue" value="blue" />
        <Option text="black" value="black" />
        <Option text="brown" value="brown" />
      </InteractiveComponent>,
    );

    await user.type(screen.getByRole("combobox"), "bla");

    expect(onChange).toHaveBeenCalledTimes(3);
  });

  it("calls onChange prop with the value of the matched option after a character is typed into the input", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(
      <InteractiveComponent
        label="Colour"
        name="colour"
        id="colour"
        onChange={onChange}
      >
        <Option text="blue" value="blue" />
        <Option text="black" value="black" />
        <Option text="brown" value="brown" />
      </InteractiveComponent>,
    );

    await user.type(screen.getByRole("combobox"), "b");

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        target: { value: "blue", name: "colour", id: "colour" },
        selectionConfirmed: false,
      }),
    );
  });
});

describe("dropdown list", () => {
  it("opens when input is clicked", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByRole("listbox")).toBeVisible();
  });

  it("opens when input's dropdown icon is clicked", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.click(screen.getByTestId("input-icon-toggle"));

    expect(await screen.findByRole("listbox")).toBeVisible();
  });

  it("closes another select when its dropdown icon opens", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SimpleSelect label="First" onChange={() => {}} value="">
          <Option text="Amber" value="amber" />
        </SimpleSelect>
        <SimpleSelect label="Second" onChange={() => {}} value="">
          <Option text="Blue" value="blue" />
        </SimpleSelect>
      </>,
    );

    const [firstCaret, secondCaret] =
      screen.getAllByTestId("input-icon-toggle");
    await user.click(firstCaret);
    expect(screen.getByRole("option", { name: "Amber" })).toBeVisible();

    await user.click(secondCaret);

    expect(screen.getAllByRole("listbox")).toHaveLength(1);
    expect(screen.getByRole("option", { name: "Blue" })).toBeVisible();
  });

  ["Space", "Enter", "ArrowUp", "ArrowDown", "Home", "End"].forEach((key) => {
    test(`opens when input is focused and ${key} key is pressed`, async () => {
      const user = userEvent.setup();
      render(
        <SimpleSelect label="Colour" onChange={() => {}} value={""}>
          <Option text="amber" value="amber" />
        </SimpleSelect>,
      );

      await user.tab();
      await user.keyboard(`[${key}]`);

      expect(await screen.findByRole("listbox")).toBeVisible();
    });
  });

  ["a"].forEach((key) =>
    test(`does not open when ${key} key is pressed`, async () => {
      const user = userEvent.setup();
      render(
        <SimpleSelect label="Colour" onChange={() => {}} value="">
          <Option text="amber" value="amber" />
        </SimpleSelect>,
      );

      await user.tab();
      await user.keyboard(`[${key}]`);

      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    }),
  );

  it("does not open, when input is disabled and is clicked", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} disabled value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("does not open, when input is disabled and is selected with the keyboard", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} disabled value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.tab();
    await user.keyboard("[Space]");

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("does not open, when input is read-only and is clicked", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} readOnly value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("does not open, when input is read-only and Space bar is pressed", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} readOnly value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.tab();
    await user.keyboard("[Space]");

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("opens when input is focused and openOnFocus prop is true", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} openOnFocus value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.tab();

    expect(await screen.findByRole("listbox")).toBeVisible();
  });

  it("closes the input when openOnFocus is true and the user clicks the caret_down icon", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} openOnFocus value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.tab();
    await user.click(screen.getByTestId("input-icon-toggle"));

    expect(screen.getByRole("combobox")).toHaveAttribute(
      "aria-expanded",
      "false",
    );

    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  it("does not open, when input is focused and openOnFocus prop is false", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect
        label="Colour"
        onChange={() => {}}
        openOnFocus={false}
        value=""
      >
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.tab();

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("closes when an option is clicked", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByRole("option", { name: "amber" }));

    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  it("remains open when a disabled option is clicked", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="">
        <Option text="amber" value="amber" disabled />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByRole("option", { name: "amber" }));

    expect(screen.getByRole("listbox")).toBeVisible();
  });

  it("remains open when the list padding is clicked", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByRole("listbox"));

    expect(screen.getByRole("listbox")).toBeVisible();
  });

  it("closes when an option is focused and Enter key is pressed", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");

    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  it("selects the focused option and closes the list when Space is pressed", async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={onChange} value="">
        <Option text="amber" value="amber" />
        <Option text="blue" value="blue" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");
    await user.keyboard(" ");

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        target: expect.objectContaining({ value: "blue" }),
        selectionConfirmed: true,
      }),
    );
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  it("selects the focused option and moves focus on when Tab is pressed", async () => {
    const onChange = jest.fn();
    const user = userEvent.setup();
    render(
      <>
        <SimpleSelect label="Colour" onChange={onChange} value="">
          <Option text="amber" value="amber" />
          <Option text="blue" value="blue" />
        </SimpleSelect>
        <button type="button">next</button>
      </>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{ArrowDown}");
    await user.tab();

    expect(onChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        target: expect.objectContaining({ value: "amber" }),
        selectionConfirmed: true,
      }),
    );
    expect(screen.getByRole("button", { name: "next" })).toHaveFocus();
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  it("closes when input is clicked twice", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("combobox"));

    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  it("closes when clicking outside the list", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SimpleSelect label="Colour" onChange={() => {}} value="">
          <Option text="amber" value="amber" />
        </SimpleSelect>
        <p>Outside content</p>
      </>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByText("Outside content"));

    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  it("closes when clicking outside input, stays open for menu clicks", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));
    fireEvent.click(screen.getByTestId("menu-wrapper"));
    expect(screen.getByRole("listbox")).toBeVisible();

    fireEvent.click(screen.getByTestId("select-textbox"));
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("closes when focus returns to the input after clicking outside", async () => {
    const user = userEvent.setup();
    render(
      <>
        <SimpleSelect label="Colour" onChange={() => {}} value="">
          <Option text="amber" value="amber" />
        </SimpleSelect>
        <button type="button">Outside content</button>
      </>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("button", { name: "Outside content" }));
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByRole("listbox")).toBeVisible();
  });

  it("closes the list with the Tab key", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    const input = screen.getByRole("combobox");
    await user.click(input);
    await screen.findByRole("listbox");

    expect(input).toHaveAttribute("aria-expanded", "true");
    await user.tab();
    expect(input).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  it("closes the list with the Escape key", async () => {
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    const input = screen.getByRole("combobox");
    await user.click(input);
    await screen.findByRole("listbox");

    expect(input).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(input).toHaveAttribute("aria-expanded", "false");
    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  it("closes the Select before its parent Dialog on Escape", async () => {
    const user = userEvent.setup();
    const DialogWithSelect = () => {
      const [open, setOpen] = useState(true);
      return (
        <Dialog open={open} onCancel={() => setOpen(false)}>
          <SimpleSelect label="Colour" onChange={() => {}} value="">
            <Option text="amber" value="amber" />
          </SimpleSelect>
        </Dialog>
      );
    };

    render(<DialogWithSelect />);
    await user.click(screen.getByRole("combobox"));
    expect(screen.getByRole("listbox")).toBeVisible();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByRole("dialog")).toBeVisible();

    await user.keyboard("{Escape}");
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });

  test("when a custom adaptive sidebar blur event is dispatched the list closes", async () => {
    const user = userEvent.setup();

    render(
      <SimpleSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="green" />
      </SimpleSelect>,
    );

    act(() => {
      screen.getByRole("combobox").focus();
    });
    await user.keyboard("{ArrowDown}");

    const listbox = screen.queryByRole("listbox");

    expect(listbox).toBeVisible();

    await act(async () => {
      document.dispatchEvent(
        new CustomEvent("adaptiveSidebarModalFocusIn", {
          bubbles: true,
          detail: { source: "adaptiveSidebarModal" },
        }),
      );
    });

    expect(listbox).not.toBeVisible();
  });
});

describe("when onClick prop is passed", () => {
  it("is called when input is clicked", async () => {
    const onClick = jest.fn();
    const user = userEvent.setup();
    render(
      <SimpleSelect
        label="Colour"
        onChange={() => {}}
        onClick={onClick}
        value=""
      >
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("is not called when disabled input is clicked", async () => {
    const onClick = jest.fn();
    const user = userEvent.setup();
    render(
      <SimpleSelect
        label="Colour"
        onChange={() => {}}
        onClick={onClick}
        disabled
        value=""
      >
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(onClick).not.toHaveBeenCalled();
  });

  it("is not called when read-only input is clicked", async () => {
    const onClick = jest.fn();
    const user = userEvent.setup();
    render(
      <SimpleSelect
        label="Colour"
        onChange={() => {}}
        onClick={onClick}
        readOnly
        value=""
      >
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(onClick).not.toHaveBeenCalled();
  });
});

test("calls onOpen when list is opened", async () => {
  const onOpen = jest.fn();
  const user = userEvent.setup();
  render(
    <SimpleSelect label="Colour" onChange={() => {}} onOpen={onOpen} value="">
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  await user.click(screen.getByRole("combobox"));

  expect(onOpen).toHaveBeenCalledTimes(1);
});

test("calls onKeyDown prop with details of the pressed key, when typing a character into the input", async () => {
  const user = userEvent.setup();
  const onKeyDown = jest.fn();
  render(
    <SimpleSelect
      label="Colour"
      onChange={() => {}}
      onKeyDown={onKeyDown}
      value=""
    >
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  await user.type(screen.getByRole("combobox"), "{c}");

  expect(onKeyDown).toHaveBeenCalledWith(expect.objectContaining({ key: "c" }));
});

test("calls onFocus prop when input is focused", async () => {
  const onFocus = jest.fn();
  const user = userEvent.setup();
  render(
    <SimpleSelect label="Colour" onChange={() => {}} onFocus={onFocus} value="">
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  await user.tab();

  expect(onFocus).toHaveBeenCalledTimes(1);
});

describe("when onBlur prop is passed", () => {
  it("is called when input loses focus", async () => {
    const onBlur = jest.fn();
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} onBlur={onBlur} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.tab();
    await user.tab({ shift: true });

    expect(onBlur).toHaveBeenCalledTimes(1);
  });

  it("is not called when input loses focus temporarily due to option selection", async () => {
    const onBlur = jest.fn();
    const user = userEvent.setup();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} onBlur={onBlur} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    await user.click(screen.getByRole("combobox"));

    await user.click(screen.getByRole("option", { name: "amber" }));

    expect(onBlur).not.toHaveBeenCalled();
  });

  it("does not call onBlur after the input mouse down event", () => {
    const onBlur = jest.fn();
    render(
      <SimpleSelect label="Colour" onChange={() => {}} onBlur={onBlur} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    const input = screen.getByRole("combobox");
    fireEvent.mouseDown(input);
    fireEvent.blur(input);

    expect(onBlur).not.toHaveBeenCalled();
  });
});

describe("forwarded ref", () => {
  it("allows access to the input element through a forwarded callback ref", () => {
    const mockRef = jest.fn((element) => element);
    render(
      <SimpleSelect label="Colour" onChange={() => {}} ref={mockRef} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    expect(mockRef).toHaveBeenNthCalledWith(1, screen.getByRole("combobox"));
  });

  it("allows access to the input element through a forwarded ref object", () => {
    const mockRef = { current: null };
    render(
      <SimpleSelect label="Colour" onChange={() => {}} ref={mockRef} value="">
        <Option text="amber" value="amber" />
      </SimpleSelect>,
    );

    expect(mockRef.current).toBe(screen.getByRole("combobox"));
  });
});

test("marks input as required when required prop is true", () => {
  render(
    <SimpleSelect label="Colour" onChange={() => {}} required value="">
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  expect(screen.getByRole("combobox")).toBeRequired();
});

test("does not call onOpen, when openOnFocus is true and the input is refocused while the dropdown list is already open", () => {
  jest.useFakeTimers();

  const onOpen = jest.fn();
  render(
    <SimpleSelect
      label="Colour"
      onChange={() => {}}
      onOpen={onOpen}
      openOnFocus
      value=""
    >
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  const input = screen.getByRole("combobox");

  // open dropdown list
  fireEvent.focus(input);
  act(() => jest.runOnlyPendingTimers());

  onOpen.mockClear();

  // refocus input
  fireEvent.focus(input);
  act(() => jest.runOnlyPendingTimers());

  expect(onOpen).not.toHaveBeenCalled();

  jest.runOnlyPendingTimers();
  jest.useRealTimers();
});

test("does not reopen after its input is clicked while openOnFocus is enabled", () => {
  jest.useFakeTimers();
  const onOpen = jest.fn();
  render(
    <SimpleSelect
      label="Colour"
      onChange={() => {}}
      onOpen={onOpen}
      openOnFocus
      value=""
    >
      <Option text="amber" value="amber" />
    </SimpleSelect>,
  );

  const input = screen.getByRole("combobox");
  fireEvent.focus(input);
  act(() => jest.runOnlyPendingTimers());
  fireEvent.click(input);
  fireEvent.focus(input);
  act(() => jest.runOnlyPendingTimers());

  expect(onOpen).toHaveBeenCalledTimes(1);

  jest.runOnlyPendingTimers();
  jest.useRealTimers();
});

test("the options are cleared when the reset button is pressed", async () => {
  const user = userEvent.setup();
  const SimpleSelectComponent = () => {
    const [value, setValue] = useState("");
    const [optionList, setOptionList] = useState([
      <Option text="amber" value="amber" key="amber" />,
    ]);

    const clearData = () => {
      setOptionList([]);
      setValue("");
    };

    return (
      <Box height={300}>
        <Button onClick={clearData} mb={2}>
          reset button
        </Button>
        <SimpleSelect
          name="select"
          id="select"
          label="color"
          value={value}
          onChange={(event) => setValue(event.target.value)}
        >
          {optionList}
        </SimpleSelect>
      </Box>
    );
  };

  render(<SimpleSelectComponent />);

  await user.click(screen.getByRole("combobox"));

  await user.click(await screen.findByRole("option", { name: "amber" }));

  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();

  await user.click(screen.getByText("reset button"));

  await user.click(screen.getByRole("combobox"));

  expect(screen.queryByRole("option")).not.toBeInTheDocument();
});

test("should render option with data-element and data-role attributes", async () => {
  const user = userEvent.setup();
  render(
    <SimpleSelect label="Colour" onChange={() => {}} value="">
      <Option
        id="option1"
        data-element="option1"
        data-role="option1"
        text="amber"
        value="amber"
      />
    </SimpleSelect>,
  );

  await user.click(screen.getByRole("combobox"));

  const option = await screen.findByRole("option", { name: "amber" });
  expect(option).toHaveAttribute("data-element", "option1");
  expect(option).toHaveAttribute("data-role", "option1");
});

describe("special character rendering", () => {
  [CHARACTERS.DIACRITICS, CHARACTERS.SPECIALCHARACTERS].forEach(
    (labelValue) => {
      test(`renders label with special characters: ${labelValue}`, () => {
        render(
          <SimpleSelect label={labelValue} onChange={() => {}} value="">
            <Option text="Amber" value="amber" />
          </SimpleSelect>,
        );

        expect(screen.getByText(labelValue)).toBeVisible();
      });
    },
  );
});

testStyledSystemMargin(
  (props) => (
    <SimpleSelect
      {...props}
      data-role="my-select"
      label="Colour"
      onChange={() => {}}
      value=""
    >
      <Option text="amber" value="amber" />
    </SimpleSelect>
  ),
  () => screen.getByTestId("my-select"),
);
