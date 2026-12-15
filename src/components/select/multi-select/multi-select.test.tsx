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
import { testStyledSystemMargin } from "../../../__spec_helper__/__internal__/test-utils";

import MultiSelect, { MultiSelectProps } from ".";
import {
  ActionOption,
  CustomSelectChangeEvent,
  Option,
  setupSelectMocks,
} from "..";
import { CHARACTERS } from "../../../../playwright/support/constants";

import Modal from "../../../__internal__/modal";
import { StyledDeleteButton } from "../../pill/pill.style";

beforeEach(() => {
  setupSelectMocks();
});

afterEach(() => {
  jest.restoreAllMocks();
});

type InteractiveComponentProps = Omit<
  MultiSelectProps,
  "onChange" | "value"
> & {
  children: React.ReactNode;
  onChange: (
    ev: CustomSelectChangeEvent | React.ChangeEvent<HTMLInputElement>,
  ) => void;
  value?: string[] | Record<string, unknown>[];
};

const InteractiveComponent = ({
  children,
  onChange,
  value = [""],
  ...props
}: InteractiveComponentProps) => {
  const [internalValue, setValue] = useState(value);
  function onChangeHandler(event: React.ChangeEvent<HTMLInputElement>) {
    setValue(event.target.value as unknown as string[]);
  }

  return (
    <MultiSelect
      onChange={(event) => {
        onChangeHandler(event);
        onChange(event);
      }}
      value={internalValue}
      {...props}
    >
      {children}
    </MultiSelect>
  );
};

