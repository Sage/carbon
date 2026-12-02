import React, { useRef, useState } from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { testStyledSystemMargin } from "../../../__spec_helper__/__internal__/test-utils";
import {
  ActionOption,
  FilterableSelect,
  Option,
  FilterableSelectProps,
  CustomSelectChangeEvent,
  setupSelectMocks,
} from "..";
import OptionRow from "../option-row/option-row.component";
import guid from "../../../__internal__/utils/helpers/guid";
import { CHARACTERS } from "../../../../playwright/support/constants";

const mockedGuid = "mocked-guid";
jest.mock("../../../__internal__/utils/logger");
jest.mock("../../../__internal__/utils/helpers/guid");
(guid as jest.MockedFunction<typeof guid>).mockReturnValue(mockedGuid);

beforeAll(() => {
  setupSelectMocks();
});

testStyledSystemMargin(
  (props) => (
    <FilterableSelect
      data-role="my-select"
      value=""
      onChange={() => {}}
      {...props}
    >
      <Option text="Amber" value="1" />
    </FilterableSelect>
  ),
  () => screen.getByTestId("my-select"),
);

const FilterableSelectWithState = ({
  disableDefaultFiltering,
  children,
  value = "",
}: Partial<FilterableSelectProps>) => {
  const [innerValue, setInnerValue] = useState(value);
  const handleChange = (ev: React.ChangeEvent<HTMLInputElement>) => {
    setInnerValue(ev.target.value);
  };
  return (
    <FilterableSelect
      openOnFocus
      disableDefaultFiltering={disableDefaultFiltering}
      label="filterable-select"
      onChange={handleChange}
      value={innerValue}
    >
      {children}
    </FilterableSelect>
  );
};

const FilterableSelectWithStateAndObjects = ({
  label,
  ...props
}: Partial<FilterableSelectProps>) => {
  const optionListValues = [
    { id: "Black", value: 1, text: "Black" },
    { id: "Blue", value: 2, text: "Blue" },
  ];

  const [value, setValue] = useState<Record<string, unknown>>(
    optionListValues[1],
  );

  function onChangeHandler(event: React.ChangeEvent<HTMLInputElement>) {
    setValue(event.target.value as unknown as Record<string, unknown>);
  }

  return (
    <FilterableSelect
      label={label}
      value={value}
      onChange={onChangeHandler}
      {...props}
    >
      {optionListValues.map((option) => (
        <Option key={option.id} text={option.text} value={option} />
      ))}
    </FilterableSelect>
  );
};

const FilterableSelectWithDefaultValueStateAndObjects = ({
  label,
  value,
  ...props
}: Partial<FilterableSelectProps>) => {
  const [internalValue, setInternalValue] = useState(value || "");
  const onChangeHandler = (event: React.ChangeEvent<HTMLInputElement>) => {
    setInternalValue(event.target.value as unknown as Record<string, unknown>);
  };

  const optionListValues = [
    { id: "Black", value: 1, text: "Black" },
    { id: "Blue", value: 2, text: "Blue" },
  ];

  return (
    <FilterableSelect
      label={label}
      value={internalValue}
      onChange={onChangeHandler}
      {...props}
    >
      {optionListValues.map((option) => (
        <Option key={option.id} text={option.text} value={option} />
      ))}
    </FilterableSelect>
  );
};

type InteractiveComponentProps = Omit<
  FilterableSelectProps,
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
    <FilterableSelect
      onChange={(event) => {
        setValue(event.target.value);
        onChange(event);
      }}
      value={internalValue}
      {...props}
    >
      {children}
    </FilterableSelect>
  );
};

test("should render combobox without text overlay", () => {
  render(
    <FilterableSelect label="Colour" onChange={() => {}} value="">
      <Option text="Amber" value="1" />
    </FilterableSelect>,
  );

  expect(screen.getByRole("combobox")).toBeVisible();
  expect(screen.queryByTestId("select-text")).not.toBeInTheDocument();
});

test("should initially render combobox with placeholder text when props is not passed", () => {
  render(
    <FilterableSelect label="Colour" onChange={() => {}} value="">
      <Option text="Amber" value="1" />
    </FilterableSelect>,
  );

  expect(screen.getByRole("combobox")).toHaveAttribute(
    "placeholder",
    "Please Select...",
  );
});

test("should initially render combobox with custom `placeholder` when prop is passed", () => {
  render(
    <FilterableSelect
      label="Colour"
      onChange={() => {}}
      value=""
      placeholder="Select a colour"
    >
      <Option text="Amber" value="1" />
    </FilterableSelect>,
  );

  expect(screen.getByRole("combobox")).toHaveAttribute(
    "placeholder",
    "Select a colour",
  );
});

test("should initially render default value text when prop is passed", () => {
  render(
    <FilterableSelectWithDefaultValueStateAndObjects
      value={{ id: "Blue", value: 2, text: "Blue" }}
    />,
  );

  expect(screen.getByRole("combobox")).toHaveValue("Blue");
});

test("should render combobox with correct accessible name when `label` prop is provided", () => {
  render(
    <FilterableSelect label="Colour" onChange={() => {}} value="">
      <Option text="Amber" value="1" />
    </FilterableSelect>,
  );

  expect(screen.getByRole("combobox")).toHaveAccessibleName("Colour");
});

test("should render combobox with correct accessible name when `aria-label` prop is provided", () => {
  render(
    <FilterableSelect aria-label="Colour" onChange={() => {}} value="">
      <Option text="Amber" value="1" />
    </FilterableSelect>,
  );

  expect(screen.getByRole("combobox")).toHaveAccessibleName("Colour");
});

