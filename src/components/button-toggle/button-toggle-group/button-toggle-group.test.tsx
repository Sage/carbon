import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ButtonToggle, ButtonToggleGroup } from "..";
import { testStyledSystemMargin } from "../../../__spec_helper__/__internal__/test-utils";
import useMediaQuery from "../../../hooks/useMediaQuery";

jest.mock("../../../hooks/useMediaQuery", () => ({
  __esModule: true,
  default: jest.fn(),
}));

const mockUseMediaQuery = useMediaQuery as jest.MockedFunction<
  typeof useMediaQuery
>;

beforeEach(() => {
  mockUseMediaQuery.mockReturnValue(false);
});

test("should render with provided children", () => {
  render(
    <ButtonToggleGroup
      id="button-toggle-group-id"
      value="foo"
      onChange={() => {}}
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
    </ButtonToggleGroup>,
  );

  expect(screen.getByRole("button", { name: "Foo" })).toBeVisible();
  expect(screen.getByRole("button", { name: "Bar" })).toBeVisible();
});

test("should render with provided label and use it as its accessible name", () => {
  render(
    <ButtonToggleGroup
      id="button-toggle-group-id"
      label="Group Label"
      onChange={() => {}}
      value="foo"
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
    </ButtonToggleGroup>,
  );

  expect(screen.getByText("Group Label")).toBeVisible();
  expect(screen.getByRole("group")).toHaveAccessibleName("Group Label");
});

test("should render with aria-label as its accessible name when the label is not set", () => {
  render(
    <ButtonToggleGroup
      value="foo"
      id="button-toggle-group-id"
      aria-label="Group Aria Label"
      onChange={() => {}}
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
    </ButtonToggleGroup>,
  );

  expect(screen.getByRole("group")).toHaveAccessibleName("Group Aria Label");
});

test("should render with provided hintText and use it as the accessible description for each child button", () => {
  render(
    <ButtonToggleGroup
      value="foo"
      id="button-toggle-group-id"
      inputHint="Group Hint Text"
      onChange={() => {}}
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
    </ButtonToggleGroup>,
  );

  expect(screen.getByText("Group Hint Text")).toBeVisible();
  expect(
    screen.getByRole("button", { name: "Foo" }),
  ).toHaveAccessibleDescription("Group Hint Text");
  expect(
    screen.getByRole("button", { name: "Bar" }),
  ).toHaveAccessibleDescription("Group Hint Text");
});

test("should render labelHelp as hintText", () => {
  render(
    <ButtonToggleGroup
      value="foo"
      id="button-toggle-group-id"
      labelHelp="LabelHelp"
      onChange={() => {}}
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
    </ButtonToggleGroup>,
  );

  expect(screen.getByText("LabelHelp")).toBeVisible();
});

test("should call onChange with the value of the ButtonToggle that is clicked", async () => {
  const onChange = jest.fn();
  const user = userEvent.setup();
  render(
    <ButtonToggleGroup
      id="button-toggle-group-id"
      onChange={onChange}
      value="bar"
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
    </ButtonToggleGroup>,
  );

  await user.click(screen.getByRole("button", { name: "Foo" }));
  // expect MouseEvent to be the first arg
  expect(onChange).toHaveBeenCalledWith(expect.any(Object), "foo");
});

test("should call onChange with null value when allowDeselect is set and a selected ButtonToggle is clicked", async () => {
  const onChange = jest.fn();
  const user = userEvent.setup();
  render(
    <ButtonToggleGroup
      id="button-toggle-group-id"
      onChange={onChange}
      value="foo"
      allowDeselect
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
    </ButtonToggleGroup>,
  );

  await user.click(screen.getByRole("button", { name: "Foo" }));
  // expect MouseEvent to be the first arg
  expect(onChange).toHaveBeenCalledWith(expect.any(Object), undefined);
});