test("does not display placeholder text when no value is selected", () => {
  render(
    <InteractiveComponent label="Colour" onChange={() => {}} value={[]}>
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  expect(screen.getByRole("combobox")).not.toHaveAttribute("placeholder");
});

test.each([
  ["small", "var(--global-space-comp-l)"],
  ["large", "var(--global-space-comp-xl)"],
] as const)("uses the inline label gap for %s MultiSelect", (size, gap) => {
  render(
    <MultiSelect
      label="Colour"
      labelInline
      size={size}
      data-role="inline-multiselect"
      value={[]}
      onChange={() => {}}
    >
      <Option text="amber" value="amber" />
    </MultiSelect>,
  );

  expect(screen.getByTestId("inline-multiselect")).toHaveStyleRule("gap", gap, {
    modifier: '& [data-role="select-textbox"]',
  });
});

test("applies listMaxHeight to the open list", async () => {
  const user = userEvent.setup();
  render(
    <InteractiveComponent
      label="Colour"
      onChange={() => {}}
      listMaxHeight={240}
    >
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  await user.click(screen.getByRole("combobox"));

  expect(await screen.findByRole("listbox")).toHaveStyle("max-height: 240px");
});

test("ignores the deprecated placeholder prop", () => {
  render(
    <InteractiveComponent
      label="Colour"
      onChange={() => {}}
      value={[]}
      placeholder="Select a colour"
    >
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  expect(screen.getByRole("combobox")).not.toHaveAttribute("placeholder");
});

test("accepts deprecated textbox props without applying or forwarding them", async () => {
  const user = userEvent.setup();
  const deprecatedCallback = jest.fn();

  render(
    <InteractiveComponent
      align="right"
      deferTimeout={1}
      fieldHelp="Deprecated field help"
      iconOnClick={deprecatedCallback}
      iconOnMouseDown={deprecatedCallback}
      iconTabIndex={0}
      inert=""
      info="Deprecated info"
      inputIcon="home"
      isRequired
      label="Colour"
      labelHelp="Deprecated label help"
      labelWidth={50}
      leftChildren={<span>Deprecated leading content</span>}
      onChange={() => {}}
      onChangeDeferred={deprecatedCallback}
      tooltipPosition="left"
      transparent
      value={[]}
    >
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");
  expect(input).not.toHaveAttribute("align");
  expect(input).not.toHaveAttribute("inert");
  expect(input).not.toBeRequired();
  expect(screen.queryByText("Deprecated field help")).not.toBeInTheDocument();
  expect(screen.queryByText("Deprecated label help")).not.toBeInTheDocument();
  expect(
    screen.queryByText("Deprecated leading content"),
  ).not.toBeInTheDocument();

  await user.click(screen.getByTestId("input-icon-toggle"));
  expect(deprecatedCallback).not.toHaveBeenCalled();
});

describe("when value prop is provided", () => {
  it("displays selected pills from nested fragments in value order", () => {
    render(
      <MultiSelect label="Colour" onChange={() => {}} value={["blue", "amber"]}>
        {null}
        <React.Fragment>
          <Option text="amber" value="amber" />
          <React.Fragment>
            <Option text="blue" value="blue" />
          </React.Fragment>
        </React.Fragment>
      </MultiSelect>,
    );

    expect(
      screen
        .getAllByRole("button", { name: /Remove .* pill/ })
        .map((button) => button.getAttribute("aria-label")),
    ).toEqual(["Remove blue pill", "Remove amber pill"]);
  });

  it("displays a pill for a matching option", () => {
    render(
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        value={["amber"]}
        placeholder="Select a colour"
      >
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    const amberPill = screen.getByTitle("amber");
    expect(amberPill).toBeVisible();
  });

  it("displays pill with correct text, when value is an object which matches an option", () => {
    const selectedOptions = [{ id: "0", value: "amber" }];
    render(
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        value={selectedOptions}
        placeholder="Select a colour"
      >
        <Option text="amber" value={selectedOptions[0]} />
      </InteractiveComponent>,
    );

    const amberPill = screen.getByTitle("amber");
    expect(amberPill).toBeVisible();
  });

  it("displays a styled pill for an option that has custom style props", () => {
    render(
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        value={["amber"]}
        placeholder="Select a colour"
      >
        <Option text="amber" value="amber" variant="red" fill />
      </InteractiveComponent>,
    );

    const amberPill = screen.getByTitle("amber");
    expect(amberPill).toHaveStyle(`
      background-color: var(--pill-red-bg-default);
    `);

    expect(amberPill).toHaveStyleRule(
      "border",
      "var(--global-borderwidth-s) solid var(--pill-red-border-default)",
    );
  });

  it.each([
    {
      name: "outlined",
      optionProps: {},
      hoverColor: "var(--pill-generic-label-alt-hover)",
    },
    {
      name: "filled",
      optionProps: { fill: true },
      hoverColor: "var(--pill-generic-label-hover)",
    },
  ])(
    "uses the correct close hover color for a $name pill",
    ({ optionProps, hoverColor }) => {
      render(
        <MultiSelect label="Colour" onChange={() => {}} value={["amber"]}>
          <Option text="amber" value="amber" {...optionProps} />
        </MultiSelect>,
      );

      expect(screen.getByTitle("amber")).toHaveStyleRule("color", hoverColor, {
        modifier: `&& ${StyledDeleteButton}:hover`,
      });
    },
  );

  it("preserves the close hover color for a custom border pill", () => {
    render(
      <MultiSelect label="Colour" onChange={() => {}} value={["amber"]}>
        <Option text="amber" value="amber" borderColor="red" />
      </MultiSelect>,
    );

    expect(screen.getByTitle("amber")).toHaveStyleRule(
      "color",
      "var(--colorsUtilityYin090)",
      { modifier: `${StyledDeleteButton}:hover` },
    );
  });

  it("does not display a pill, when value array contains an unmatched option", () => {
    render(
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        value={["green"]}
        placeholder="Select a colour"
      >
        <Option text="amber" value="amber" />
        <Option text="blue" value="blue" />
      </InteractiveComponent>,
    );

    expect(screen.queryByTitle("green")).not.toBeInTheDocument();
  });

  it("removes all rendered pills when the value array is set to empty", async () => {
    const { rerender } = render(
      <MultiSelect
        label="Colour"
        onChange={() => {}}
        value={["amber"]}
        placeholder="Select a colour"
      >
        <Option text="amber" value="amber" />
      </MultiSelect>,
    );

    expect(screen.getByTitle("amber")).toBeInTheDocument();

    rerender(
      <MultiSelect
        label="Colour"
        onChange={() => {}}
        value={[]}
        placeholder="Select a colour"
      >
        <Option text="amber" value="amber" />
      </MultiSelect>,
    );

    await waitFor(() => {
      expect(screen.queryByTitle("amber")).not.toBeInTheDocument();
    });
  });

  test("displays a pill with a dismiss button for a selected option", async () => {
    render(
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        value={["amber"]}
      >
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    const amberPill = screen.getByTitle("amber");
    expect(
      within(amberPill).getByRole("button", { name: "Remove amber pill" }),
    ).toBeVisible();
  });

  test("displays a pill without a dismiss button for a selected option when the component is disabled", () => {
    render(
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        value={["amber"]}
        disabled
      >
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    const amberPill = screen.getByTitle("amber");
    expect(
      within(amberPill).queryByRole("button", { name: "remove pill" }),
    ).not.toBeInTheDocument();
  });

  test("displays a pill without a dismiss button for a selected option when the component is read-only", () => {
    render(
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        value={["amber"]}
        readOnly
      >
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    const amberPill = screen.getByTitle("amber");
    expect(
      within(amberPill).queryByRole("button", { name: "remove pill" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("textbox")).not.toHaveAttribute("aria-expanded");
  });
});

describe("accessible name of the input", () => {
  it("handles a missing value from an untyped consumer as an empty selection", () => {
    render(
      <MultiSelect
        label="Colour"
        inputHint="Select an option"
        value={undefined as unknown as string[]}
        onChange={() => {}}
      >
        <Option text="Black" value="black" />
      </MultiSelect>,
    );

    const input = screen.getByRole("combobox", { name: "Colour" });
    expect(input).toHaveAccessibleDescription("Select an option");
    expect(screen.queryByTitle("Black")).not.toBeInTheDocument();
  });

  it("announces the label, hint, and selected values once in selection order", () => {
    render(
      <InteractiveComponent
        label="Colour"
        inputHint="Select an option"
        value={["orange", "black"]}
        onChange={() => {}}
      >
        <Option text="Black" value="black" />
        <Option text="Orange" value="orange" />
      </InteractiveComponent>,
    );

    const input = screen.getByRole("combobox");
    expect(input).toHaveAccessibleName("Colour");
    expect(input).toHaveAccessibleDescription("Select an option Orange, Black");
  });

  it("updates the selected values description in the order options are chosen", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent
        label="Colour"
        inputHint="Select an option"
        value={[]}
        onChange={() => {}}
      >
        <Option text="Black" value="black" />
        <Option text="Orange" value="orange" />
      </InteractiveComponent>,
    );

    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.click(screen.getByRole("option", { name: "Orange" }));
    await user.click(screen.getByRole("option", { name: "Black" }));

    expect(input).toHaveAccessibleName("Colour");
    expect(input).toHaveAccessibleDescription("Select an option Orange, Black");
  });

  it("announces object-valued selections after the hint and before an external description", () => {
    const black = { id: "black", value: "Black" };
    const orange = { id: "orange", value: "Orange" };
    render(
      <>
        <span id="extra-description">Choose more colours</span>
        <InteractiveComponent
          label="Colour"
          inputHint="Select an option"
          aria-describedby="extra-description"
          value={[orange, black]}
          onChange={() => {}}
        >
          <Option text="Black" value={black} />
          <Option text="Orange" value={orange} />
        </InteractiveComponent>
      </>,
    );

    const input = screen.getByRole("combobox");
    expect(input).toHaveAccessibleName("Colour");
    expect(input).toHaveAccessibleDescription(
      "Select an option Orange, Black Choose more colours",
    );
  });

  it("is set to the label prop when provided", () => {
    render(
      <InteractiveComponent label="Colour" onChange={() => {}} value={[]}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    expect(screen.getByRole("combobox")).toHaveAccessibleName("Colour");
  });

  it("is set to the text referenced by the aria-labelledby prop when provided", () => {
    render(
      <>
        <h2 id="my-select-heading">My Select</h2>
        <InteractiveComponent
          aria-labelledby="my-select-heading"
          onChange={() => {}}
          value={[]}
        >
          <Option text="amber" value="amber" />
        </InteractiveComponent>
      </>,
    );

    expect(screen.getByRole("combobox")).toHaveAccessibleName("My Select");
  });

  it("is set to the text referenced by aria-labelledby when aria-labelledby and label props are passed", () => {
    render(
      <>
        <h2 id="my-select-heading">My Select</h2>
        <InteractiveComponent
          label="Colour"
          aria-labelledby="my-select-heading"
          onChange={() => {}}
          value={[]}
        >
          <Option text="amber" value="amber" />
        </InteractiveComponent>
      </>,
    );

    expect(screen.getByRole("combobox")).toHaveAccessibleName("My Select");
  });
});

test("associates the dropdown list with the correct accessible name from the label prop", async () => {
  const user = userEvent.setup();
  render(
    <InteractiveComponent label="Colour" onChange={() => {}} value={[]}>
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  await user.click(screen.getByRole("combobox"));

  expect(await screen.findByRole("listbox")).toHaveAccessibleName("Colour");
});

test("ignores deprecated list placement, width, and table header props", async () => {
  const user = userEvent.setup();
  render(
    <InteractiveComponent
      listPlacement="top-end"
      listWidth={100}
      multiColumn
      tableHeader={<span>Deprecated heading</span>}
      label="Colour"
      onChange={() => {}}
    >
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  await user.click(screen.getByRole("combobox"));

  expect(await screen.findByTestId("menu-wrapper")).toHaveAttribute(
    "data-floating-placement",
    "bottom",
  );
  expect(screen.getByRole("option", { name: "amber" })).toBeVisible();
  expect(screen.queryByText("Deprecated heading")).not.toBeInTheDocument();
});

describe("dropdown list", () => {
  it("opens when input is clicked", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByRole("listbox")).toBeVisible();
  });

  it("opens when the field is clicked outside the narrow typing input", async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    const onAncestorClick = jest.fn();
    render(
      <InteractiveComponent
        label="Colour"
        value={["amber"]}
        onChange={() => {}}
        onClick={onClick}
      >
        <Option text="amber" value="amber" />
        <Option text="black" value="black" />
      </InteractiveComponent>,
    );

    document.addEventListener("click", onAncestorClick);
    try {
      await user.click(screen.getByTestId("input-text-container"));
    } finally {
      document.removeEventListener("click", onAncestorClick);
    }

    expect(await screen.findByRole("listbox")).toBeVisible();
    expect(onClick).toHaveBeenCalledTimes(1);
    expect(onAncestorClick).toHaveBeenCalledTimes(1);
  });

  it("does not open when a pill is removed", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent
        label="Colour"
        value={["amber"]}
        onChange={() => {}}
      >
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("button", { name: "Remove amber pill" }));

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("opens when input's dropdown icon is clicked", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByTestId("input-icon-toggle"));

    expect(await screen.findByRole("listbox")).toBeVisible();
  });

  ["Space", "ArrowUp", "ArrowDown", "Home", "End"].forEach((key) => {
    test(`opens when input is focused and ${key} key is pressed`, async () => {
      const user = userEvent.setup();
      render(
        <InteractiveComponent label="Colour" onChange={() => {}}>
          <Option text="amber" value="amber" />
        </InteractiveComponent>,
      );

      await user.tab();
      await user.keyboard(key);

      expect(await screen.findByRole("listbox")).toBeVisible();
    });
  });

  test("opens when the focused input receives Enter", async () => {
    const user = userEvent.setup();
    const onOpen = jest.fn();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}} onOpen={onOpen}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.tab();
    await user.keyboard("{Enter}");

    expect(await screen.findByRole("listbox")).toBeVisible();
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  test("does not open when a key is pressed", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.tab();
    await user.keyboard("[a]");

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("does not open, when input is disabled and is clicked", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}} disabled>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("does not open, when input is disabled and is selected with the keyboard", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}} disabled>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.tab();
    await user.keyboard("[Space]");

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("does not open, when input is read-only and is clicked", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}} readOnly>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("textbox"));

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("does not open, when input is read-only and Space bar is pressed", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}} readOnly>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.tab();
    await user.keyboard("[Space]");

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("opens when input is focused and openOnFocus prop is true", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}} openOnFocus>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.tab();

    expect(await screen.findByRole("listbox")).toBeVisible();
  });

  it("does not open, when input is focused and openOnFocus prop is false", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        openOnFocus={false}
      >
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.tab();

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("stays open after an option is clicked", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByRole("option", { name: "amber" }));

    expect(screen.getByRole("listbox")).toBeVisible();
  });

  it("deselects only the clicked selected option", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(
      <InteractiveComponent
        label="Colour"
        value={["amber", "black"]}
        onChange={onChange}
      >
        <Option text="amber" value="amber" />
        <Option text="black" value="black" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "amber" }));

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        target: expect.objectContaining({ value: ["black"] }),
        selectionConfirmed: true,
      }),
    );
    expect(screen.getByRole("option", { name: "amber" })).toHaveAttribute(
      "aria-selected",
      "false",
    );
    expect(screen.getByRole("option", { name: "black" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    expect(screen.getByRole("listbox")).toBeVisible();
  });

  it("deselects the highlighted selected option with Enter", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(
      <InteractiveComponent
        label="Colour"
        value={["amber"]}
        onChange={onChange}
      >
        <Option text="amber" value="amber" />
        <Option text="black" value="black" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{Enter}");

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        target: expect.objectContaining({ value: [] }),
        selectionConfirmed: true,
      }),
    );
    expect(screen.getByRole("option", { name: "amber" })).toHaveAttribute(
      "aria-selected",
      "false",
    );
    expect(screen.getByRole("listbox")).toBeVisible();
  });

  it("deselects an object-valued option by its id", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    const black = { id: "black", value: "Black" };
    render(
      <InteractiveComponent
        label="Colour"
        value={[{ id: "amber", value: "Amber" }, black]}
        onChange={onChange}
      >
        <Option text="amber" value={{ id: "amber", value: "Amber" }} />
        <Option text="black" value={black} />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("option", { name: "amber" }));

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        target: expect.objectContaining({ value: [black] }),
        selectionConfirmed: true,
      }),
    );
  });

  it("stays open after an option is focused and Enter key is pressed", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.keyboard("ArrowDown");
    await user.keyboard("Enter");

    expect(screen.getByRole("listbox")).toBeVisible();
  });

  it("closes when clicking outside the list", async () => {
    const user = userEvent.setup();
    render(
      <>
        <InteractiveComponent label="Colour" onChange={() => {}}>
          <Option text="amber" value="amber" />
        </InteractiveComponent>
        <p>Outside content</p>
      </>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByText("Outside content"));

    await waitFor(() =>
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument(),
    );
  });

  it("closes the list with the Tab key", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    const input = screen.getByRole("combobox");
    await user.click(input);
    await screen.findByRole("listbox");

    expect(input).toHaveAttribute("aria-expanded", "true");
    await user.tab();
    expect(input).toHaveAttribute("aria-expanded", "false");
    await waitFor(() =>
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument(),
    );
  });

  it("closes the list with the Escape key", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    const input = screen.getByRole("combobox");
    await user.click(input);
    await screen.findByRole("listbox");

    expect(input).toHaveAttribute("aria-expanded", "true");
    await user.keyboard("{Escape}");
    expect(input).toHaveAttribute("aria-expanded", "false");
    await waitFor(() =>
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument(),
    );
  });

  it("closes when input is clicked twice", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("combobox"));

    await waitFor(() =>
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument(),
    );
  });

  it("closes when input's dropdown icon is clicked twice", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByTestId("input-icon-toggle"));
    await user.click(screen.getByTestId("input-icon-toggle"));

    await waitFor(() => {
      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    });
  });

  it("opens when input is clicked and openOnFocus prop is true", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}} openOnFocus>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByRole("listbox")).toBeVisible();
  });
});