test("combobox has correct accessible name when `aria-labelledby` prop is provided", () => {
  render(
    <>
      <h2 id="my-select-heading">My Select</h2>
      <FilterableSelect
        aria-labelledby="my-select-heading"
        onChange={() => {}}
        value=""
      >
        <Option text="Amber" value="1" />
      </FilterableSelect>
    </>,
  );

  expect(screen.getByRole("combobox")).toHaveAccessibleName("My Select");
});

test("should render combobox with no accessible name when none of the relevant props are provided", () => {
  render(
    <FilterableSelect onChange={() => {}} value="">
      <Option text="Amber" value="1" />
    </FilterableSelect>,
  );

  expect(screen.getByRole("combobox")).not.toHaveAccessibleName();
});

test("should render the input with `type` attribute of 'text'", () => {
  render(
    <FilterableSelect
      label="testSelect"
      id="testSelect"
      onChange={() => {}}
      value=""
    >
      <Option value="opt1" text="red" />
    </FilterableSelect>,
  );

  expect(screen.getByRole("combobox")).toHaveAttribute("type", "text");
});

test("should forward the `ref` to the input element", () => {
  let mockRef = { current: null };

  const WrapperComponent = () => {
    mockRef = useRef(null);

    return (
      <FilterableSelect
        label="testSelect"
        id="testSelect"
        ref={mockRef}
        onChange={() => {}}
        value=""
      >
        <Option value="opt1" text="red" />
        <Option value="opt2" text="green" />
        <Option value="opt3" text="blue" />
        <Option value="opt4" text="black" />
      </FilterableSelect>
    );
  };

  render(<WrapperComponent />);

  expect(mockRef.current).toBe(screen.getByRole("combobox"));
});

test("should call the `ref` with the input element when passed as a callback", () => {
  let mockRef;

  const WrapperComponent = () => {
    mockRef = jest.fn();

    return (
      <FilterableSelect
        label="testSelect"
        id="testSelect"
        ref={mockRef}
        onChange={() => {}}
        value=""
      >
        <Option value="opt1" text="red" />
        <Option value="opt2" text="green" />
        <Option value="opt3" text="blue" />
        <Option value="opt4" text="black" />
      </FilterableSelect>
    );
  };

  render(<WrapperComponent />);

  expect(mockRef).toHaveBeenCalledWith(screen.getByRole("combobox"));
});

describe("when the `id` prop is set", () => {
  const mockId = "foo";

  it("should be passed to the underlying input", () => {
    render(
      <FilterableSelect
        label="filterable-select"
        id={mockId}
        onChange={() => {}}
        value=""
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );

    expect(screen.getByRole("combobox")).toHaveAttribute("id", mockId);
  });

  it("should be used to create an id for the label element", () => {
    render(
      <FilterableSelect
        label="filterable-select"
        id={mockId}
        onChange={() => {}}
        value=""
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    expect(screen.getByText("filterable-select")).toHaveAttribute(
      "id",
      `${mockId}-label`,
    );
  });

  it("should be used to set an accessible name on the list element", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        id={mockId}
        onChange={() => {}}
        value=""
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));
    const list = await screen.findByRole("listbox");

    await waitFor(() => {
      expect(list).toHaveAccessibleName("filterable-select");
    });
  });
});

describe("when the `id` prop is not set", () => {
  it("should pass a uniquely generated string to the input element", () => {
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );

    expect(screen.getByRole("combobox")).toHaveAttribute("id", mockedGuid);
  });

  it("should use the uniquely generated string to create an id for the label element", () => {
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );

    expect(screen.getByText("filterable-select")).toHaveAttribute(
      "id",
      `${mockedGuid}-label`,
    );
  });

  it("should use the uniquely generated string to set an accessible name on the list element", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));
    const list = await screen.findByRole("listbox");

    await waitFor(() => {
      expect(list).toHaveAccessibleName("filterable-select");
    });
  });
});

test("should override the default list 'max-height' when `listMaxHeight` passed", async () => {
  render(
    <FilterableSelect
      label="filterable-select"
      listMaxHeight={200}
      onChange={() => {}}
      value=""
    >
      <Option value="opt1" text="red" />
    </FilterableSelect>,
  );
  act(() => {
    screen.getByRole("combobox").focus();
  });

  const listContainer = await screen.findByTestId(
    "select-list-scrollable-container",
  );

  await waitFor(() => {
    expect(listContainer).toHaveStyle("max-height: 200px");
  });
});

test("should set the `placeholder` text when prop is passed", () => {
  render(
    <FilterableSelect
      label="filterable-select"
      onChange={() => {}}
      value=""
      placeholder="Select a colour"
    >
      <Option value="opt1" text="red" />
    </FilterableSelect>,
  );

  expect(screen.getByRole("combobox")).toHaveAttribute(
    "placeholder",
    "Select a colour",
  );
});

describe("when controlled", () => {
  it("should set the input `value` to the matching option's `text`", () => {
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value="opt1"
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );

    expect(screen.getByRole("combobox")).toHaveValue("red");
  });

  it("should set the input `value` to empty string if no matching option exists", () => {
    render(
      <FilterableSelect
        name="testSelect"
        id="testSelect"
        value="opt2"
        onChange={() => {}}
      >
        <Option value="opt1" text="blue" />
      </FilterableSelect>,
    );

    expect(screen.getByRole("combobox")).toHaveValue("");
  });

  it("should set the input `value` to the option `text` if one is dynamically added on rerender", () => {
    const { rerender } = render(
      <FilterableSelectWithState value="opt2">
        <Option value="opt1" text="blue" />
      </FilterableSelectWithState>,
    );

    expect(screen.getByRole("combobox")).toHaveValue("");

    rerender(
      <FilterableSelectWithState>
        <Option value="opt1" text="blue" />
        <Option value="opt2" text="red" />
      </FilterableSelectWithState>,
    );

    expect(screen.getByRole("combobox")).toHaveValue("red");
  });
});

