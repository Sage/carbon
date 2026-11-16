import React, { useState } from "react";
import {
  render,
  screen,
  within,
  act,
  waitFor,
  fireEvent,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { enGB as enGBLocale } from "date-fns/locale/en-GB";
import { de as deLocale } from "date-fns/locale/de";
import { es as esLocale } from "date-fns/locale/es";
import { enCA as enCALocale } from "date-fns/locale/en-CA";
import { enZA as enZALocale } from "date-fns/locale/en-ZA";
import { fr as frLocale } from "date-fns/locale/fr";
import { frCA as frCALocale } from "date-fns/locale/fr-CA";
import { enUS as enUSLocale } from "date-fns/locale/en-US";

import { testStyledSystemMargin } from "../../__spec_helper__/__internal__/test-utils";

import DateInput, { DateChangeEvent } from "./date.component";
import I18nProvider from "../i18n-provider";

const LegacyDateInput = React.forwardRef<
  HTMLInputElement,
  React.ComponentProps<typeof DateInput>
>((props, ref) => <DateInput variant="legacy" ref={ref} {...props} />);

const ariaLabels = {
  nextMonthButton: () => "foo",
  previousMonthButton: () => "foo",
  chooseMonth: () => "Choose the month",
  chooseYear: () => "Choose the year",
  closeButton: () => "Close",
};

test("renders the typical variant by default", () => {
  render(<DateInput onChange={() => {}} value="" />);

  expect(screen.getByRole("button", { name: "Open calendar" })).toBeVisible();
  expect(screen.getByTestId("input-icon-toggle")).toBeVisible();
});

test("renders the legacy variant with a mouse-only calendar icon", () => {
  render(<DateInput variant="legacy" onChange={() => {}} value="" />);

  expect(screen.getByTestId("input-icon-toggle")).toBeVisible();
  expect(
    screen.queryByRole("button", { name: "Open calendar" }),
  ).not.toBeInTheDocument();
  expect(screen.getByTestId("input-icon-toggle")).toHaveAttribute(
    "aria-hidden",
    "true",
  );
});

test.each([
  ["disabled", { disabled: true }],
  ["read-only", { readOnly: true }],
])("does not open the legacy picker when %s", async (_, stateProps) => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onClick = jest.fn();

  render(
    <LegacyDateInput
      {...stateProps}
      onChange={() => {}}
      onClick={onClick}
      value=""
    />,
  );

  await user.click(screen.getByTestId("input-icon-toggle"));

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  expect(onClick).not.toHaveBeenCalled();
});

test("associates the legacy label with the date input", () => {
  render(
    <LegacyDateInput
      label="Legacy date"
      name="legacy-date"
      onChange={() => {}}
      value=""
    />,
  );

  expect(screen.getByLabelText("Legacy date")).toBe(
    screen.getByRole("textbox", { name: "Legacy date" }),
  );
});

testStyledSystemMargin(
  (props) => <LegacyDateInput onChange={() => {}} value="" {...props} />,
  () => screen.getAllByRole("presentation")[0],
);

const VALID_INPUT_STRINGS = [
  "040419",
  "04042019",
  "04 04 19",
  "04 04 2019",
  "04.04.19",
  "04.04.2019",
  "04-04-19",
  "04-04-2019",
  "04/04/19",
  "04/04/2019",
];

type OnChangeEventValues = (value: {
  formattedValue: string;
  rawValue: string | null;
}) => void;

const MockComponent = ({
  onChange,
  pickerProps,
  allowEmptyValue,
  initialValue,
}: {
  onChange?: OnChangeEventValues;
  pickerProps?: React.ComponentProps<typeof DateInput>["pickerProps"];
  allowEmptyValue?: boolean;
  initialValue: string;
}) => {
  const [value, setValue] = useState(initialValue);
  return (
    <LegacyDateInput
      label="label"
      onChange={(ev: DateChangeEvent) => {
        setValue(ev.target.value.formattedValue);
        onChange?.(ev.target.value);
      }}
      value={value}
      allowEmptyValue={allowEmptyValue}
      pickerProps={pickerProps}
    />
  );
};

// temporarily running timers on every spec as we have issues
// around how slow the tests that open the calendar are.
// FE-6724 raised to investigate and implement a better solution
beforeAll(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.runOnlyPendingTimers();
});

afterAll(() => {
  jest.useRealTimers();
});

test("should accept ref as an object and pass it to the input", () => {
  const ref = { current: null };
  render(
    <LegacyDateInput label="label" ref={ref} onChange={() => {}} value="" />,
  );

  expect(ref.current).toBe(screen.getByRole("textbox"));
});

test("should accept ref as a callback and pass it to the input", () => {
  const ref = jest.fn();
  render(
    <LegacyDateInput label="label" ref={ref} onChange={() => {}} value="" />,
  );

  expect(ref).toHaveBeenCalledWith(screen.getByRole("textbox"));
});

test("should set ref to empty after unmount", () => {
  const ref = { current: null };
  const { unmount } = render(
    <LegacyDateInput label="label" ref={ref} onChange={() => {}} value="" />,
  );
  unmount();

  expect(ref.current).toBe(null);
});

test("should render with provided data- attributes", () => {
  render(
    <LegacyDateInput
      data-element="bar"
      data-role="baz"
      onChange={() => {}}
      value=""
    />,
  );

  expect(screen.getByTestId("baz")).toHaveAttribute("data-element", "bar");
});

test("should render with the input focused and picker visible when `autoFocus` is true", () => {
  render(
    <LegacyDateInput label="label" autoFocus onChange={() => {}} value="" />,
  );

  expect(screen.getByRole("textbox")).toHaveFocus();
});

test("should not render with the input focused or the picker visible when `autoFocus` is false", () => {
  render(
    <LegacyDateInput
      label="label"
      autoFocus={false}
      onChange={() => {}}
      value=""
    />,
  );

  expect(screen.getByRole("textbox")).not.toHaveFocus();
  expect(screen.queryByRole("grid")).not.toBeInTheDocument();
});