describe("when dropdown list is opened", () => {
  it("highlights the first option in list when ArrowDown key is pressed", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}} openOnFocus>
        <Option text="amber" value="amber" />
        <Option text="blue" value="blue" />
      </InteractiveComponent>,
    );

    await user.tab();
    await user.keyboard("{ArrowDown}");

    expect(
      await screen.findByRole("option", { name: "amber" }),
    ).toHaveAttribute("data-has-focus", "true");
  });

  it("highlights the last option in list when ArrowUp key is pressed", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}} openOnFocus>
        <Option text="amber" value="amber" />
        <Option text="blue" value="blue" />
      </InteractiveComponent>,
    );

    await user.tab();
    await user.keyboard("{ArrowUp}");

    expect(await screen.findByRole("option", { name: "blue" })).toHaveAttribute(
      "data-has-focus",
      "true",
    );
  });

  it("calls onChange when an option is selected", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    const ControlledMultiSelect = () => {
      const [value, setValue] = React.useState<string[]>([]);

      return (
        <InteractiveComponent
          label="Colour"
          name="colour"
          id="colour"
          value={value}
          onChange={(event) => {
            setValue(event.target.value as unknown as string[]);
            onChange(event);
          }}
        >
          <Option text="amber" value="amber" />
          <Option text="blue" value="blue" />
        </InteractiveComponent>
      );
    };
    render(<ControlledMultiSelect />);

    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByRole("option", { name: "amber" }));

    expect(onChange).toHaveBeenCalledWith(
      expect.objectContaining({
        target: expect.objectContaining({
          name: "colour",
          id: "colour",
          value: ["amber"],
        }),
      }),
    );
  });

  it("does not call onChange when navigating to an option in the list via the keyboard", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(
      <InteractiveComponent label="Colour" onChange={onChange} openOnFocus>
        <Option text="amber" value="amber" />
        <Option text="blue" value="blue" />
      </InteractiveComponent>,
    );

    await user.tab();
    await user.keyboard("{ArrowDown}");

    expect(onChange).not.toHaveBeenCalled();

    await user.keyboard("{ArrowUp}");

    expect(onChange).not.toHaveBeenCalled();
  });

  test.each([false, true])(
    "selects a filtered option with Enter when virtual scrolling is %s",
    async (enableVirtualScroll) => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(
        <InteractiveComponent
          label="Colour"
          value={[]}
          onChange={onChange}
          enableVirtualScroll={enableVirtualScroll}
        >
          <Option text="Amber" value="amber" />
          <Option text="Blue" value="blue" />
        </InteractiveComponent>,
      );

      const input = screen.getByRole("combobox");
      await user.type(input, "amb");
      await user.keyboard("{Enter}");

      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          target: expect.objectContaining({ value: ["amber"] }),
        }),
      );
      expect(screen.getByTitle("Amber")).toBeVisible();
    },
  );

  test.each([false, true])(
    "filters loaded options and selects a match while loading with virtual scrolling %s",
    async (enableVirtualScroll) => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      render(
        <InteractiveComponent
          label="Colour"
          value={[]}
          onChange={onChange}
          isLoading
          enableVirtualScroll={enableVirtualScroll}
        >
          <Option text="Amber" value="amber" />
          <Option text="Blue" value="blue" />
        </InteractiveComponent>,
      );

      const input = screen.getByRole("combobox");
      await user.type(input, "blu");

      expect(screen.getByRole("option", { name: "Blue" })).toBeVisible();
      expect(
        screen.queryByRole("option", { name: "Amber" }),
      ).not.toBeInTheDocument();
      await user.keyboard("{Enter}");
      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          target: expect.objectContaining({ value: ["blue"] }),
        }),
      );
    },
  );

  test("keeps the filter text and does not select an option when Enter is pressed with no results", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();
    render(
      <InteractiveComponent label="Colour" onChange={onChange}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );
    await user.type(screen.getByRole("combobox"), "xy");
    await screen.findByRole("option", { name: 'No results for "xy"' });
    await waitFor(() =>
      expect(
        screen
          .getAllByRole("status")
          .some((status) =>
            status.textContent?.includes('No results for "xy"'),
          ),
      ).toBe(true),
    );

    await user.keyboard("{Enter}");

    expect(screen.getByRole("combobox")).toHaveValue("xy");
    expect(
      within(screen.getByRole("listbox")).getByText('No results for "xy"'),
    ).toBeVisible();
    expect(onChange).not.toHaveBeenCalled();
  });

  test("does not call onChange when Enter key is pressed with no highlighted option after opening list by click", async () => {
    const user = userEvent.setup();
    const onChange = jest.fn();

    render(
      <InteractiveComponent label="Colour" onChange={onChange} value={[]}>
        <Option text="amber" value="amber" />
        <Option text="blue" value="blue" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.keyboard("{Enter}");

    expect(onChange).not.toHaveBeenCalled();
  });
});