test("should not trigger a React update loop when typing an unmatched string with a controlled value and inline onChange", () => {
  const consoleError = jest
    .spyOn(console, "error")
    .mockImplementation(() => {});
  const onChangeValues: unknown[] = [];

  const Controlled = () => {
    const [val, setVal] = useState("");
    return (
      <FilterableSelect
        label="filterable-select"
        value={val}
        ref={() => {}}
        openOnFocus
        onChange={(ev) => {
          onChangeValues.push(ev.target.value);
          setVal(ev.target.value as string);
        }}
      >
        <Option value="opt1" text="Client" />
        <Option value="opt2" text="Supplier" />
      </FilterableSelect>
    );
  };

  render(
    <React.StrictMode>
      <Controlled />
    </React.StrictMode>,
  );

  const input = screen.getByRole("combobox");
  // batched changes make the state updater run during render rather than eagerly
  // eslint-disable-next-line testing-library/no-unnecessary-act
  act(() => {
    fireEvent.change(input, { target: { value: "c" } });
    fireEvent.change(input, { target: { value: "cz" } });
    fireEvent.change(input, { target: { value: "czz" } });
  });

  expect(onChangeValues.length).toBeLessThan(20);
  expect(consoleError).not.toHaveBeenCalled();
  consoleError.mockRestore();
});

test("should call `onFocus` callback when input is focused", () => {
  jest.useFakeTimers();
  const onFocusFn = jest.fn();
  render(
    <FilterableSelect
      label="filterable-select"
      onChange={() => {}}
      value=""
      onFocus={onFocusFn}
    >
      <Option value="opt1" text="red" />
    </FilterableSelect>,
  );
  act(() => {
    screen.getByRole("combobox").focus();
    jest.runOnlyPendingTimers();
  });

  expect(onFocusFn).toHaveBeenCalled();
  jest.useRealTimers();
});

test("should call `onFocus` callback when input is focused and `openOnFocus` is set", () => {
  jest.useFakeTimers();
  const onFocusFn = jest.fn();
  render(
    <FilterableSelect
      openOnFocus
      label="filterable-select"
      onChange={() => {}}
      value=""
      onFocus={onFocusFn}
    >
      <Option value="opt1" text="red" />
    </FilterableSelect>,
  );
  act(() => {
    screen.getByRole("combobox").focus();
    jest.runOnlyPendingTimers();
  });

  expect(onFocusFn).toHaveBeenCalled();
  jest.useRealTimers();
});

test("should call `onBlur` callback when input is blurred", () => {
  const onBlurFn = jest.fn();
  render(
    <FilterableSelect
      label="filterable-select"
      onChange={() => {}}
      value=""
      onBlur={onBlurFn}
    >
      <Option value="opt1" text="red" />
    </FilterableSelect>,
  );
  act(() => {
    screen.getByRole("combobox").focus();
    screen.getByRole("combobox").blur();
  });

  expect(onBlurFn).toHaveBeenCalled();
});

test("should not call `onBlur` when the user clicks on an option", async () => {
  const onBlurFn = jest.fn();
  const user = userEvent.setup();
  render(
    <FilterableSelect
      openOnFocus
      label="filterable-select"
      onChange={() => {}}
      value=""
      onBlur={onBlurFn}
    >
      <Option value="opt1" text="red" />
    </FilterableSelect>,
  );
  act(() => {
    screen.getByRole("combobox").focus();
  });

  await user.click(await screen.findByRole("option", { name: "red" }));

  expect(onBlurFn).not.toHaveBeenCalled();
});

test("should call `onChange` callback when the user types in the input", async () => {
  const onChangeFn = jest.fn();
  const user = userEvent.setup();
  render(
    <InteractiveComponent
      id="foo"
      name="bar"
      label="filterable-select"
      onChange={onChangeFn}
      value=""
    >
      <Option value="opt1" text="red" />
    </InteractiveComponent>,
  );
  await user.type(screen.getByRole("combobox"), "r");

  await waitFor(() => {
    expect(onChangeFn).toHaveBeenCalledWith({
      selectionConfirmed: false,
      target: { id: "foo", name: "bar", value: "opt1" },
    });
  });
});

describe("when the input is focused", () => {
  it("should not display the list when the `openOnFocus` prop is not set", () => {
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    act(() => {
      screen.getByRole("combobox").focus();
    });

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should display the list when the `openOnFocus` prop is set", async () => {
    jest.useFakeTimers();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        openOnFocus
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    act(() => {
      screen.getByRole("combobox").focus();
    });

    act(() => jest.runOnlyPendingTimers());

    expect(await screen.findByRole("listbox")).toBeVisible();
    jest.useRealTimers();
  });

  it.each(["ArrowDown", "ArrowUp", "Home", "End"])(
    "should display the list when the '%s' key is pressed",
    async (key) => {
      const user = userEvent.setup();
      render(
        <FilterableSelect
          label="filterable-select"
          onChange={() => {}}
          value=""
        >
          <Option value="opt1" text="red" />
        </FilterableSelect>,
      );
      await user.type(screen.getByRole("combobox"), key);

      expect(await screen.findByRole("listbox")).toBeVisible();
    },
  );

  it.each(["ArrowDown", "ArrowUp", "Home", "End"])(
    "should not display the list when the '%s' key is pressed and `readOnly` is set",
    async (key) => {
      const user = userEvent.setup();
      render(
        <FilterableSelect
          readOnly
          label="filterable-select"
          onChange={() => {}}
          value=""
        >
          <Option value="opt1" text="red" />
        </FilterableSelect>,
      );
      await user.type(screen.getByRole("textbox"), key);

      expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    },
  );

  it("should not display the list when the user presses the 'Enter' key", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.type(screen.getByRole("combobox"), "{Enter}");

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should display the list and update the input value when the user types a character that matches an option", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="filterable-select" onChange={() => {}}>
        <Option value="opt1" text="red" />
      </InteractiveComponent>,
    );
    await user.type(screen.getByRole("combobox"), "r");

    expect(await screen.findByRole("listbox")).toBeVisible();
    expect(screen.getByRole("combobox")).toHaveValue("red");
  });

  it("should delete the last character with backspace and the correct match text is provided, if the values are objects", async () => {
    const user = userEvent.setup();

    render(<FilterableSelectWithStateAndObjects />);

    const input = screen.getByRole("combobox");

    expect(input).toHaveValue("Blue");

    await user.click(input);
    await user.click(input);

    await user.type(input, "{Backspace}");

    expect(input).toHaveValue("Blu");

    await user.keyboard("{Backspace}");
    expect(input).toHaveValue("Black");
  });

  it("should display the list but not update the input value when the user types a character that does not match an option", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.type(screen.getByRole("combobox"), "x");

    expect(await screen.findByRole("listbox")).toBeVisible();
    expect(screen.getByRole("combobox")).toHaveValue("x");
  });
});