test("should open the picker and call the `onFocus` callback if one passed when the input is focused by the user", () => {
  const onFocus = jest.fn();
  render(
    <LegacyDateInput
      label="label"
      onChange={() => {}}
      value=""
      onFocus={onFocus}
    />,
  );
  const input = screen.getByRole("textbox");
  act(() => {
    input.focus();
  });

  expect(onFocus).toHaveBeenCalled();
});

test("should open the picker and call the `onClick` and `onFocus` callbacks if passed when the user clicks on the input", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onFocus = jest.fn();
  const onClick = jest.fn();
  render(
    <LegacyDateInput
      label="label"
      onChange={() => {}}
      value=""
      onFocus={onFocus}
      onClick={onClick}
    />,
  );
  const input = screen.getByRole("textbox");
  await user.click(input);

  expect(onFocus).toHaveBeenCalled();

  const calendarIcon = screen.getByTestId("input-icon-toggle");
  await user.click(calendarIcon);

  expect(screen.getByRole("grid")).toBeVisible();

  expect(onClick).toHaveBeenCalled();
});

test("should open the picker and call the `onClick` callback if passed when the user clicks on the input icon", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onClick = jest.fn();
  render(
    <LegacyDateInput
      label="label"
      onChange={() => {}}
      value=""
      onClick={onClick}
    />,
  );
  const icon = screen.getByTestId("input-icon-toggle");
  await user.click(icon);

  expect(screen.getByRole("grid")).toBeVisible();
  expect(onClick).toHaveBeenCalled();
});

test("picker closes when input icon is double clicked", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(<LegacyDateInput label="label" onChange={() => {}} value="" />);

  const icon = screen.getByTestId("input-icon-toggle");
  await user.dblClick(icon);

  await waitFor(() =>
    expect(screen.queryByRole("grid")).not.toBeInTheDocument(),
  );
});

test.each([
  ["typical", "disabled", { disabled: true }],
  ["typical", "readOnly", { readOnly: true }],
  ["legacy", "disabled", { disabled: true }],
  ["legacy", "readOnly", { readOnly: true }],
] as const)(
  "closes an open %s picker when `%s` is set",
  async (variant, _, stateProps) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const { rerender } = render(
      <DateInput
        variant={variant}
        label="label"
        onChange={() => {}}
        value=""
      />,
    );

    await user.click(screen.getByTestId("input-icon-toggle"));
    expect(screen.getByRole("grid")).toBeVisible();

    rerender(
      <DateInput
        variant={variant}
        label="label"
        onChange={() => {}}
        value=""
        {...stateProps}
      />,
    );

    expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  },
);

test("picker does not close when input icon is double clicked", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(<LegacyDateInput label="label" onChange={() => {}} value="" />);

  const calendarIcon = screen.getByTestId("input-icon-toggle");
  await user.click(calendarIcon);

  expect(screen.getByRole("grid")).toBeVisible();

  await user.dblClick(screen.getByRole("textbox"));

  expect(screen.getByRole("grid")).toBeVisible();
});

test("should not trigger a focus event when the user clicks on the input and `disabled` prop is set", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onFocus = jest.fn();
  render(
    <LegacyDateInput
      label="label"
      onChange={() => {}}
      value=""
      disabled
      onFocus={onFocus}
    />,
  );
  const input = screen.getByRole("textbox");
  await user.click(input);

  expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  expect(onFocus).not.toHaveBeenCalled();
});

test("should not trigger a focus event when the user clicks on the input and `readOnly` prop is set", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onFocus = jest.fn();
  render(
    <LegacyDateInput
      label="label"
      onChange={() => {}}
      value=""
      readOnly
      onFocus={onFocus}
    />,
  );
  const input = screen.getByRole("textbox");
  await user.click(input);

  expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  expect(onFocus).not.toHaveBeenCalled();
});

test("should call `onBlur` and `onChange` callbacks when the user clicks away from the input and the value is a valid format", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onBlur = jest.fn();
  const onChange = jest.fn();
  render(
    <LegacyDateInput
      label="label"
      onChange={onChange}
      onBlur={onBlur}
      value="010122"
    />,
  );
  const input = screen.getByRole("textbox");
  await user.click(input);
  await user.click(document.body);

  expect(onBlur).toHaveBeenCalled();
  expect(onChange).toHaveBeenCalled();
});

test("should call `onBlur` but not `onChange` callbacks when the user clicks away from the input and the value is not a valid format", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onBlur = jest.fn();
  const onChange = jest.fn();
  render(
    <LegacyDateInput
      label="label"
      onChange={onChange}
      onBlur={onBlur}
      value="foo"
    />,
  );
  const input = screen.getByRole("textbox");
  await user.click(input);
  await user.click(document.body);

  expect(onBlur).toHaveBeenCalled();
  expect(onChange).not.toHaveBeenCalled();
});

test("should call `onBlur` but not `onChange` callbacks when the user clicks away from the input and the value has not been updated since initial render", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onBlur = jest.fn();
  const onChange = jest.fn();
  render(
    <LegacyDateInput
      label="label"
      onChange={onChange}
      onBlur={onBlur}
      value="2022-01-01"
    />,
  );
  const input = screen.getByRole("textbox");
  await user.click(input);
  await user.click(document.body);

  expect(onBlur).toHaveBeenCalled();
  expect(onChange).not.toHaveBeenCalled();
});

test("should not call `onBlur` or `onChange` callbacks when user clicks away from the input and the `readOnly` prop is set", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onBlur = jest.fn();
  const onChange = jest.fn();
  render(
    <LegacyDateInput
      label="label"
      onChange={onChange}
      onBlur={onBlur}
      value=""
      readOnly
    />,
  );
  const input = screen.getByRole("textbox");
  await user.click(input);
  await user.click(document.body);

  expect(onBlur).not.toHaveBeenCalled();
  expect(onChange).not.toHaveBeenCalled();
});

test("should call `onBlur` when opening the picker moves focus from the input to the calendar", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onBlur = jest.fn();
  render(
    <LegacyDateInput
      label="label"
      onChange={() => {}}
      onBlur={onBlur}
      value=""
    />,
  );
  const input = screen.getByRole("textbox");
  const icon = screen.getByTestId("input-icon-toggle");
  await user.click(input);
  await user.click(icon);

  expect(onBlur).toHaveBeenCalledTimes(1);
});