test.each(["Backspace", "Delete"])(
  "calls onChange with the last selected value removed, when %s key is pressed in a populated combobox",
  async (key) => {
    const user = userEvent.setup();
    const handleChange = jest.fn();

    render(
      <MultiSelect
        label="Color"
        value={["red", "orange"]}
        onChange={handleChange}
      >
        <Option text="red" value="red" />
        <Option text="orange" value="orange" />
        <Option text="yellow" value="yellow" />
      </MultiSelect>,
    );

    await user.click(screen.getByRole("combobox"));
    await user.keyboard(`{${key}}`);

    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({
        target: {
          value: ["red"],
        },
        selectionConfirmed: true,
      }),
    );
  },
);

test("a selected option, that renders dismissible pill, can be removed by clicking the dismiss button", async () => {
  const user = userEvent.setup();
  const ControlledMultiSelect = () => {
    const [value, setValue] = React.useState(["amber"]);

    return (
      <InteractiveComponent
        label="Colour"
        value={value}
        onChange={(event) => {
          setValue(event.target.value as unknown as string[]);
        }}
      >
        <Option text="amber" value="amber" />
      </InteractiveComponent>
    );
  };
  render(<ControlledMultiSelect />);

  await user.click(screen.getByRole("combobox"));

  const amberPill = await screen.findByTitle("amber");
  const dismissButton = within(amberPill).getByRole("button");
  await user.click(dismissButton);

  expect(amberPill).not.toBeInTheDocument();
});