test("should select a ButtonToggle when activated with the keyboard", async () => {
  const user = userEvent.setup();

  const ControlledButtonToggleGroup = () => {
    const [value, setValue] = React.useState("foo");

    return (
      <ButtonToggleGroup
        id="button-toggle-group-id"
        onChange={(_, nextValue) => setValue(nextValue || "")}
        value={value}
      >
        <ButtonToggle value="foo">Foo</ButtonToggle>
        <ButtonToggle value="bar">Bar</ButtonToggle>
      </ButtonToggleGroup>
    );
  };

  render(<ControlledButtonToggleGroup />);

  await user.tab();
  await user.keyboard("{arrowright}{enter}");

  expect(screen.getByRole("button", { name: "Bar" })).toHaveFocus();
  expect(screen.getByRole("button", { name: "Bar" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("should render with disabled child buttons when disabled prop is set", () => {
  render(
    <ButtonToggleGroup
      id="button-toggle-group-id"
      inputHint="Group Hint Text"
      onChange={() => {}}
      disabled
      value=""
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
    </ButtonToggleGroup>,
  );

  expect(screen.getByRole("button", { name: "Foo" })).toBeDisabled();
  expect(screen.getByRole("button", { name: "Bar" })).toBeDisabled();
});

test("should render with expected styles when fullWidth prop is set", () => {
  render(
    <ButtonToggleGroup
      id="button-toggle-group-id"
      onChange={() => {}}
      fullWidth
      value="foo"
    >
      <ButtonToggle value="foo" data-role="foo">
        Foo
      </ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
    </ButtonToggleGroup>,
  );

  expect(screen.getByRole("group")).toHaveStyle({ width: "100%" });
});

test("should render with expected styles when inputWidth prop is set", () => {
  render(
    <ButtonToggleGroup
      id="button-toggle-group-id"
      onChange={() => {}}
      inputWidth={50}
      value="foo"
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
    </ButtonToggleGroup>,
  );

  expect(screen.getByRole("group")).toHaveStyle({ width: "50%" });
});

test("should only allow the first button to be tabbable when none are selected", async () => {
  const user = userEvent.setup();
  render(
    <ButtonToggleGroup id="button-toggle-group-id" onChange={() => {}} value="">
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
    </ButtonToggleGroup>,
  );

  await user.click(document.body);
  await user.tab();
  expect(screen.getByRole("button", { name: "Foo" })).toHaveFocus();

  await user.tab();
  expect(screen.getByRole("button", { name: "Bar" })).not.toHaveFocus();
});

test("should only allow a selected button to be tabbable", async () => {
  const user = userEvent.setup();
  render(
    <ButtonToggleGroup
      id="button-toggle-group-id"
      onChange={() => {}}
      value="bar"
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
      <ButtonToggle value="baz">Baz</ButtonToggle>
    </ButtonToggleGroup>,
  );

  await user.tab();
  expect(screen.getByRole("button", { name: "Bar" })).toHaveFocus();

  await user.tab();
  expect(screen.getByRole("button", { name: "Foo" })).not.toHaveFocus();
  expect(screen.getByRole("button", { name: "Baz" })).not.toHaveFocus();
});

test("should focus the previous button of the currently focused button when the left arrow key is pressed", async () => {
  const user = userEvent.setup();
  render(
    <ButtonToggleGroup
      id="button-toggle-group-id"
      onChange={() => {}}
      value="bar"
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
      <ButtonToggle value="baz">Baz</ButtonToggle>
    </ButtonToggleGroup>,
  );

  await user.tab();
  await user.keyboard("{arrowleft}");
  expect(screen.getByRole("button", { name: "Foo" })).toHaveFocus();
});

test("should focus the last button when the first button is focused and the left arrow key is pressed", async () => {
  const user = userEvent.setup();
  render(
    <ButtonToggleGroup
      id="button-toggle-group-id"
      onChange={() => {}}
      value="foo"
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
      <ButtonToggle value="baz">Baz</ButtonToggle>
    </ButtonToggleGroup>,
  );

  await user.tab();
  await user.keyboard("{arrowleft}");
  expect(screen.getByRole("button", { name: "Baz" })).toHaveFocus();
});

test("should focus the next button of the currently focused button when the right arrow key is pressed", async () => {
  const user = userEvent.setup();
  render(
    <ButtonToggleGroup
      id="button-toggle-group-id"
      onChange={() => {}}
      value="bar"
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
      <ButtonToggle value="baz">Baz</ButtonToggle>
    </ButtonToggleGroup>,
  );

  await user.tab();
  await user.keyboard("{arrowright}");
  expect(screen.getByRole("button", { name: "Baz" })).toHaveFocus();
});

test("should focus the first button when the last button is focused and the right arrow key is pressed", async () => {
  const user = userEvent.setup();
  render(
    <ButtonToggleGroup
      id="button-toggle-group-id"
      onChange={() => {}}
      value="baz"
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
      <ButtonToggle value="baz">Baz</ButtonToggle>
    </ButtonToggleGroup>,
  );

  await user.tab();
  await user.keyboard("{arrowright}");
  expect(screen.getByRole("button", { name: "Foo" })).toHaveFocus();
});

test("should not change focus when a non arrow key is pressed", async () => {
  const user = userEvent.setup();
  render(
    <ButtonToggleGroup
      id="button-toggle-group-id"
      onChange={() => {}}
      value="bar"
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
      <ButtonToggle value="bar">Bar</ButtonToggle>
      <ButtonToggle value="baz">Baz</ButtonToggle>
    </ButtonToggleGroup>,
  );

  await user.tab();
  await user.keyboard("{a}");
  expect(screen.getByRole("button", { name: "Bar" })).toHaveFocus();
});

test("should render with provided data- tags", () => {
  render(
    <ButtonToggleGroup
      id="test"
      value=""
      onChange={() => {}}
      data-element="test-element"
      data-role="test-role"
    >
      <ButtonToggle>Button</ButtonToggle>
    </ButtonToggleGroup>,
  );

  expect(screen.getByTestId("test-role")).toHaveAttribute(
    "data-element",
    "test-element",
  );
});

describe("active indicator", () => {
  const renderGroup = (props: { value: string; disabled?: boolean }) =>
    render(
      <ButtonToggleGroup
        id="button-toggle-group-id"
        onChange={() => {}}
        {...props}
      >
        <ButtonToggle value="foo">Foo</ButtonToggle>
        <ButtonToggle value="bar">Bar</ButtonToggle>
      </ButtonToggleGroup>,
    );

  const ControlledGroup = ({
    initialValue = "foo",
    allowDeselect = false,
  }: {
    initialValue?: string;
    allowDeselect?: boolean;
  }) => {
    const [value, setValue] = React.useState(initialValue);

    return (
      <ButtonToggleGroup
        allowDeselect={allowDeselect}
        id="button-toggle-group-id"
        onChange={(_, nextValue) => setValue(nextValue || "")}
        value={value}
      >
        <ButtonToggle value="foo">Foo</ButtonToggle>
        <ButtonToggle value="bar">Bar</ButtonToggle>
      </ButtonToggleGroup>
    );
  };

  test("renders an animated indicator behind the pressed button", () => {
    renderGroup({ value: "foo" });

    expect(
      screen.getByTestId("button-toggle-active-indicator"),
    ).toHaveStyleRule(
      "transition",
      "left 600ms cubic-bezier(0.22,1,0.36,1),top 600ms cubic-bezier(0.22,1,0.36,1),width 600ms cubic-bezier(0.22,1,0.36,1)",
    );
  });

  test("disables the indicator transition when the user prefers reduced motion", () => {
    mockUseMediaQuery.mockReturnValue(true);
    renderGroup({ value: "foo" });

    expect(
      screen.getByTestId("button-toggle-active-indicator"),
    ).toHaveStyleRule("transition", "none");
  });

  test("hides the indicator and lets the pressed button paint its own background when not sliding", () => {
    renderGroup({ value: "foo" });

    expect(
      screen.getByTestId("button-toggle-active-indicator"),
    ).toHaveStyleRule("opacity", "0");
    expect(screen.getByRole("button", { name: "Foo" })).toHaveStyleRule(
      "background",
      "var(--button-typical-toggle-bg-active)",
    );
  });

  test("shows the indicator while it slides to a newly pressed button, then hands back to the button", () => {
    const { rerender } = renderGroup({ value: "foo" });
    const group = (value: string) => (
      <ButtonToggleGroup
        id="button-toggle-group-id"
        onChange={() => {}}
        value={value}
      >
        <ButtonToggle value="foo">Foo</ButtonToggle>
        <ButtonToggle value="bar">Bar</ButtonToggle>
      </ButtonToggleGroup>
    );

    rerender(group("bar"));

    const indicator = screen.getByTestId("button-toggle-active-indicator");
    expect(indicator).toHaveStyleRule("opacity", "1");
    expect(screen.getByRole("button", { name: "Bar" })).not.toHaveStyleRule(
      "background",
      "var(--button-typical-toggle-bg-active)",
    );

    expect(screen.getByRole("button", { name: "Bar" })).not.toHaveStyleRule(
      "background",
      "var(--button-typical-toggle-bg-active-hover)",
      { modifier: ":hover" },
    );

    fireEvent.transitionEnd(indicator);

    expect(indicator).toHaveStyleRule("opacity", "0");
    expect(screen.getByRole("button", { name: "Bar" })).toHaveStyleRule(
      "background",
      "var(--button-typical-toggle-bg-active)",
    );
    expect(screen.getByRole("button", { name: "Bar" })).toHaveStyleRule(
      "background",
      "var(--button-typical-toggle-bg-active-hover)",
      { modifier: ":hover" },
    );
    expect(screen.getByRole("button", { name: "Bar" })).toHaveStyleRule(
      "color",
      "var(--button-typical-toggle-label-active-hover)",
      { modifier: ":hover" },
    );
  });

  test("applies focus styling only when focus is keyboard-visible", () => {
    renderGroup({ value: "foo" });

    expect(screen.getByRole("button", { name: "Foo" })).toHaveStyleRule(
      "box-shadow",
      "var(--focus-shadow-default)",
      { modifier: ":focus-visible" },
    );
  });

  test("suppresses browser focus styling by default", () => {
    renderGroup({ value: "foo" });

    expect(screen.getByRole("button", { name: "Foo" })).toHaveStyleRule(
      "outline",
      "none",
    );
  });

  test("shows mouse focus styling after the indicator finishes sliding", () => {
    render(<ControlledGroup />);

    const bar = screen.getByRole("button", { name: "Bar" });
    bar.focus();
    fireEvent.click(bar, { detail: 1 });

    expect(bar).not.toHaveStyleRule(
      "box-shadow",
      "var(--focus-shadow-default)",
      { modifier: ":focus" },
    );

    fireEvent.transitionEnd(
      screen.getByTestId("button-toggle-active-indicator"),
    );

    expect(bar).toHaveStyleRule("box-shadow", "var(--focus-shadow-default)", {
      modifier: ":focus",
    });

    fireEvent.transitionEnd(
      screen.getByTestId("button-toggle-active-indicator"),
    );

    expect(bar).toHaveStyleRule("box-shadow", "var(--focus-shadow-default)", {
      modifier: ":focus",
    });
  });

  test("shows mouse focus immediately when reduced motion prevents sliding", () => {
    mockUseMediaQuery.mockReturnValue(true);
    render(<ControlledGroup />);

    const bar = screen.getByRole("button", { name: "Bar" });
    bar.focus();
    fireEvent.click(bar, { detail: 1 });

    expect(bar).toHaveStyleRule("box-shadow", "var(--focus-shadow-default)", {
      modifier: ":focus",
    });
  });

  test("shows mouse focus immediately for an initial selection and a repeated selection", () => {
    const { rerender } = render(<ControlledGroup initialValue="" />);

    const foo = screen.getByRole("button", { name: "Foo" });
    foo.focus();
    fireEvent.click(foo, { detail: 1 });

    expect(foo).toHaveStyleRule("box-shadow", "var(--focus-shadow-default)", {
      modifier: ":focus",
    });

    rerender(<ControlledGroup />);

    const selectedFoo = screen.getByRole("button", { name: "Foo" });
    selectedFoo.focus();
    fireEvent.click(selectedFoo, { detail: 1 });

    expect(selectedFoo).toHaveStyleRule(
      "box-shadow",
      "var(--focus-shadow-default)",
      { modifier: ":focus" },
    );
  });

  test("settles pending mouse focus when reduced motion cancels a slide", () => {
    const { rerender } = render(<ControlledGroup />);
    const bar = screen.getByRole("button", { name: "Bar" });
    bar.focus();
    fireEvent.click(bar, { detail: 1 });

    mockUseMediaQuery.mockReturnValue(true);
    rerender(<ControlledGroup />);

    expect(
      screen.getByTestId("button-toggle-active-indicator"),
    ).toHaveStyleRule("opacity", "0");
    expect(bar).toHaveStyleRule("box-shadow", "var(--focus-shadow-default)", {
      modifier: ":focus",
    });
  });

  test("resets sliding state when a selection is cleared mid-slide", () => {
    render(<ControlledGroup allowDeselect />);

    const bar = screen.getByRole("button", { name: "Bar" });
    fireEvent.click(bar, { detail: 1 });
    fireEvent.click(bar, { detail: 1 });

    expect(
      screen.queryByTestId("button-toggle-active-indicator"),
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Foo" }), {
      detail: 1,
    });
    fireEvent.click(screen.getByRole("button", { name: "Bar" }), {
      detail: 1,
    });

    expect(
      screen.getByTestId("button-toggle-active-indicator"),
    ).toHaveStyleRule("opacity", "1");
  });

  test("does not show the indicator when the user prefers reduced motion", () => {
    mockUseMediaQuery.mockReturnValue(true);
    const { rerender } = renderGroup({ value: "foo" });

    rerender(
      <ButtonToggleGroup
        id="button-toggle-group-id"
        onChange={() => {}}
        value="bar"
      >
        <ButtonToggle value="foo">Foo</ButtonToggle>
        <ButtonToggle value="bar">Bar</ButtonToggle>
      </ButtonToggleGroup>,
    );

    expect(
      screen.getByTestId("button-toggle-active-indicator"),
    ).toHaveStyleRule("opacity", "0");
    expect(screen.getByRole("button", { name: "Bar" })).toHaveStyleRule(
      "background",
      "var(--button-typical-toggle-bg-active)",
    );
    expect(screen.getByRole("button", { name: "Bar" })).toHaveStyleRule(
      "background",
      "var(--button-typical-toggle-bg-active-hover)",
      { modifier: ":hover" },
    );
    expect(screen.getByRole("button", { name: "Bar" })).toHaveStyleRule(
      "color",
      "var(--button-typical-toggle-label-active-hover)",
      { modifier: ":hover" },
    );
  });

  test("uses the disabled active background when the group is disabled", () => {
    renderGroup({ value: "foo", disabled: true });

    expect(
      screen.getByTestId("button-toggle-active-indicator"),
    ).toHaveStyleRule(
      "background",
      "var(--button-typical-toggle-bg-active-disabled)",
    );
  });

  test("uses the disabled active background when the selected button is disabled", () => {
    const { rerender } = renderGroup({ value: "foo" });

    rerender(
      <ButtonToggleGroup
        id="button-toggle-group-id"
        onChange={() => {}}
        value="bar"
      >
        <ButtonToggle value="foo">Foo</ButtonToggle>
        <ButtonToggle value="bar" disabled>
          Bar
        </ButtonToggle>
      </ButtonToggleGroup>,
    );

    expect(
      screen.getByTestId("button-toggle-active-indicator"),
    ).toHaveStyleRule(
      "background",
      "var(--button-typical-toggle-bg-active-disabled)",
    );
  });

  test("does not render an indicator when no button is pressed", () => {
    renderGroup({ value: "" });

    expect(
      screen.queryByTestId("button-toggle-active-indicator"),
    ).not.toBeInTheDocument();
  });
});

testStyledSystemMargin(
  (props) => (
    <ButtonToggleGroup
      id="button-toggle-group-id"
      onChange={() => {}}
      data-role="button-toggle-group"
      value="foo"
      {...props}
    >
      <ButtonToggle value="foo">Foo</ButtonToggle>
    </ButtonToggleGroup>
  ),
  () => screen.getByTestId("button-toggle-group"),
);