test("should call `onChange` callback with expected values when user clicks away from the input and the value has a year with two digits between '69' and '99'", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onChange = jest.fn();
  render(<MockComponent onChange={onChange} initialValue="" />);
  const input = screen.getByRole("textbox");
  await user.click(input);
  await user.type(input, "12.12.69");
  await user.click(document.body);

  expect(onChange).toHaveBeenCalledWith({
    formattedValue: "12/12/1969",
    rawValue: "1969-12-12",
  });
  expect(screen.getByRole("textbox")).toHaveValue("12/12/1969");
});

test("should call `onChange` callback with expected values when user clicks away from the input and the value has a year with two digits not between '69' and '99'", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onChange = jest.fn();
  render(<MockComponent onChange={onChange} initialValue="" />);
  const input = screen.getByRole("textbox");
  await user.click(input);
  await user.type(input, "12.12.20");
  await user.click(document.body);

  expect(onChange).toHaveBeenCalledWith({
    formattedValue: "12/12/2020",
    rawValue: "2020-12-12",
  });
  expect(screen.getByRole("textbox")).toHaveValue("12/12/2020");
});

test("should call `onChange` callback with expected values when user clicks away from the input and the value has a year of '00'", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onChange = jest.fn();
  render(<MockComponent onChange={onChange} initialValue="" />);
  const input = screen.getByRole("textbox");
  await user.click(input);
  await user.type(input, "12.12.00");
  await user.click(document.body);

  expect(onChange).toHaveBeenCalledWith({
    formattedValue: "12/12/2000",
    rawValue: "2000-12-12",
  });
  expect(screen.getByRole("textbox")).toHaveValue("12/12/2000");
});

test("should call `onChange` callback when user clears the input and clicks away with `allowEmptyValue` prop set", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onChange = jest.fn();
  render(
    <MockComponent
      onChange={onChange}
      initialValue="04/04/2019"
      allowEmptyValue
    />,
  );
  const input = screen.getByRole("textbox");
  await user.click(input);
  await user.clear(input);
  await user.click(document.body);

  expect(onChange).toHaveBeenCalledWith({
    formattedValue: "",
    rawValue: "",
  });
  expect(screen.getByRole("textbox")).toHaveValue("");
});

test("should not close the picker or call `onChange` when the user clicks inside of the picker but not on a day element", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onChange = jest.fn();
  const onBlur = jest.fn();
  render(
    <LegacyDateInput onChange={onChange} onBlur={onBlur} value="04/04/2019" />,
  );

  const calendarIcon = screen.getByTestId("input-icon-toggle");
  await user.click(calendarIcon);

  const picker = screen.getByRole("grid");
  await user.click(picker);

  expect(picker).toBeVisible();
  expect(onChange).not.toHaveBeenCalled();
  expect(onBlur).toHaveBeenCalledTimes(1);
});

test("should not close the picker or call the `onChange` and `onBlur` callbacks when the user clicks on a disabled day", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onChange = jest.fn();
  const onDayClick = jest.fn();
  render(
    <LegacyDateInput
      onChange={onChange}
      value="04/04/2019"
      minDate="2019-04-04"
      maxDate="2019-05-31"
      pickerProps={{ onDayClick }}
    />,
  );
  const calendarIcon = screen.getByTestId("input-icon-toggle");
  await user.click(calendarIcon);

  await user.click(
    screen.getByRole("button", { name: "Wednesday, 3 April 2019" }),
  );

  expect(screen.queryByRole("grid")).toBeVisible();
  expect(onChange).not.toHaveBeenCalled();
  expect(onDayClick).not.toHaveBeenCalled();
  expect(screen.getByRole("textbox")).toHaveValue("04/04/2019");
});

test("combines pickerProps.disabled with minDate and maxDate in a DateInput", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <LegacyDateInput
      onChange={() => {}}
      value="04/04/2019"
      minDate="2019-04-04"
      maxDate="2019-05-31"
      pickerProps={{ disabled: new Date(2019, 3, 5) }}
    />,
  );

  await user.click(screen.getByTestId("input-icon-toggle"));

  expect(
    screen.getByRole("button", { name: "Wednesday, 3 April 2019" }),
  ).toBeDisabled();
  expect(
    screen.getByRole("button", { name: "Friday, 5 April 2019" }),
  ).toBeDisabled();
  expect(
    screen.getByRole("button", { name: /Thursday, 4 April 2019/ }),
  ).toBeEnabled();
});

test("should close the open picker when the user presses the 'Escape' key and focus is within the picker", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(<LegacyDateInput onChange={() => {}} value="" />);

  const calendarIcon = screen.getByTestId("input-icon-toggle");
  await user.click(calendarIcon);

  act(() => {
    within(screen.getByRole("grid")).getAllByRole("button")[0].focus();
  });
  await user.keyboard("{Escape}");

  expect(screen.queryByRole("grid")).not.toBeInTheDocument();
});

test("should call `onKeyDown` callback when the user types and the input is focused", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onKeyDown = jest.fn();
  render(
    <LegacyDateInput onChange={() => {}} value="" onKeyDown={onKeyDown} />,
  );
  const input = screen.getByRole("textbox");
  await user.click(input);
  await user.type(input, "12");

  expect(onKeyDown).toHaveBeenCalledTimes(2);
});

test.each([true, false])(
  "should keep the picker open and focus the close button with `disablePortal` set to %s",
  async (disablePortal) => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <LegacyDateInput
        onChange={() => {}}
        value=""
        disablePortal={disablePortal}
      />,
    );

    const calendarIcon = screen.getByTestId("input-icon-toggle");
    await user.click(calendarIcon);
    await user.tab();

    expect(screen.getByRole("grid")).toBeVisible();
    expect(screen.getByRole("button", { name: "Close" })).toHaveFocus();
  },
);