describe("when the user clicks on the input", () => {
  it("should display the list when `openOnFocus` is not set", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByRole("listbox")).toBeVisible();
  });

  it("should call the `onClick` callback if prop is passed", async () => {
    const onClickFn = jest.fn();
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        onClick={onClickFn}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(onClickFn).toHaveBeenCalled();
  });

  it("should call `onOpen` callback if prop is passed", async () => {
    const onOpenFn = jest.fn();
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        onOpen={onOpenFn}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(onOpenFn).toHaveBeenCalled();
  });

  it("should not call the `onOpen` callback if the list is already open", async () => {
    const onOpenFn = jest.fn();
    const user = userEvent.setup();
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));
    onOpenFn.mockReset();
    await user.click(screen.getByRole("combobox"));

    expect(onOpenFn).not.toHaveBeenCalled();
  });

  it("should not display the list when the `readOnly prop is set", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        readOnly
        label="filterable-select"
        onChange={() => {}}
        value=""
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("textbox"));

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should not display the list when the `disabled` prop is set", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        disabled
        label="filterable-select"
        onChange={() => {}}
        value=""
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should not close the list when the user clicks on the input and the list is already open", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByRole("listbox")).toBeVisible();
  });
});

describe("when the user clicks on the input icon", () => {
  it("should display the list when `openOnFocus` is not set", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    const icon = screen.getByTestId("input-icon-toggle");
    await user.click(icon);

    expect(await screen.findByRole("listbox")).toBeVisible();
  });

  it("should not display the list when `openOnFocus` is set and mousedown is detected on icon", async () => {
    const user = userEvent.setup();

    render(
      <FilterableSelect
        openOnFocus
        label="filterable-select"
        onChange={() => {}}
        value=""
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );

    const icon = screen.getByTestId("input-icon-toggle");
    await user.pointer({ keys: "[MouseLeft>]", target: icon });

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should close the list when the user clicks on the input icon and the list is already open", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    const icon = screen.getByTestId("input-icon-toggle");
    await user.click(icon);
    await user.click(icon);

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should close the list when the list is already open due to openOnFocus", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        openOnFocus
        label="filterable-select"
        onChange={() => {}}
        value=""
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    const icon = screen.getByTestId("input-icon-toggle");
    await user.tab();

    expect(await screen.findByRole("listbox")).toBeVisible();

    await user.click(icon);

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("should call the `onClick` callback if one is passed", async () => {
    const user = userEvent.setup();
    const onClickFn = jest.fn();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        onClick={onClickFn}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    const icon = screen.getByTestId("input-icon-toggle");
    await user.click(icon);

    expect(onClickFn).toHaveBeenCalled();
  });

  it("should call `onOpen` callback if prop is passed", async () => {
    const onOpenFn = jest.fn();
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        onOpen={onOpenFn}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    const icon = screen.getByTestId("input-icon-toggle");
    await user.click(icon);

    expect(onOpenFn).toHaveBeenCalled();
  });
});

describe("the placement of the list element", () => {
  it("should set the expected attribute on the list when `listPlacement` is not passed", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "bottom",
    );
  });

  it("should set the expected attribute on the list when `listPlacement` is 'top'", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        listPlacement="top"
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "top",
    );
  });

  it("should set the expected attribute on the list when `listPlacement` is 'bottom'", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        listPlacement="bottom"
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "bottom",
    );
  });

  it("should set the expected attribute on the list when `listPlacement` is 'top-end'", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        listPlacement="top-end"
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "top-end",
    );
  });

  it("should set the expected attribute on the list when `listPlacement` is 'bottom-end'", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        listPlacement="bottom-end"
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "bottom-end",
    );
  });

  it("should set the expected attribute on the list when `listPlacement` is 'top-start'", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        listPlacement="top-start"
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "top-start",
    );
  });

  it("should set the expected attribute on the list when `listPlacement` is 'bottom-start'", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        listPlacement="bottom-start"
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "bottom-start",
    );
  });

  it("should set the expected attribute on the list when `listPlacement` is not passed but `listWidth` is set", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        listWidth={100}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "bottom-end",
    );
  });

  it("should set the expected attribute on the list when `listPlacement` is 'top' and `listWidth` is set", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        listPlacement="top"
        listWidth={100}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "top-end",
    );
  });

  it("should set the expected attribute on the list when `listPlacement` is 'bottom' and `listWidth` is set", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        listPlacement="bottom"
        listWidth={100}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "bottom-end",
    );
  });

  it("should not override the attribute on the list when `listPlacement` is 'top-start' and `listWidth` is set", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        listPlacement="top-start"
        listWidth={100}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "top-start",
    );
  });

  it("should not override the attribute on the list when `listPlacement` is 'top-end' and `listWidth` is set", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        listPlacement="top-end"
        listWidth={100}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "top-end",
    );
  });

  it("should not override the attribute on the list when `listPlacement` is 'bottom-start' and `listWidth` is set", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        listPlacement="bottom-start"
        listWidth={100}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "bottom-start",
    );
  });

  it("should not override the attribute on the list when `listPlacement` is 'bottom-end' and `listWidth` is set", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        listPlacement="bottom-end"
        listWidth={100}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.click(screen.getByRole("combobox"));

    expect(await screen.findByTestId("select-list-wrapper")).toHaveAttribute(
      "data-floating-placement",
      "bottom-end",
    );
  });
});