test("tabs to the input before the selected pill remove buttons", async () => {
  const user = userEvent.setup();
  render(
    <>
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        value={["amber", "black"]}
      >
        <Option text="amber" value="amber" />
        <Option text="black" value="black" />
      </InteractiveComponent>
      <button type="button">Next control</button>
    </>,
  );

  await user.tab();
  expect(screen.getByRole("combobox")).toHaveFocus();

  await user.tab();
  expect(
    screen.getByRole("button", { name: "Remove amber pill" }),
  ).toHaveFocus();

  await user.tab({ shift: true });
  expect(screen.getByRole("combobox")).toHaveFocus();

  await user.tab();
  expect(
    screen.getByRole("button", { name: "Remove amber pill" }),
  ).toHaveFocus();

  await user.tab();
  expect(
    screen.getByRole("button", { name: "Remove black pill" }),
  ).toHaveFocus();

  await user.tab();
  expect(screen.getByRole("button", { name: "Next control" })).toHaveFocus();
});

test("tabs to the first selected pill when openOnFocus has opened the list", async () => {
  const user = userEvent.setup();
  render(
    <InteractiveComponent
      label="Colour"
      onChange={() => {}}
      value={["amber", "black"]}
      openOnFocus
    >
      <Option text="amber" value="amber" />
      <Option text="black" value="black" />
    </InteractiveComponent>,
  );

  await user.tab();
  expect(screen.getByRole("combobox")).toHaveFocus();
  await screen.findByRole("listbox");

  await user.tab();
  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: "Remove amber pill" }),
  ).toHaveFocus();
});

test("tabs from an empty MultiSelect to the next control", async () => {
  const user = userEvent.setup();
  render(
    <>
      <InteractiveComponent label="Colour" onChange={() => {}} value={[]}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>
      <button type="button">Next control</button>
    </>,
  );

  await user.tab();
  expect(screen.getByRole("combobox")).toHaveFocus();
  await user.tab();
  expect(screen.getByRole("button", { name: "Next control" })).toHaveFocus();
});

test("calls onChange prop when a previously selected option is removed", async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  const ControlledMultiSelect = () => {
    const [value, setValue] = React.useState(["amber", "black"]);

    return (
      <InteractiveComponent
        label="Colour"
        value={value}
        onChange={(ev) => {
          setValue(ev.target.value as unknown as string[]);
          onChange(ev);
        }}
      >
        <Option text="amber" value="amber" />
        <Option text="black" value="black" />
      </InteractiveComponent>
    );
  };
  render(<ControlledMultiSelect />);

  await user.click(screen.getByRole("combobox"));
  await user.keyboard("{Backspace}");

  expect(onChange).toHaveBeenCalledWith(
    expect.objectContaining({
      target: expect.objectContaining({
        value: ["amber"],
      }),
    }),
  );
});

test("does not call onChange prop, when Backspace key is pressed but nothing has been selected", async () => {
  const user = userEvent.setup();
  const onChange = jest.fn();
  const ControlledMultiSelect = () => {
    const [value, setValue] = React.useState<string[]>([]);

    return (
      <InteractiveComponent
        label="Colour"
        value={value}
        onChange={(ev) => {
          setValue(ev.target.value as unknown as string[]);
          onChange(ev);
        }}
      >
        <Option text="amber" value="amber" />
        <Option text="black" value="black" />
      </InteractiveComponent>
    );
  };
  render(<ControlledMultiSelect />);

  await user.click(screen.getByRole("combobox"));
  await user.keyboard("{Backspace}");

  expect(onChange).not.toHaveBeenCalled();
});

test("clears the input after clicking away from it", async () => {
  const user = userEvent.setup();
  render(
    <>
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>
      <p>Outside content</p>
    </>,
  );

  await user.type(screen.getByRole("combobox"), "a");
  await user.click(screen.getByText("Outside content"));

  expect(screen.getByRole("combobox")).toHaveValue("");
});