test("should render month and year navigation selects", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(<LegacyDateInput onChange={() => {}} value="" />);
  await user.click(screen.getByTestId("input-icon-toggle"));

  expect(
    screen.getByRole("combobox", { name: "Choose the month" }),
  ).toBeVisible();
  expect(
    screen.getByRole("combobox", { name: "Choose the year" }),
  ).toBeVisible();
});

test("should narrow the year navigation select options via yearRangeOffset", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <LegacyDateInput
      onChange={() => {}}
      value="15/06/2025"
      yearRangeOffset={1}
    />,
  );
  await user.click(screen.getByTestId("input-icon-toggle"));

  const yearSelect = screen.getByRole("combobox", {
    name: "Choose the year",
  }) as HTMLSelectElement;
  const optionValues = Array.from(yearSelect.options).map(
    (option) => option.value,
  );

  expect(optionValues).toEqual(["2024", "2025", "2026"]);
});

test("should update a legacy input only after selecting a date, not when navigating by month or year", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onChange = jest.fn();
  render(<MockComponent initialValue="15/01/2025" onChange={onChange} />);

  const input = screen.getByRole("textbox");
  await user.click(screen.getByTestId("input-icon-toggle"));

  fireEvent.change(screen.getByRole("combobox", { name: "Choose the month" }), {
    target: { value: "1" },
  });
  fireEvent.change(screen.getByRole("combobox", { name: "Choose the year" }), {
    target: { value: "2026" },
  });

  expect(input).toHaveValue("15/01/2025");
  expect(onChange).not.toHaveBeenCalled();

  await user.click(
    screen.getByRole("button", { name: "Sunday, 15 February 2026" }),
  );

  expect(input).toHaveValue("15/02/2026");
  expect(onChange).toHaveBeenCalledTimes(1);
});

test("should close the picker, update the value and refocus the input element when the user clicks a day element", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(<MockComponent initialValue="04/04/2019" />);
  const input = screen.getByRole("textbox");
  const calendarIcon = screen.getByTestId("input-icon-toggle");
  await user.click(calendarIcon);

  const dayButton = screen.getByRole("button", {
    name: "Thursday, 11 April 2019",
  });
  await user.click(dayButton);

  expect(screen.queryByRole("grid")).not.toBeInTheDocument();
  await waitFor(() => {
    expect(input).toHaveFocus();
  });
  expect(input).toHaveValue("11/04/2019");
});

test("allows pickerProps.onDayClick to replace built-in selection and closing", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onDayClick = jest.fn();
  const onChange = jest.fn();
  render(
    <MockComponent
      initialValue="04/04/2019"
      onChange={onChange}
      pickerProps={{ onDayClick }}
    />,
  );

  await user.click(screen.getByTestId("input-icon-toggle"));
  const dayButton = screen.getByRole("button", {
    name: "Thursday, 11 April 2019",
  });
  await user.click(dayButton);

  expect(screen.getByRole("grid")).toBeVisible();
  expect(screen.getByRole("textbox")).toHaveValue("04/04/2019");
  expect(onChange).not.toHaveBeenCalled();
  expect(onDayClick).toHaveBeenCalledTimes(1);
  const [day, modifiers, event] = onDayClick.mock.calls[0];
  expect(day).toEqual(new Date(2019, 3, 11));
  expect(modifiers).toEqual(expect.any(Object));
  expect(event.type).toBe("click");
  expect(event.target).toBe(dayButton);
});

test("should render the input with the expected required attribute when the `required` prop is true", () => {
  render(
    <LegacyDateInput label="label" onChange={() => {}} value="" required />,
  );
  const input = screen.getByRole("textbox");

  expect(input).toBeRequired();
});

test("should render the picker as a descendant of the main presentation element when `disablePortal` is true", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <LegacyDateInput
      label="label"
      onChange={() => {}}
      value=""
      disablePortal
    />,
  );

  const calendarIcon = screen.getByTestId("input-icon-toggle");
  await user.click(calendarIcon);

  expect(
    within(screen.getAllByRole("presentation")[0]).getByRole("grid"),
  ).toBeVisible();
});

test("should not render the picker as a descendant of the main presentation element when `disablePortal` is false", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  render(
    <LegacyDateInput
      label="label"
      onChange={() => {}}
      value=""
      disablePortal={false}
    />,
  );

  const calendarIcon = screen.getByTestId("input-icon-toggle");
  await user.click(calendarIcon);

  expect(
    within(screen.getAllByRole("presentation")[0]).queryByRole("grid"),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("grid")).toBeVisible();
});

describe("when the `locale` is undefined", () => {
  test("should render with the input value matching 'en-GB' expected format when initial `value` is ISO format`", () => {
    render(
      <I18nProvider>
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("05/04/2019");
  });

  test("should update the input value to match 'en-GB' expected format when initial `value` has a different valid format and the input is blurred", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <I18nProvider>
        <MockComponent initialValue="04 04 2019" />
      </I18nProvider>,
    );
    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.tab();

    expect(input).toHaveValue("04/04/2019");
  });

  test.each(VALID_INPUT_STRINGS)(
    "should update the input value to match expected 'en-GB' format when the user types '%s' and the input is blurred",
    async (inputString) => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(
        <I18nProvider>
          <MockComponent initialValue="" />
        </I18nProvider>,
      );
      const input = screen.getByRole("textbox");
      await user.click(input);
      await user.type(input, inputString);
      await user.tab();

      expect(input).toHaveValue("04/04/2019");
    },
  );
});