describe("when the user types in the input", () => {
  it("should update the input value when the user presses 'Delete' and the text is highlighted", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value="opt1"
      >
        <Option value="opt1" text="abc" />
      </FilterableSelect>,
    );
    const input = screen.getByRole("combobox");
    await user.type(input, "{Delete}");

    expect(input).toHaveValue("");
  });

  it("should update the input value when the user presses 'Delete' and the cursor is at the start of the text", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value="opt1"
      >
        <Option value="opt1" text="abc" />
      </FilterableSelect>,
    );
    const input = screen.getByRole("combobox") as HTMLInputElement;
    await user.click(input);
    input.setSelectionRange(0, 0);
    await user.keyboard("{Delete}");

    expect(input).toHaveValue("bc");
  });

  it("should highlight the remaining part after matching with the relevant option text", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="filterable-select" onChange={() => {}}>
        <Option value="opt1" text="green" />
      </InteractiveComponent>,
    );
    const input = screen.getByRole("combobox") as HTMLInputElement;
    await user.type(screen.getByRole("combobox"), "gree");

    expect(input.selectionStart).toBe(4);
    expect(input.selectionEnd).toBe(5);
  });

  it("should not highlight any part of the option text when it fully matches", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="green" />
      </FilterableSelect>,
    );
    const input = screen.getByRole("combobox") as HTMLInputElement;
    await user.type(screen.getByRole("combobox"), "green");

    expect(input.selectionStart).toBe(5);
    expect(input.selectionEnd).toBe(5);
  });

  it("should trim any preceding whitespace and set the input selection correctly", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="filterable-select" onChange={() => {}}>
        <Option value="opt1" text="green" />
      </InteractiveComponent>,
    );
    const input = screen.getByRole("combobox") as HTMLInputElement;
    await user.type(screen.getByRole("combobox"), "   gre");

    expect(input).toHaveValue("green");
    expect(input.selectionStart).toBe(3);
    expect(input.selectionEnd).toBe(5);
  });

  it("should set the aria-selected attribute on the matching option", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="green" />
      </FilterableSelect>,
    );
    await user.type(screen.getByRole("combobox"), "gre");

    expect(await screen.findByRole("option")).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("should not trim any following whitespace that matches an option text", async () => {
    const user = userEvent.setup();
    render(
      <InteractiveComponent label="filterable-select" onChange={() => {}}>
        <Option value="opt1" text="black and white" />
      </InteractiveComponent>,
    );
    const input = screen.getByRole("combobox") as HTMLInputElement;
    await user.type(screen.getByRole("combobox"), "black ");

    expect(input).toHaveValue("black and white");
  });

  it("should trim any following whitespace and select the matching option", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="green" />
      </FilterableSelect>,
    );
    await user.type(screen.getByRole("combobox"), "gre   ");

    expect(await screen.findByRole("option")).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  it("should not trim the if only whitespace is typed", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect label="filterable-select" onChange={() => {}} value="">
        <Option value="opt1" text="black" />
      </FilterableSelect>,
    );
    const input = screen.getByRole("combobox") as HTMLInputElement;
    await user.type(screen.getByRole("combobox"), "   ");

    expect(input).toHaveValue("   ");
  });

  it("should call the `onFilterChange` callback if passed", async () => {
    const onFilterChangeFn = jest.fn();
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        onFilterChange={onFilterChangeFn}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );
    await user.type(screen.getByRole("combobox"), "foo");

    expect(onFilterChangeFn).toHaveBeenCalledWith("foo");
  });

  it("should not be call the `onFilterChange` callback if passed when the component rerenders", () => {
    const onFilterChangeFn = jest.fn();
    const { rerender } = render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        onFilterChange={onFilterChangeFn}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );

    rerender(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value=""
        onFilterChange={onFilterChangeFn}
      >
        <Option value="opt1" text="red" />
      </FilterableSelect>,
    );

    expect(onFilterChangeFn).not.toHaveBeenCalled();
  });

  it("should update the input value as the user types a filter string that matches different option text", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={() => {}}
        value="opt1"
      >
        <Option value="opt1" text="blue" />
        <Option value="opt2" text="black" />
      </FilterableSelect>,
    );
    const input = screen.getByRole("combobox") as HTMLInputElement;
    await user.type(screen.getByRole("combobox"), "bla");

    expect(input).toHaveValue("black");
  });

  // coverage
  it("fills the last filter character correctly", async () => {
    const user = userEvent.setup();

    render(
      <InteractiveComponent label="filterable-select" onChange={() => {}}>
        <Option text="Amber" value="1" />
        <Option text="Black" value="2" />
        <Option text="Blue" value="3" />
        <Option text="Brown" value="4" />
        <Option text="Green" value="5" />
        <Option text="Orange" value="6" />
        <Option text="Pink" value="7" />
        <Option text="Purple" value="8" />
        <Option text="Red" value="9" />
        <Option text="White" value="10" />
        <Option text="Yellow" value="11" />
      </InteractiveComponent>,
    );

    const input = screen.getByRole("combobox");
    await user.type(input, "Amber");

    expect(input).toHaveValue("Amber");
    expect(await screen.findByRole("listbox")).toBeVisible();
    expect(screen.getByRole("option", { name: "Amber" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });
});

describe("when the user interacts with a child Option", () => {
  it("should update the input value when the user clicks", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelectWithState value="opt1">
        <Option value="opt1" text="red" />
        <Option value="opt2" text="green" />
      </FilterableSelectWithState>,
    );
    await user.click(screen.getByRole("combobox"));
    await user.click(await screen.findByRole("option", { name: "green" }));

    expect(screen.getByRole("combobox")).toHaveValue("green");
  });

  it("should call `onChange` with new value and selectionConfirmed as true, when the user clicks an option", async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={handleChange}
        value=""
      >
        <Option value="opt1" text="green" />
      </FilterableSelect>,
    );
    const input = screen.getByRole("combobox");
    await user.click(input);
    await user.click(await screen.findByRole("option", { name: "green" }));

    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({
        target: { value: "opt1" },
        selectionConfirmed: true,
      }),
    );
  });

  it("should call `onChange` when the user presses the 'Enter' key while an option is highlighted", async () => {
    const handleChange = jest.fn();
    const user = userEvent.setup();

    render(
      <FilterableSelect
        label="filterable-select"
        onChange={handleChange}
        value=""
      >
        <Option value="opt1" text="green" />
      </FilterableSelect>,
    );
    act(() => {
      screen.getByRole("combobox").focus();
    });
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");

    handleChange.mockClear();
    await user.keyboard("{Enter}");

    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it("should call `onChange` when the user presses the 'Space' key while an option is highlighted", async () => {
    const handleChange = jest.fn();
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={handleChange}
        value=""
      >
        <Option value="opt1" text="green" />
      </FilterableSelect>,
    );
    act(() => {
      screen.getByRole("combobox").focus();
    });
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");

    handleChange.mockClear();
    await user.keyboard(" ");

    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it("should call `onChange` each time the user presses the 'ArrowDown' key to navigate the list", async () => {
    const handleChange = jest.fn();
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={handleChange}
        value=""
      >
        <Option value="opt1" text="green" />
        <Option value="opt2" text="blue" />
      </FilterableSelect>,
    );
    act(() => {
      screen.getByRole("combobox").focus();
    });
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");

    expect(handleChange).toHaveBeenCalledTimes(1);
    handleChange.mockReset();

    await user.keyboard("{ArrowDown}");
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it("should call `onChange` each time the user presses the 'ArrowUp' key to navigate the list", async () => {
    const handleChange = jest.fn();
    const user = userEvent.setup();
    render(
      <FilterableSelect
        label="filterable-select"
        onChange={handleChange}
        value=""
      >
        <Option value="opt1" text="green" />
        <Option value="opt2" text="blue" />
      </FilterableSelect>,
    );
    act(() => {
      screen.getByRole("combobox").focus();
    });
    await user.keyboard("{ArrowUp}");
    await user.keyboard("{ArrowUp}");

    expect(handleChange).toHaveBeenCalledTimes(1);
    handleChange.mockReset();

    await user.keyboard("{ArrowUp}");
    expect(handleChange).toHaveBeenCalledTimes(1);
  });

  it("calls `onChange` with selectionConfirmed set to false, when Enter key is pressed while list displays no results", async () => {
    const user = userEvent.setup();
    const handleChange = jest.fn();

    render(
      <FilterableSelect label="Colors" onChange={handleChange} value="">
        <Option value="opt1" text="green" />
        <Option value="opt2" text="blue" />
      </FilterableSelect>,
    );

    const combobox = screen.getByRole("combobox", { name: "Colors" });
    await user.click(combobox);

    await user.keyboard(`apple`);
    await screen.findByText(/No results for/);

    handleChange.mockClear();
    await user.keyboard("{Enter}");

    expect(handleChange).toHaveBeenCalledWith(
      expect.objectContaining({
        selectionConfirmed: false,
      }),
    );
  });
});

test("does not change its value when a callback-backed ActionOption is clicked", async () => {
  const user = userEvent.setup();
  const onActionClick = jest.fn();
  const onChange = jest.fn();

  render(
    <FilterableSelect
      label="filterable-select"
      onChange={onChange}
      value="amber"
    >
      <Option value="amber" text="Amber" />
      <ActionOption value="add" text="Add a colour" onClick={onActionClick} />
    </FilterableSelect>,
  );

  const input = screen.getByRole("combobox");
  await waitFor(() => expect(input).toHaveValue("Amber"));
  await user.click(input);
  await user.click(await screen.findByRole("option", { name: "Add a colour" }));

  expect(onActionClick).toHaveBeenCalledWith("add");
  expect(onChange).not.toHaveBeenCalled();
  expect(input).toHaveValue("Amber");
});

test("focuses and activates a callback-backed ActionOption without changing its controlled value", async () => {
  const user = userEvent.setup();
  const onActionClick = jest.fn();
  const onChange = jest.fn();

  render(
    <FilterableSelect label="Colours" onChange={onChange} value="amber">
      <Option id="amber" value="amber" text="Amber" />
      <ActionOption
        id="add"
        value="add"
        text="Add a colour"
        onClick={onActionClick}
      />
    </FilterableSelect>,
  );

  const input = screen.getByRole("combobox", { name: "Colours" });
  await waitFor(() => expect(input).toHaveValue("Amber"));
  await user.click(input);
  await user.keyboard("{ArrowDown}");

  expect(input).toHaveAttribute("aria-activedescendant", "add");
  expect(onChange).not.toHaveBeenCalled();

  await user.keyboard("{Enter}");

  expect(onActionClick).toHaveBeenCalledWith("add");
  expect(onChange).not.toHaveBeenCalled();
  expect(input).toHaveValue("Amber");
});

test("excludes callback-backed ActionOptions from controlled typing matches", async () => {
  const user = userEvent.setup();
  const onActionClick = jest.fn();
  const onChange = jest.fn();

  render(
    <FilterableSelect label="Colours" onChange={onChange} value="">
      <ActionOption value="add" text="Add a colour" onClick={onActionClick} />
      <Option value="address" text="Address" />
    </FilterableSelect>,
  );

  await user.type(screen.getByRole("combobox", { name: "Colours" }), "Add");

  expect(onChange).toHaveBeenLastCalledWith(
    expect.objectContaining({
      target: expect.objectContaining({ value: "address" }),
    }),
  );
  expect(onChange).not.toHaveBeenCalledWith(
    expect.objectContaining({
      target: expect.objectContaining({ value: "add" }),
    }),
  );
  expect(onActionClick).not.toHaveBeenCalled();
});

test("should close the list when the user presses `Escape` key", async () => {
  const user = userEvent.setup();
  render(
    <FilterableSelect
      openOnFocus
      label="filterable-select"
      onChange={() => {}}
      value=""
    >
      <Option value="opt1" text="green" />
    </FilterableSelect>,
  );
  act(() => {
    screen.getByRole("combobox").focus();
  });
  await user.keyboard("{ArrowDown}");
  await user.keyboard("{Escape}");

  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
});

test("should close the list when the user clicks outside the component", async () => {
  const user = userEvent.setup();
  render(
    <FilterableSelect label="filterable-select" onChange={() => {}} value="">
      <Option value="opt1" text="green" />
    </FilterableSelect>,
  );
  act(() => {
    screen.getByRole("combobox").focus();
  });
  await user.keyboard("{ArrowDown}");
  await user.click(document.body);

  expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
});

test("when a custom adaptive sidebar blur event is dispatched the list closes", async () => {
  const user = userEvent.setup();

  render(
    <FilterableSelect label="filterable-select" onChange={() => {}} value="">
      <Option value="opt1" text="green" />
    </FilterableSelect>,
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

test("should call the `onKeyDown` callback when the user presses a key and the input is focused", async () => {
  const onKeyDownFn = jest.fn();
  const user = userEvent.setup();
  render(
    <FilterableSelect
      label="filterable-select"
      onChange={() => {}}
      value=""
      onKeyDown={onKeyDownFn}
    >
      <Option value="opt1" text="green" />
    </FilterableSelect>,
  );
  act(() => {
    screen.getByRole("combobox").focus();
  });
  await user.keyboard("{ArrowDown}");

  expect(onKeyDownFn).toHaveBeenCalled();
});

describe("when the `listActionButton` is passed", () => {
  it("should render the element when the list is open", async () => {
    render(
      <FilterableSelect
        onListAction={() => {}}
        openOnFocus
        label="filterable-select"
        onChange={() => {}}
        value=""
        listActionButton={<button type="button">mock button</button>}
      >
        <Option value="opt1" text="green" />
      </FilterableSelect>,
    );
    act(() => {
      screen.getByRole("combobox").focus();
    });

    expect(
      await screen.findByRole("button", { name: "mock button" }),
    ).toBeVisible();
  });

  it("should call the `onListAction` callback when the element is clicked", async () => {
    const onListActionFn = jest.fn();
    const user = userEvent.setup();
    render(
      <FilterableSelect
        openOnFocus
        label="filterable-select"
        onChange={() => {}}
        value=""
        listActionButton={<button type="button">mock button</button>}
        onListAction={onListActionFn}
      >
        <Option value="opt1" text="green" />
      </FilterableSelect>,
    );
    act(() => {
      screen.getByRole("combobox").focus();
    });
    await user.click(
      await screen.findByRole("button", { name: "mock button" }),
    );

    expect(onListActionFn).toHaveBeenCalled();
  });

  it("should focus the element when the user presses the 'Tab' key when the input is focused", async () => {
    const user = userEvent.setup();
    render(
      <FilterableSelect
        openOnFocus
        onListAction={() => {}}
        label="filterable-select"
        onChange={() => {}}
        value=""
        listActionButton={<button type="button">mock button</button>}
      >
        <Option value="opt1" text="green" />
      </FilterableSelect>,
    );
    act(() => {
      screen.getByRole("combobox").focus();
    });
    await user.tab();

    expect(
      await screen.findByRole("button", { name: "mock button" }),
    ).toHaveFocus();
  });

  it("should call the `onListAction` callback when the element is focused and the user presses the 'Enter' key", async () => {
    const user = userEvent.setup();
    const onListActionFn = jest.fn();
    render(
      <FilterableSelect
        openOnFocus
        onListAction={onListActionFn}
        label="filterable-select"
        onChange={() => {}}
        value=""
        listActionButton={<button type="button">mock button</button>}
      >
        <Option value="opt1" text="green" />
      </FilterableSelect>,
    );
    act(() => {
      screen.getByRole("combobox").focus();
    });
    await user.tab();
    await user.keyboard("{Enter}");

    expect(onListActionFn).toHaveBeenCalled();
  });

  it("should call the `onListAction` callback when the element is focused and the user presses the 'Space' key", async () => {
    const user = userEvent.setup();
    const onListActionFn = jest.fn();
    render(
      <FilterableSelect
        openOnFocus
        onListAction={onListActionFn}
        label="filterable-select"
        onChange={() => {}}
        value=""
        listActionButton={<button type="button">mock button</button>}
      >
        <Option value="opt1" text="green" />
      </FilterableSelect>,
    );
    act(() => {
      screen.getByRole("combobox").focus();
    });
    await user.tab();
    await user.keyboard(" ");

    expect(onListActionFn).toHaveBeenCalled();
  });

  it("allows next focusable element to be focused, when 'Tab' is pressed while action button is focused", async () => {
    const user = userEvent.setup();
    render(
      <form>
        <FilterableSelect
          openOnFocus
          onListAction={() => {}}
          label="filterable-select"
          onChange={() => {}}
          value=""
          listActionButton={<button type="button">mock button</button>}
        >
          <Option value="opt1" text="green" />
        </FilterableSelect>
        <label htmlFor="address">
          Address
          <input id="address" type="text" />
        </label>
      </form>,
    );

    act(() => {
      screen.getByRole("combobox").focus();
    });
    await user.tab();
    await user.tab();

    expect(screen.getByLabelText("Address")).toHaveFocus();
  });
});

test("should set the `required` attribute on the input when the prop is passed", () => {
  render(
    <FilterableSelect
      label="filterable-select"
      onChange={() => {}}
      value=""
      required
    >
      <Option value="opt1" text="green" />
    </FilterableSelect>,
  );

  expect(screen.getByRole("combobox")).toBeRequired();
});

test("should not be call `onListScrollBottom` callback when an option is clicked", async () => {
  const onListScrollBottomFn = jest.fn();
  const user = userEvent.setup();
  render(
    <FilterableSelect
      onListScrollBottom={onListScrollBottomFn}
      openOnFocus
      label="filterable-select"
      onChange={() => {}}
      value=""
    >
      <Option value="opt1" text="green" />
    </FilterableSelect>,
  );
  act(() => {
    screen.getByRole("combobox").focus();
  });
  await user.click(await screen.findByRole("option", { name: "green" }));

  expect(onListScrollBottomFn).not.toHaveBeenCalled();
});

test("should apply the expected border radius styling to the list element", () => {
  render(
    <FilterableSelect
      openOnFocus
      label="filterable-select"
      onChange={() => {}}
      value=""
    >
      <Option value="opt1" text="green" />
    </FilterableSelect>,
  );
  act(() => {
    screen.getByRole("combobox").focus();
  });

  expect(screen.getByTestId("select-list-wrapper")).toHaveStyleRule(
    "border-radius",
    "var(--borderRadius050)",
  );
});

test("should apply the expected `maxWidth` styling when the prop is passed", () => {
  render(
    <FilterableSelect
      label="filterable-select"
      onChange={() => {}}
      value=""
      maxWidth="69%"
    >
      <Option value="opt1" text="green" />
    </FilterableSelect>,
  );

  expect(screen.getByTestId("input-wrapper")).toHaveStyle("max-width: 69%");
});

test("should apply the expected widths when the `maxWidth` prop is not passed", () => {
  render(
    <FilterableSelect label="filterable-select" onChange={() => {}} value="">
      <Option value="opt1" text="green" />
    </FilterableSelect>,
  );

  expect(screen.getByTestId("input-wrapper")).toHaveStyle("width: 100%");
  expect(screen.getByTestId("input-wrapper")).not.toHaveStyle(
    "max-width: 100%",
  );
});

test("should show all options when `disableDefaultFiltering` is true and the user types in the input", async () => {
  const user = userEvent.setup();
  render(
    <FilterableSelectWithState disableDefaultFiltering>
      <Option value="opt1" text="a" />
      <Option value="opt2" text="b" />
      <Option value="opt3" text="c" />
    </FilterableSelectWithState>,
  );
  await user.type(screen.getByRole("combobox"), "a");

  expect(await screen.findAllByRole("option")).toHaveLength(3);
});

test("should hide any non-matching options when `disableDefaultFiltering` is false and the user types in the input", async () => {
  const user = userEvent.setup();
  render(
    <FilterableSelectWithState disableDefaultFiltering={false}>
      <Option value="opt1" text="a" />
      <Option value="opt2" text="b" />
      <Option value="opt3" text="c" />
    </FilterableSelectWithState>,
  );
  await user.type(screen.getByRole("combobox"), "a");

  expect(await screen.findAllByRole("option")).toHaveLength(1);
});

test("should hide any non-matching options when `disableDefaultFiltering` is not set and the user types in the input", async () => {
  const user = userEvent.setup();
  render(
    <FilterableSelectWithState>
      <Option value="opt1" text="a" />
      <Option value="opt2" text="b" />
      <Option value="opt3" text="c" />
    </FilterableSelectWithState>,
  );
  await user.type(screen.getByRole("combobox"), "a");

  expect(await screen.findAllByRole("option")).toHaveLength(1);
});

test("should render OptionRow with data-element attribute set to option-row", async () => {
  const user = userEvent.setup();
  render(
    <FilterableSelect
      label="filterable-select"
      onChange={() => {}}
      value=""
      multiColumn
      tableHeader={
        <tr>
          <th>Name</th>
          <th>Surname</th>
        </tr>
      }
    >
      <OptionRow id="1" value="1" text="John Doe" data-element="option-row">
        <td>John</td>
        <td>Doe</td>
      </OptionRow>
    </FilterableSelect>,
  );

  await user.click(screen.getByRole("combobox"));
  const optionRow = await screen.findByRole("option");

  expect(optionRow).toHaveAttribute("data-element", "option-row");
});

describe("special character rendering", () => {
  [CHARACTERS.DIACRITICS, CHARACTERS.SPECIALCHARACTERS].forEach(
    (labelValue) => {
      test(`renders label with special characters: ${labelValue}`, () => {
        render(
          <FilterableSelect label={labelValue} onChange={() => {}} value="">
            <Option text="Amber" value="amber" />
          </FilterableSelect>,
        );

        expect(screen.getByText(labelValue)).toBeVisible();
      });
    },
  );

  [CHARACTERS.DIACRITICS, CHARACTERS.SPECIALCHARACTERS].forEach(
    (placeholderValue) => {
      test(`renders placeholder with special characters: ${placeholderValue}`, () => {
        render(
          <FilterableSelect
            label="Colour"
            onChange={() => {}}
            value=""
            placeholder={placeholderValue}
          >
            <Option text="Amber" value="amber" />
          </FilterableSelect>,
        );

        expect(screen.getByRole("combobox")).toHaveAttribute(
          "placeholder",
          placeholderValue,
        );
      });
    },
  );
});