test("clears the input after an option is selected", async () => {
  const user = userEvent.setup();
  render(
    <InteractiveComponent label="Colour" onChange={() => {}}>
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  await user.type(screen.getByRole("combobox"), "amber");
  await user.click(await screen.findByRole("option", { name: "amber" }));

  expect(screen.getByRole("combobox")).toHaveValue("");
});

test("does not change its values when a callback-backed ActionOption is clicked", async () => {
  const user = userEvent.setup();
  const onActionClick = jest.fn();
  const onChange = jest.fn();

  render(
    <MultiSelect label="Colour" value={["amber"]} onChange={onChange}>
      <Option text="amber" value="amber" />
      <ActionOption text="Add a colour" value="add" onClick={onActionClick} />
    </MultiSelect>,
  );

  await user.click(screen.getByRole("combobox"));
  await user.click(await screen.findByRole("option", { name: "Add a colour" }));

  expect(onActionClick).toHaveBeenCalledWith("add");
  expect(onChange).not.toHaveBeenCalled();
  expect(screen.getByTitle("amber")).toBeVisible();
});

describe("when onClick prop is passed", () => {
  it("is called when input is clicked", async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        onClick={onClick}
      >
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("is not called when disabled input is clicked", async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        disabled
        onClick={onClick}
      >
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(onClick).not.toHaveBeenCalled();
  });

  it("is not called when read-only input is clicked", async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        readOnly
        onClick={onClick}
      >
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("textbox"));

    expect(onClick).not.toHaveBeenCalled();
  });
});