describe("when the `locale` is 'en-GB''", () => {
  test("should render with the input value matching expected format when initial `value` is ISO format", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "en-GB",
          date: { ariaLabels, dateFnsLocale: () => enGBLocale },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("05/04/2019");
  });

  test("should update the input value to match the expected format when initial `value` has a different valid format and the input is blurred", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <I18nProvider
        locale={{
          locale: () => "en-GB",
          date: { ariaLabels, dateFnsLocale: () => enGBLocale },
        }}
      >
        <MockComponent initialValue="04 04 2019" />
      </I18nProvider>,
    );
    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.tab();

    expect(input).toHaveValue("04/04/2019");
  });

  test.each(VALID_INPUT_STRINGS)(
    "should update the input value to match the expected format when the user types '%s' and the input is blurred",
    async (inputString) => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(
        <I18nProvider
          locale={{
            locale: () => "en-GB",
            date: { ariaLabels, dateFnsLocale: () => enGBLocale },
          }}
        >
          <MockComponent initialValue="" />
        </I18nProvider>,
      );
      const input = screen.getByRole("textbox");
      await user.click(input);
      await user.type(input, inputString);
      await user.tab();

      expect(input).toHaveValue("04/04/2019");
    },
  );

  test("should render with the input value matching the expected format when `dateFormatOverride` is set", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "en-GB",
          date: {
            ariaLabels,
            dateFnsLocale: () => enGBLocale,
            dateFormatOverride: "y-m-ddd",
          },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("2019-0-005");
  });

  test("should call onChange with expected values when `dateFormatOverride` is set", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onChange = jest.fn();
    render(
      <I18nProvider
        locale={{
          locale: () => "en-GB",
          date: {
            ariaLabels,
            dateFnsLocale: () => enGBLocale,
            dateFormatOverride: "MM/dd/yyyy",
          },
        }}
      >
        <MockComponent onChange={onChange} initialValue="" />
      </I18nProvider>,
    );

    const input = screen.getByRole("textbox");

    await user.click(input);
    await user.type(input, "3/16/2019");
    await user.click(document.body);

    expect(input).toHaveValue("03/16/2019");
    expect(onChange).toHaveBeenCalledWith({
      formattedValue: "03/16/2019",
      rawValue: "2019-03-16",
    });
  });
});

describe("when the `locale` is 'de-DE'", () => {
  test("should render with the input value matching expected format when initial `value` is ISO format", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "de-DE",
          date: { ariaLabels, dateFnsLocale: () => deLocale },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("05.04.2019");
  });

  test("should update the input value to match the expected format when initial `value` has a different valid format and the input is blurred", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <I18nProvider
        locale={{
          locale: () => "de-DE",
          date: { ariaLabels, dateFnsLocale: () => deLocale },
        }}
      >
        <MockComponent initialValue="04 04 2019" />
      </I18nProvider>,
    );
    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.tab();

    expect(input).toHaveValue("04.04.2019");
  });

  test.each(VALID_INPUT_STRINGS)(
    "should update the input value to match the expected format when the user types '%s' and the input is blurred",
    async (inputString) => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(
        <I18nProvider
          locale={{
            locale: () => "de-DE",
            date: { ariaLabels, dateFnsLocale: () => deLocale },
          }}
        >
          <MockComponent initialValue="" />
        </I18nProvider>,
      );
      const input = screen.getByRole("textbox");
      await user.click(input);
      await user.type(input, inputString);
      await user.tab();

      expect(input).toHaveValue("04.04.2019");
    },
  );

  test("should render with the input value matching the expected format when `dateFormatOverride` is set", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "de-DE",
          date: {
            ariaLabels,
            dateFnsLocale: () => deLocale,
            dateFormatOverride: "y-m-ddd",
          },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("2019-0-005");
  });

  test("should call onChange with expected values when `dateFormatOverride` is set", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onChange = jest.fn();
    render(
      <I18nProvider
        locale={{
          locale: () => "de-DE",
          date: {
            ariaLabels,
            dateFnsLocale: () => deLocale,
            dateFormatOverride: "MM/dd/yyyy",
          },
        }}
      >
        <MockComponent onChange={onChange} initialValue="" />
      </I18nProvider>,
    );

    const input = screen.getByRole("textbox");

    await user.click(input);
    await user.type(input, "3/16/2019");
    await user.click(document.body);

    expect(input).toHaveValue("03/16/2019");
    expect(onChange).toHaveBeenCalledWith({
      formattedValue: "03/16/2019",
      rawValue: "2019-03-16",
    });
  });
});

describe("when the `locale` is 'es'", () => {
  test("should render with the input value matching expected format when initial `value` is ISO format", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "es",
          date: { ariaLabels, dateFnsLocale: () => esLocale },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("05/04/2019");
  });

  test("should update the input value to match the expected format when initial `value` has a different valid format and the input is blurred", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <I18nProvider
        locale={{
          locale: () => "es",
          date: { ariaLabels, dateFnsLocale: () => esLocale },
        }}
      >
        <MockComponent initialValue="04 04 2019" />
      </I18nProvider>,
    );
    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.tab();

    expect(input).toHaveValue("04/04/2019");
  });

  test.each(VALID_INPUT_STRINGS)(
    "should update the input value to match the expected format when the user types '%s' and the input is blurred",
    async (inputString) => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(
        <I18nProvider
          locale={{
            locale: () => "es",
            date: { ariaLabels, dateFnsLocale: () => esLocale },
          }}
        >
          <MockComponent initialValue="" />
        </I18nProvider>,
      );
      const input = screen.getByRole("textbox");
      await user.click(input);
      await user.type(input, inputString);
      await user.tab();

      expect(input).toHaveValue("04/04/2019");
    },
  );

  test("should render with the input value matching the expected format when `dateFormatOverride` is set", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "es",
          date: {
            ariaLabels,
            dateFnsLocale: () => esLocale,
            dateFormatOverride: "y-m-ddd",
          },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("2019-0-005");
  });

  test("should call onChange with expected values when `dateFormatOverride` is set", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onChange = jest.fn();
    render(
      <I18nProvider
        locale={{
          locale: () => "es",
          date: {
            ariaLabels,
            dateFnsLocale: () => esLocale,
            dateFormatOverride: "MM-dd-yyyy",
          },
        }}
      >
        <MockComponent onChange={onChange} initialValue="" />
      </I18nProvider>,
    );

    const input = screen.getByRole("textbox");

    await user.click(input);
    await user.type(input, "3-16-2019");
    await user.click(document.body);

    expect(input).toHaveValue("03-16-2019");
    expect(onChange).toHaveBeenCalledWith({
      formattedValue: "03-16-2019",
      rawValue: "2019-03-16",
    });
  });
});

describe("when the `locale` is 'en-ZA'", () => {
  test("should render with the input value matching expected format when initial `value` is ISO format", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "en-ZA",
          date: { ariaLabels, dateFnsLocale: () => enZALocale },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("05/04/2019");
  });

  test("should update the input value to match the expected format when initial `value` has a different valid format and the input is blurred", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <I18nProvider
        locale={{
          locale: () => "en-ZA",
          date: { ariaLabels, dateFnsLocale: () => enZALocale },
        }}
      >
        <MockComponent initialValue="04 04 2019" />
      </I18nProvider>,
    );
    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.tab();

    expect(input).toHaveValue("04/04/2019");
  });

  test.each(VALID_INPUT_STRINGS)(
    "should update the input value to match the expected format when the user types '%s' and the input is blurred",
    async (inputString) => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(
        <I18nProvider
          locale={{
            locale: () => "en-ZA",
            date: { ariaLabels, dateFnsLocale: () => enZALocale },
          }}
        >
          <MockComponent initialValue="" />
        </I18nProvider>,
      );
      const input = screen.getByRole("textbox");
      await user.click(input);
      await user.type(input, inputString);
      await user.tab();

      expect(input).toHaveValue("04/04/2019");
    },
  );

  test("should render with the input value matching the expected format when `dateFormatOverride` is set", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "en-ZA",
          date: {
            ariaLabels,
            dateFnsLocale: () => enZALocale,
            dateFormatOverride: "y-m-ddd",
          },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("2019-0-005");
  });

  test("should call onChange with expected values when `dateFormatOverride` is set", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onChange = jest.fn();
    render(
      <I18nProvider
        locale={{
          locale: () => "en-ZA",
          date: {
            ariaLabels,
            dateFnsLocale: () => enZALocale,
            dateFormatOverride: "MM-dd-yyyy",
          },
        }}
      >
        <MockComponent onChange={onChange} initialValue="" />
      </I18nProvider>,
    );

    const input = screen.getByRole("textbox");

    await user.click(input);
    await user.type(input, "3-16-2019");
    await user.click(document.body);

    expect(input).toHaveValue("03-16-2019");
    expect(onChange).toHaveBeenCalledWith({
      formattedValue: "03-16-2019",
      rawValue: "2019-03-16",
    });
  });
});

describe("when the `locale` is 'fr-FR'", () => {
  test("should render with the input value matching expected format when initial `value` is ISO format", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "fr-FR",
          date: { ariaLabels, dateFnsLocale: () => frLocale },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("05/04/2019");
  });

  test("should update the input value to match the expected format when initial `value` has a different valid format and the input is blurred", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <I18nProvider
        locale={{
          locale: () => "fr-FR",
          date: { ariaLabels, dateFnsLocale: () => frLocale },
        }}
      >
        <MockComponent initialValue="04 04 2019" />
      </I18nProvider>,
    );
    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.tab();

    expect(input).toHaveValue("04/04/2019");
  });

  test.each(VALID_INPUT_STRINGS)(
    "should update the input value to match the expected format when the user types '%s' and the input is blurred",
    async (inputString) => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(
        <I18nProvider
          locale={{
            locale: () => "fr-FR",
            date: { ariaLabels, dateFnsLocale: () => frLocale },
          }}
        >
          <MockComponent initialValue="" />
        </I18nProvider>,
      );
      const input = screen.getByRole("textbox");
      await user.click(input);
      await user.type(input, inputString);
      await user.tab();

      expect(input).toHaveValue("04/04/2019");
    },
  );

  test("should render with the input value matching the expected format when `dateFormatOverride` is set", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "fr-FR",
          date: {
            ariaLabels,
            dateFnsLocale: () => frLocale,
            dateFormatOverride: "y-m-ddd",
          },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("2019-0-005");
  });

  test("should call onChange with expected values when `dateFormatOverride` is set", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onChange = jest.fn();
    render(
      <I18nProvider
        locale={{
          locale: () => "fr-FR",
          date: {
            ariaLabels,
            dateFnsLocale: () => frLocale,
            dateFormatOverride: "MM-dd-yyyy",
          },
        }}
      >
        <MockComponent onChange={onChange} initialValue="" />
      </I18nProvider>,
    );

    const input = screen.getByRole("textbox");

    await user.click(input);
    await user.type(input, "3-16-2019");
    await user.click(document.body);

    expect(input).toHaveValue("03-16-2019");
    expect(onChange).toHaveBeenCalledWith({
      formattedValue: "03-16-2019",
      rawValue: "2019-03-16",
    });
  });
});

describe("when the `locale` is 'fr-CA'", () => {
  test("should render with the input value matching expected format when initial `value` is ISO format", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "fr-CA",
          date: { ariaLabels, dateFnsLocale: () => frCALocale },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("05/04/2019");
  });

  test("should update the input value to match the expected format when initial `value` has a different valid format and the input is blurred", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <I18nProvider
        locale={{
          locale: () => "fr-CA",
          date: { ariaLabels, dateFnsLocale: () => frCALocale },
        }}
      >
        <MockComponent initialValue="04 04 2019" />
      </I18nProvider>,
    );
    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.tab();

    expect(input).toHaveValue("04/04/2019");
  });

  test.each(VALID_INPUT_STRINGS)(
    "should update the input value to match the expected format when the user types '%s' and the input is blurred",
    async (inputString) => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(
        <I18nProvider
          locale={{
            locale: () => "fr-CA",
            date: { ariaLabels, dateFnsLocale: () => frCALocale },
          }}
        >
          <MockComponent initialValue="" />
        </I18nProvider>,
      );
      const input = screen.getByRole("textbox");
      await user.click(input);
      await user.type(input, inputString);
      await user.tab();

      expect(input).toHaveValue("04/04/2019");
    },
  );

  test("should render with the input value matching the expected format when `dateFormatOverride` is set", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "fr-CA",
          date: {
            ariaLabels,
            dateFnsLocale: () => frCALocale,
            dateFormatOverride: "y-m-ddd",
          },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("2019-0-005");
  });

  test("should call onChange with expected values when `dateFormatOverride` is set", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onChange = jest.fn();
    render(
      <I18nProvider
        locale={{
          locale: () => "fr-CA",
          date: {
            ariaLabels,
            dateFnsLocale: () => frCALocale,
            dateFormatOverride: "MM-dd-yyyy",
          },
        }}
      >
        <MockComponent onChange={onChange} initialValue="" />
      </I18nProvider>,
    );

    const input = screen.getByRole("textbox");

    await user.click(input);
    await user.type(input, "3-16-2019");
    await user.click(document.body);

    expect(input).toHaveValue("03-16-2019");
    expect(onChange).toHaveBeenCalledWith({
      formattedValue: "03-16-2019",
      rawValue: "2019-03-16",
    });
  });
});