describe("when onOpen prop is passed", () => {
  it("is called when list is opened by clicking the input", async () => {
    const user = userEvent.setup();
    const onOpen = jest.fn();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}} onOpen={onOpen}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByRole("combobox"));

    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("is called when list is opened as the user begins typing in the input", async () => {
    const user = userEvent.setup();
    const onOpen = jest.fn();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}} onOpen={onOpen}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.type(screen.getByRole("combobox"), "a");

    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("is called when openOnFocus prop is true and the input is focused", async () => {
    const user = userEvent.setup();
    const onOpen = jest.fn();
    render(
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        onOpen={onOpen}
        openOnFocus
      >
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.tab();

    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it("is called when list is opened by clicking the dropdown icon", async () => {
    const user = userEvent.setup();
    const onOpen = jest.fn();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}} onOpen={onOpen}>
        <Option text="amber" value="amber" />
      </InteractiveComponent>,
    );

    await user.click(screen.getByTestId("input-icon-toggle"));

    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});

test("calls onFocus prop when input is focused", async () => {
  const user = userEvent.setup();
  const onFocus = jest.fn();
  render(
    <InteractiveComponent label="Colour" onChange={() => {}} onFocus={onFocus}>
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  await user.tab();

  expect(onFocus).toHaveBeenCalledTimes(1);
});

test.each([false, true])(
  "calls onFocus before onBlur when the icon focuses the input with openOnFocus=%s",
  async (openOnFocus) => {
    const user = userEvent.setup();
    const callbacks: string[] = [];
    const onFocus = jest.fn(() => callbacks.push("focus"));
    const onBlur = jest.fn(() => callbacks.push("blur"));
    render(
      <>
        <InteractiveComponent
          label="Colour"
          onChange={() => {}}
          onFocus={onFocus}
          onBlur={onBlur}
          openOnFocus={openOnFocus}
        >
          <Option text="amber" value="amber" />
        </InteractiveComponent>
        <button type="button">Outside</button>
      </>,
    );

    await user.click(screen.getByTestId("input-icon-toggle"));
    expect(screen.getByRole("combobox")).toHaveFocus();
    expect(onFocus).toHaveBeenCalledTimes(1);

    await user.click(screen.getByTestId("input-icon-toggle"));
    expect(onFocus).toHaveBeenCalledTimes(1);

    await user.click(screen.getByRole("button", { name: "Outside" }));
    expect(onBlur).toHaveBeenCalledTimes(1);
    expect(callbacks).toEqual(["focus", "blur"]);
  },
);

test("calls onBlur prop when input loses focus", async () => {
  const user = userEvent.setup();
  const onBlur = jest.fn();
  render(
    <InteractiveComponent label="Colour" onChange={() => {}} onBlur={onBlur}>
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  await user.tab();
  await user.tab({ shift: true });

  expect(onBlur).toHaveBeenCalledTimes(1);
});

test("does not call onBlur for a temporary blur after mouse down on the input", () => {
  const onBlur = jest.fn();
  render(
    <InteractiveComponent label="Colour" onChange={() => {}} onBlur={onBlur}>
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");
  fireEvent.focus(input);
  fireEvent.mouseDown(input);
  fireEvent.blur(input);

  expect(onBlur).not.toHaveBeenCalled();
});

test("replaces a pending open-on-focus timer when focus fires again", () => {
  jest.useFakeTimers();
  const onOpen = jest.fn();
  render(
    <InteractiveComponent
      label="Colour"
      onChange={() => {}}
      onOpen={onOpen}
      openOnFocus
    >
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");
  fireEvent.focus(input);
  fireEvent.focus(input);

  act(() => jest.advanceTimersByTime(1));

  expect(onOpen).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("listbox")).toBeVisible();
  jest.useRealTimers();
});

test("clears a pending open-on-focus timer on unmount", () => {
  jest.useFakeTimers();
  const onOpen = jest.fn();
  const { unmount } = render(
    <InteractiveComponent
      label="Colour"
      onChange={() => {}}
      onOpen={onOpen}
      openOnFocus
    >
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  fireEvent.focus(screen.getByRole("combobox"));
  unmount();
  act(() => jest.runOnlyPendingTimers());

  expect(onOpen).not.toHaveBeenCalled();
  jest.useRealTimers();
});

test("does not call onBlur, when input temporarily loses focus due to an option being clicked in the dropdown list", async () => {
  const user = userEvent.setup();
  const onBlur = jest.fn();
  render(
    <InteractiveComponent label="Colour" onChange={() => {}} onBlur={onBlur}>
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  await user.click(screen.getByRole("combobox"));
  await user.click(await screen.findByRole("option", { name: "amber" }));

  expect(onBlur).not.toHaveBeenCalled();
});

test("calls onKeyDown prop when input is focused and a key is pressed", async () => {
  const user = userEvent.setup();
  const onKeyDown = jest.fn();
  render(
    <InteractiveComponent
      label="Colour"
      onChange={() => {}}
      onKeyDown={onKeyDown}
    >
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  await user.tab();
  await user.keyboard("{ArrowDown}");

  expect(onKeyDown).toHaveBeenCalledTimes(1);
});

test("calls onFilterChange prop when input text changes", async () => {
  const user = userEvent.setup();
  const onFilterChange = jest.fn();
  render(
    <InteractiveComponent
      label="Colour"
      onChange={() => {}}
      onFilterChange={onFilterChange}
    >
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  await user.type(screen.getByRole("combobox"), "a");

  expect(onFilterChange).toHaveBeenCalledTimes(1);
});

describe("when typing into the input", () => {
  it("renders matching options in the dropdown list, even if the text contains leading whitespace", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="red" value="red" />
      </InteractiveComponent>,
    );

    await user.type(screen.getByRole("combobox"), "   red");

    expect(screen.getByRole("option", { name: "red" })).toBeVisible();
  });

  it("renders matching options in the dropdown list, even if the text contains trailing whitespace", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="Colour" onChange={() => {}}>
        <Option text="red" value="red" />
      </InteractiveComponent>,
    );

    await user.type(screen.getByRole("combobox"), "red   ");

    expect(screen.getByRole("option", { name: "red" })).toBeVisible();
  });
});

describe("forwarded ref", () => {
  it("allows access to the input element through a forwarded callback ref", () => {
    const mockRef = jest.fn((element) => element);
    const { unmount } = render(
      <MultiSelect value={[]} label="Colour" onChange={() => {}} ref={mockRef}>
        <Option text="amber" value="amber" />
      </MultiSelect>,
    );

    expect(mockRef).toHaveBeenNthCalledWith(1, screen.getByRole("combobox"));
    unmount();
    expect(mockRef).toHaveBeenLastCalledWith(null);
  });

  it("allows access to the input element through a forwarded ref object", () => {
    const mockRef = { current: null };
    const { unmount } = render(
      <MultiSelect value={[]} label="Colour" onChange={() => {}} ref={mockRef}>
        <Option text="amber" value="amber" />
      </MultiSelect>,
    );

    expect(mockRef.current).toBe(screen.getByRole("combobox"));
    unmount();
    expect(mockRef.current).toBeNull();
  });
});

test("marks input as required when required prop is true", () => {
  render(
    <InteractiveComponent label="Colour" onChange={() => {}} required>
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  expect(screen.getByRole("combobox")).toBeRequired();
});

test("should not be call `onListScrollBottom` callback when an option is clicked", async () => {
  const onListScrollBottomFn = jest.fn();
  const user = userEvent.setup();
  render(
    <InteractiveComponent
      onListScrollBottom={onListScrollBottomFn}
      openOnFocus
      label="filterable-select"
      onChange={() => {}}
    >
      <Option value="opt1" text="green" />
    </InteractiveComponent>,
  );

  act(() => {
    screen.getByRole("combobox").focus();
  });
  await user.click(await screen.findByRole("option", { name: "green" }));

  expect(onListScrollBottomFn).not.toHaveBeenCalled();
});

test("does not call onOpen, when openOnFocus is true and the input is refocused while the dropdown list is already open", async () => {
  const onOpen = jest.fn();

  render(
    <InteractiveComponent
      label="Colour"
      onChange={() => {}}
      onOpen={onOpen}
      openOnFocus
    >
      <Option text="amber" value="amber" />
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");

  act(() => {
    input.focus();
  });

  onOpen.mockClear();

  act(() => {
    input.focus();
  });

  expect(onOpen).not.toHaveBeenCalled();
});

test("dropdown list is open on initial render, when autoFocus and openOnFocus props are true, and component is inside a Carbon Modal", () => {
  jest.useFakeTimers();
  render(
    <Modal open>
      <InteractiveComponent
        label="Colour"
        onChange={() => {}}
        autoFocus
        openOnFocus
      >
        <Option text="amber" value="amber" />
      </InteractiveComponent>
    </Modal>,
  );

  act(() => {
    jest.runOnlyPendingTimers();
  });

  expect(screen.getByRole("combobox")).toHaveFocus();
  expect(screen.getByRole("listbox")).toBeInTheDocument();

  jest.runOnlyPendingTimers();
  jest.useRealTimers();
});

test("should not display the list when `openOnFocus` is set and mousedown is detected on icon", async () => {
  const user = userEvent.setup();
  const onFocus = jest.fn();
  const onOpen = jest.fn();

  render(
    <InteractiveComponent
      openOnFocus
      label="multi-select"
      onChange={() => {}}
      onFocus={onFocus}
      onOpen={onOpen}
    >
      <Option value="opt1" text="red" />
    </InteractiveComponent>,
  );

  const icon = screen.getByTestId("input-icon-toggle");
  await user.pointer({ keys: "[MouseLeft>]", target: icon });

  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  expect(onFocus).toHaveBeenCalledTimes(1);
  expect(onOpen).not.toHaveBeenCalled();
});

test("should display the list when `openOnFocus` is not set", async () => {
  const user = userEvent.setup();
  render(
    <InteractiveComponent label="multi-select" onChange={() => {}}>
      <Option value="opt1" text="red" />
    </InteractiveComponent>,
  );
  const icon = screen.getByTestId("input-icon-toggle");
  await user.click(icon);

  expect(await screen.findByRole("listbox")).toBeVisible();
});

test("should call `onOpen` callback if prop is passed", async () => {
  const onOpenFn = jest.fn();
  const user = userEvent.setup();
  render(
    <InteractiveComponent
      onOpen={onOpenFn}
      label="multi-select"
      onChange={() => {}}
    >
      <Option value="opt1" text="red" />
    </InteractiveComponent>,
  );
  await user.click(screen.getByRole("combobox"));

  expect(onOpenFn).toHaveBeenCalled();
});

test("should call `onOpen` callback if prop is passed and navigation key opens select list", async () => {
  const onOpenFn = jest.fn();
  const user = userEvent.setup();
  render(
    <InteractiveComponent
      onOpen={onOpenFn}
      label="multi-select"
      onChange={() => {}}
    >
      <Option value="opt1" text="red" />
    </InteractiveComponent>,
  );
  const input = screen.getByRole("combobox");

  act(() => {
    input.focus();
  });

  await user.keyboard("{ArrowDown}");

  expect(onOpenFn).toHaveBeenCalled();
});

test("should call `onFocus` callback when input is focused and `openOnFocus` is set", () => {
  jest.useFakeTimers();
  const onFocusFn = jest.fn();
  render(
    <InteractiveComponent
      openOnFocus
      label="multi-select"
      onChange={() => {}}
      onFocus={onFocusFn}
    >
      <Option value="opt1" text="red" />
    </InteractiveComponent>,
  );
  act(() => {
    screen.getByRole("combobox").focus();
  });
  act(() => jest.runOnlyPendingTimers());

  expect(onFocusFn).toHaveBeenCalled();
  jest.useRealTimers();
});

test("should close the list when the user clicks on the input icon and the list is already open", async () => {
  const user = userEvent.setup();
  const onClickFn = jest.fn();
  render(
    <InteractiveComponent
      label="multi-select"
      onChange={() => {}}
      onClick={onClickFn}
    >
      <Option value="opt1" text="red" />
    </InteractiveComponent>,
  );
  const icon = screen.getByTestId("input-icon-toggle");
  await user.click(icon);
  await user.click(icon);

  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  expect(onClickFn).toHaveBeenCalledTimes(2);
});

test("when a custom adaptive sidebar blur event is dispatched the list closes", async () => {
  const user = userEvent.setup();

  render(
    <InteractiveComponent label="multi-select" onChange={() => {}} openOnFocus>
      <Option value="opt1" text="abc" />
    </InteractiveComponent>,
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

// coverage
test("should update the input value when the user presses 'Delete' and the text is highlighted", async () => {
  const user = userEvent.setup();
  render(
    <InteractiveComponent label="multi-select" onChange={() => {}}>
      <Option value="opt1" text="abc" />
    </InteractiveComponent>,
  );
  const input = screen.getByRole("combobox");
  await user.click(input);
  await user.type(input, " ");
  (input as HTMLInputElement).setSelectionRange(0, 0);
  await user.keyboard("{Delete}");

  expect(input).toHaveValue("");
});

test("should focus the input when mousedown event is fired on input", async () => {
  const user = userEvent.setup();

  render(
    <InteractiveComponent label="multi-select" onChange={() => {}} openOnFocus>
      <Option value="opt1" text="abc" />
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");
  await user.pointer({ keys: "[MouseLeft>]", target: input });

  expect(input).toHaveFocus();
});

// coverage
test("the SelectList should stay visible if the input has received a mousedown event, then a click event and `openOnFocus` is true", async () => {
  const user = userEvent.setup();

  render(
    <InteractiveComponent label="multi-select" onChange={() => {}} openOnFocus>
      <Option value="opt1" text="abc" />
    </InteractiveComponent>,
  );

  const input = screen.getByRole("combobox");

  await user.pointer({ keys: "[MouseLeft>]", target: input });

  expect(screen.getByRole("listbox")).toBeVisible();
});

test("should render option with data-element attribute set to option1", async () => {
  const user = userEvent.setup();
  render(
    <InteractiveComponent label="Colour" onChange={() => {}}>
      <Option
        id="option1"
        text="Amber"
        value="1"
        data-role="option1"
        data-element="option1"
      />
    </InteractiveComponent>,
  );

  await user.click(screen.getByRole("combobox"));
  const option = await screen.findByRole("option", { name: "Amber" });

  expect(option).toHaveAttribute("data-element", "option1");
});

describe("special character rendering", () => {
  [CHARACTERS.DIACRITICS, CHARACTERS.SPECIALCHARACTERS].forEach(
    (labelValue) => {
      test(`renders label with special characters: ${labelValue}`, () => {
        render(
          <MultiSelect label={labelValue} onChange={() => {}} value={[]}>
            <Option text="Amber" value="amber" />
          </MultiSelect>,
        );

        expect(screen.getByText(labelValue)).toBeVisible();
      });
    },
  );
});

testStyledSystemMargin(
  (props) => (
    <InteractiveComponent
      {...props}
      data-role="my-select"
      label="Colour"
      onChange={() => {}}
    >
      <Option text="amber" value="amber" />
    </InteractiveComponent>
  ),
  () => screen.getByTestId("my-select"),
);

describe.each([false, true])(
  "async filtering with virtual scrolling %s",
  (enableVirtualScroll) => {
    const view = (
      children: React.ReactNode,
      onChange: jest.Mock,
      isLoading = false,
    ) => (
      <MultiSelect
        label="Colour"
        value={[]}
        onChange={onChange}
        isLoading={isLoading}
        enableVirtualScroll={enableVirtualScroll}
      >
        {children}
      </MultiSelect>
    );

    test("Enter selects the first enabled arriving result after loading", async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      const { rerender } = render(
        view(<Option key="amber" text="amber" value="amber" />, onChange, true),
      );
      await user.type(screen.getByRole("combobox"), "bl");
      rerender(
        view(
          [
            <Option key="blue" text="blue" value="blue" disabled />,
            <Option key="black" text="black" value="black" />,
          ],
          onChange,
        ),
      );
      await user.keyboard("{Enter}");

      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          target: expect.objectContaining({ value: ["black"] }),
        }),
      );
    });

    test("Enter selects results arriving after no matches", async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      const { rerender } = render(
        view(<Option key="amber" text="amber" value="amber" />, onChange),
      );
      await user.type(screen.getByRole("combobox"), "bl");
      await user.keyboard("{Enter}");

      expect(onChange).not.toHaveBeenCalled();

      rerender(
        view(<Option key="black" text="black" value="black" />, onChange),
      );
      await user.keyboard("{Enter}");

      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          target: expect.objectContaining({ value: ["black"] }),
        }),
      );
    });

    test("appending results preserves the option reached with the keyboard", async () => {
      const user = userEvent.setup();
      const onChange = jest.fn();
      const options = [
        <Option key="black" text="black" value="black" />,
        <Option key="blue" text="blue" value="blue" />,
      ];
      const { rerender } = render(view(options, onChange));
      await user.type(screen.getByRole("combobox"), "bl");
      await user.keyboard("{ArrowDown}");
      rerender(
        view(
          [...options, <Option key="blush" text="blush" value="blush" />],
          onChange,
        ),
      );
      await user.keyboard("{Enter}");

      expect(onChange).toHaveBeenCalledWith(
        expect.objectContaining({
          target: expect.objectContaining({ value: ["blue"] }),
        }),
      );
    });
  },
);