describe("when the `locale` is 'en-CA'", () => {
  test("should render with the input value matching expected format when initial `value` is ISO format", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "en-CA",
          date: { ariaLabels, dateFnsLocale: () => enCALocale },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("04/05/2019");
  });

  test("should update the input value to match the expected format when initial `value` has a different valid format and the input is blurred", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <I18nProvider
        locale={{
          locale: () => "en-CA",
          date: { ariaLabels, dateFnsLocale: () => enCALocale },
        }}
      >
        <MockComponent initialValue="04 04 2019" />
      </I18nProvider>,
    );
    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.tab();

    expect(input).toHaveValue("04/04/2019");
  });

  test.each(VALID_INPUT_STRINGS)(
    "should update the input value to match the expected format when the user types '%s' and the input is blurred",
    async (inputString) => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(
        <I18nProvider
          locale={{
            locale: () => "en-CA",
            date: { ariaLabels, dateFnsLocale: () => enCALocale },
          }}
        >
          <MockComponent initialValue="" />
        </I18nProvider>,
      );
      const input = screen.getByRole("textbox");
      await user.click(input);
      await user.type(input, inputString);
      await user.tab();

      expect(input).toHaveValue("04/04/2019");
    },
  );

  test("should render with the input value matching the expected format when `dateFormatOverride` is set", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "en-CA",
          date: {
            ariaLabels,
            dateFnsLocale: () => enCALocale,
            dateFormatOverride: "y-m-ddd",
          },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("2019-0-005");
  });

  test("should call onChange with expected values when `dateFormatOverride` is set", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onChange = jest.fn();
    render(
      <I18nProvider
        locale={{
          locale: () => "en-CA",
          date: {
            ariaLabels,
            dateFnsLocale: () => enCALocale,
            dateFormatOverride: "MM-dd-yyyy",
          },
        }}
      >
        <MockComponent onChange={onChange} initialValue="" />
      </I18nProvider>,
    );

    const input = screen.getByRole("textbox");

    await user.click(input);
    await user.type(input, "3-16-2019");
    await user.click(document.body);

    expect(input).toHaveValue("03-16-2019");
    expect(onChange).toHaveBeenCalledWith({
      formattedValue: "03-16-2019",
      rawValue: "2019-03-16",
    });
  });
});

describe("when the `locale` is 'en-US'", () => {
  test("should render with the input value matching expected format when initial `value` is ISO format", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "en-US",
          date: { ariaLabels, dateFnsLocale: () => enUSLocale },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("04/05/2019");
  });

  test("should update the input value to match the expected format when initial `value` has a different valid format and the input is blurred", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    render(
      <I18nProvider
        locale={{
          locale: () => "en-US",
          date: { ariaLabels, dateFnsLocale: () => enUSLocale },
        }}
      >
        <MockComponent initialValue="04/04/2019" />
      </I18nProvider>,
    );
    const input = screen.getByRole("textbox");
    await user.click(input);
    await user.tab();

    expect(input).toHaveValue("04/04/2019");
  });

  test.each(VALID_INPUT_STRINGS)(
    "should update the input value to match the expected format when the user types '%s' and the input is blurred",
    async (inputString) => {
      const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
      render(
        <I18nProvider
          locale={{
            locale: () => "en-US",
            date: { ariaLabels, dateFnsLocale: () => enUSLocale },
          }}
        >
          <MockComponent initialValue="" />
        </I18nProvider>,
      );
      const input = screen.getByRole("textbox");
      await user.click(input);
      await user.type(input, inputString);
      await user.tab();

      expect(input).toHaveValue("04/04/2019");
    },
  );

  test("should render with the input value matching the expected format when `dateFormatOverride` is set", () => {
    render(
      <I18nProvider
        locale={{
          locale: () => "en-US",
          date: {
            ariaLabels,
            dateFnsLocale: () => enUSLocale,
            dateFormatOverride: "y-m-ddd",
          },
        }}
      >
        <LegacyDateInput onChange={() => {}} value="2019-04-05" />
      </I18nProvider>,
    );

    expect(screen.getByRole("textbox")).toHaveValue("2019-0-005");
  });

  test("should call onChange with expected values when `dateFormatOverride` is set", async () => {
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
    const onChange = jest.fn();
    render(
      <I18nProvider
        locale={{
          locale: () => "en-US",
          date: {
            ariaLabels,
            dateFnsLocale: () => enUSLocale,
            dateFormatOverride: "dd/MM/yyyy",
          },
        }}
      >
        <MockComponent onChange={onChange} initialValue="" />
      </I18nProvider>,
    );

    const input = screen.getByRole("textbox");

    await user.click(input);
    await user.type(input, "16/3/2019");
    await user.click(document.body);

    expect(input).toHaveValue("16/03/2019");
    expect(onChange).toHaveBeenCalledWith({
      formattedValue: "16/03/2019",
      rawValue: "2019-03-16",
    });
  });
});

test("should update the input value and call `onChange` with expected parameters when the user types a string with a valid leap year and the input is blurred", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onChange = jest.fn();
  render(<MockComponent onChange={onChange} initialValue="" />);
  const input = screen.getByRole("textbox");
  await user.click(input);
  await user.type(input, "29/02/2012");
  await user.tab();

  expect(input).toHaveValue("29/02/2012");
  expect(onChange).toHaveBeenCalledWith({
    formattedValue: "29/02/2012",
    rawValue: "2012-02-29",
  });
});

test("should call `onChange` with expected parameters but not update the input value when the user types a string with an invalid leap year and the input is blurred", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onChange = jest.fn();
  render(<MockComponent onChange={onChange} initialValue="" />);
  const input = screen.getByRole("textbox");
  await user.click(input);
  await user.type(input, "29.02.2013");
  await user.tab();

  expect(input).toHaveValue("29.02.2013");
  expect(onChange).toHaveBeenCalledWith({
    formattedValue: "29.02.2013",
    rawValue: null,
  });
});

test("should call `onChange` with expected parameters but not update the input value when the user types an invalid string and the input is blurred", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onChange = jest.fn();
  render(<MockComponent onChange={onChange} initialValue="" />);
  const input = screen.getByRole("textbox");
  await user.click(input);
  await user.type(input, "04.04/2019");
  await user.tab();

  expect(input).toHaveValue("04.04/2019");
  expect(onChange).toHaveBeenCalledWith({
    formattedValue: "04.04/2019",
    rawValue: null,
  });
});

test("should render the validation message when an `error` is passed a string value and the user hovers the mouse over the input", () => {
  render(
    <LegacyDateInput
      label="label"
      onChange={() => {}}
      value=""
      error="error message"
    />,
  );
  const input = screen.getByRole("textbox");

  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(screen.getByText("error message")).toBeInTheDocument();
});

test("should not render the validation message when `error` is passed a boolean value", () => {
  render(<LegacyDateInput label="label" onChange={() => {}} value="" error />);
  const input = screen.getByRole("textbox");

  expect(input).toHaveAttribute("aria-invalid", "true");
  expect(screen.queryByText("error message")).not.toBeInTheDocument();
});

test("should render the validation message when an `warning` is passed a string value and the user hovers the mouse over the input", () => {
  render(
    <LegacyDateInput
      label="label"
      onChange={() => {}}
      value=""
      warning="warning message"
    />,
  );
  const input = screen.getByRole("textbox");

  expect(input).toHaveAttribute("aria-invalid", "false");
  expect(screen.getByText("warning message")).toBeInTheDocument();
});

test("should not render the validation message when `warning` is passed a boolean value", () => {
  render(
    <LegacyDateInput label="label" onChange={() => {}} value="" warning />,
  );
  const input = screen.getByRole("textbox");

  expect(input).toHaveAttribute("aria-invalid", "false");
  expect(screen.queryByText("warning message")).not.toBeInTheDocument();
});

test("should call `onPickerOpen` callback when the user opens the DatePicker and `onPickerClose` callback when the user closes the DatePicker", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onPickerOpen = jest.fn();
  const onPickerClose = jest.fn();
  render(
    <LegacyDateInput
      label="label"
      onChange={() => {}}
      onPickerOpen={onPickerOpen}
      onPickerClose={onPickerClose}
      value="010122"
    />,
  );

  const calendarIcon = screen.getByTestId("input-icon-toggle");
  await user.click(calendarIcon);
  expect(onPickerOpen).toHaveBeenCalled();

  await user.click(document.body);
  expect(onPickerClose).toHaveBeenCalled();
});

test("should close the legacy DatePicker with its close button and return focus to the input", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onPickerClose = jest.fn();
  render(
    <LegacyDateInput
      label="label"
      onChange={() => {}}
      onPickerClose={onPickerClose}
      value="010122"
    />,
  );

  const input = screen.getByRole("textbox", { name: "label" });
  await user.click(screen.getByTestId("input-icon-toggle"));
  await user.click(screen.getByRole("button", { name: "Close" }));

  expect(
    screen.queryByRole("button", { name: "Close" }),
  ).not.toBeInTheDocument();
  expect(input).toHaveFocus();
  expect(onPickerClose).toHaveBeenCalledTimes(1);
});

test("should select the correct date when the locale is overridden and a date is typed into the input", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onChange = jest.fn();

  render(
    <I18nProvider
      locale={{
        locale: () => "de-DE",
        date: {
          ariaLabels,
          dateFnsLocale: () => deLocale,
          dateFormatOverride: "dd/MM/yyyy",
        },
      }}
    >
      <LegacyDateInput onChange={onChange} value="2019-04-05" />
    </I18nProvider>,
  );
  const input = screen.getByRole("textbox");

  await user.type(input, "05/04");
  const calendarIcon = screen.getByTestId("input-icon-toggle");
  await user.click(calendarIcon);

  expect(
    screen.getByRole("combobox", { name: "Choose the month" }),
  ).toHaveValue("3");
  expect(screen.getByRole("combobox", { name: "Choose the year" })).toHaveValue(
    "2019",
  );
});

// coverage
test("should correctly focus when disablePortal is false and Tab is used to navigate", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onFocus = jest.fn();
  const onClick = jest.fn();
  render(
    <LegacyDateInput
      label="label"
      onChange={() => {}}
      value="2019-04-04"
      onFocus={onFocus}
      onClick={onClick}
      disablePortal={false}
    />,
  );
  const calendarIcon = screen.getByTestId("input-icon-toggle");
  await user.click(calendarIcon);

  expect(screen.getByRole("grid")).toBeVisible();
  await user.tab();
  await user.tab();
  await user.tab();
  await user.tab();

  expect(
    screen.getByRole("button", {
      name: "Thursday, 4 April 2019, selected",
    }),
  ).toHaveFocus();
});

// Coverage
test("should fire the onPickerClose callback when the input has focus and shift-tab is pressed", async () => {
  const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime });
  const onChange = jest.fn();
  const onPickerClose = jest.fn();

  render(
    <LegacyDateInput
      onChange={onChange}
      value="2019-04-05"
      onPickerClose={onPickerClose}
    />,
  );
  const input = screen.getByRole("textbox");

  const calendarIcon = screen.getByTestId("input-icon-toggle");
  await user.click(calendarIcon);
  await user.click(input);

  await user.tab({ shift: true });
  expect(onPickerClose).toHaveBeenCalled();
});
