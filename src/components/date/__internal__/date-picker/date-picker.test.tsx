import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { enGB as enGBDateLocale } from "date-fns/locale/en-GB";
import { enUS as enUSDateLocale } from "date-fns/locale/en-US";
import { de } from "date-fns/locale/de";

import * as floatingUi from "@floating-ui/dom";
import Logger from "../../../../__internal__/utils/logger";
import deDE from "../../../../locales/de-de";
import I18nProvider from "../../../i18n-provider";
import DatePicker from "./date-picker.component";
import type { DatePickerProps } from "./date-picker.types";

const DatePickerWithInput = (
  props: Omit<DatePickerProps, "inputContainer">,
) => {
  const [container, setContainer] = React.useState<HTMLDivElement | null>(null);

  return (
    <>
      <div ref={setContainer}>
        <input aria-label="Date" />
      </div>
      <DatePicker {...props} inputContainer={container} />
    </>
  );
};

test("logs the disablePortal deprecation warning once", () => {
  const loggerSpy = jest
    .spyOn(Logger, "deprecate")
    .mockImplementation(() => {});

  render(
    <>
      <DatePickerWithInput onRequestPickerClose={() => {}} open disablePortal />
      <DatePickerWithInput onRequestPickerClose={() => {}} open disablePortal />
    </>,
  );

  expect(loggerSpy).toHaveBeenCalledWith(
    "`disablePortal` is deprecated in DateInput and DateRange, and support will soon be removed.",
  );
  expect(loggerSpy).toHaveBeenCalledTimes(1);
  loggerSpy.mockRestore();
});

test("renders localized weekday headers", () => {
  render(
    <I18nProvider locale={deDE}>
      <DatePickerWithInput
        onRequestPickerClose={() => {}}
        open
        selectedDate={new Date(2019, 3, 4)}
      />
    </I18nProvider>,
  );

  expect(screen.getByText("So", { selector: "span" })).toBeVisible();
  expect(screen.getByText("Sonntag")).toBeInTheDocument();
});

test("uses the active locale for range date button names", () => {
  render(
    <I18nProvider locale={deDE}>
      <DatePickerWithInput
        mode="range"
        onRequestPickerClose={() => {}}
        open
        selectedRange={{
          from: new Date(2019, 3, 4),
          to: new Date(2019, 3, 4),
        }}
      />
    </I18nProvider>,
  );

  expect(
    screen.getByRole("button", { name: /Donnerstag, 4\. April 2019/ }),
  ).toBeInTheDocument();
});

test("uses the active locale for single-date button names", () => {
  render(
    <I18nProvider locale={deDE}>
      <DatePickerWithInput
        onRequestPickerClose={() => {}}
        open
        selectedDate={new Date(2019, 3, 4)}
      />
    </I18nProvider>,
  );

  expect(
    screen.getByRole("button", { name: /Donnerstag, 4\. April 2019/ }),
  ).toBeInTheDocument();
});

test("uses a picker-provided locale for date labels and week start", () => {
  render(
    <I18nProvider locale={deDE}>
      <DatePickerWithInput
        onRequestPickerClose={() => {}}
        open
        selectedDate={new Date(2019, 3, 4)}
        dayPickerProps={{
          locale: enUSDateLocale,
        }}
      />
    </I18nProvider>,
  );

  expect(
    screen.getByRole("button", { name: /Thursday, April 4th, 2019/ }),
  ).toBeInTheDocument();
  // Day Picker hides the weekday row from assistive technology. Check its
  // localized content and ordering separately from the accessible date labels.
  expect(
    screen.getAllByRole("columnheader", { hidden: true })[0],
  ).toHaveTextContent("Sunday");
  expect(screen.getByRole("option", { name: "January" })).toBeInTheDocument();
});

test("uses a picker-provided locale for month options and weekday headers", () => {
  render(
    <DatePickerWithInput
      onRequestPickerClose={() => {}}
      open
      selectedDate={new Date(2019, 3, 4)}
      dayPickerProps={{ locale: de }}
    />,
  );

  expect(screen.getByRole("option", { name: "Januar" })).toBeInTheDocument();
  expect(screen.getByText("Mo", { selector: "span" })).toBeVisible();
  expect(
    screen.getAllByRole("columnheader", { hidden: true })[0],
  ).toHaveTextContent("Montag");
  expect(
    screen.getByRole("button", { name: /Donnerstag, 4\. April 2019/ }),
  ).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
});

test("uses the en-GB provider locale for range day names by default", () => {
  render(
    <DatePickerWithInput
      mode="range"
      onRequestPickerClose={() => {}}
      open
      selectedRange={{
        from: new Date(2019, 6, 4),
        to: new Date(2019, 6, 4),
      }}
    />,
  );

  expect(
    screen.getByRole("button", { name: /Thursday, 4 July 2019/ }),
  ).toBeInTheDocument();
});

test("uses the en-GB provider locale for single-date names by default", () => {
  render(
    <DatePickerWithInput
      onRequestPickerClose={() => {}}
      open
      selectedDate={new Date(2019, 6, 4)}
    />,
  );

  expect(
    screen.getByRole("button", { name: /Thursday, 4 July 2019/ }),
  ).toBeInTheDocument();
});

test("does not render when closed", () => {
  render(<DatePickerWithInput onRequestPickerClose={() => {}} open={false} />);

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("renders month and year selects instead of navigation buttons", () => {
  render(<DatePickerWithInput onRequestPickerClose={() => {}} open />);

  expect(
    screen.getByRole("combobox", { name: "Choose the month" }),
  ).toBeVisible();
  expect(
    screen.getByRole("combobox", { name: "Choose the year" }),
  ).toBeVisible();
  expect(
    screen.queryByRole("button", { name: "Previous month" }),
  ).not.toBeInTheDocument();
  expect(
    screen.queryByRole("button", { name: "Next month" }),
  ).not.toBeInTheDocument();
});

test("renders the calendar dialog with a static aria-label from locale", () => {
  render(<DatePickerWithInput onRequestPickerClose={() => {}} open />);

  expect(screen.getByRole("dialog")).toHaveAttribute(
    "aria-label",
    "Choose a date",
  );
});

test("names the calendar dialog by `ariaLabelledBy` instead of the locale in range mode", () => {
  render(
    <>
      <span id="field-label">Start date</span>
      <DatePickerWithInput
        onRequestPickerClose={() => {}}
        open
        ariaLabelledBy="field-label"
      />
    </>,
  );

  const dialog = screen.getByRole("dialog", { name: "Start date" });
  expect(dialog).not.toHaveAttribute("aria-label");
});

test("describes the calendar dialog with keyboard instructions from locale", () => {
  render(<DatePickerWithInput onRequestPickerClose={() => {}} open />);

  const dialog = screen.getByRole("dialog");
  const description = screen.getByText(
    "Use the arrow keys to move between dates and press Enter or Space to select a date.",
  );

  expect(dialog).toHaveAccessibleDescription(
    "Use the arrow keys to move between dates and press Enter or Space to select a date.",
  );
  expect(dialog).toContainElement(description);
  expect(description).toHaveAttribute(
    "id",
    dialog.getAttribute("aria-describedby"),
  );
});

test("describes the calendar dialog with a locale override", () => {
  render(
    <I18nProvider
      locale={{
        date: {
          dateFnsLocale: () => enGBDateLocale,
          ariaLabels: {
            previousMonthButton: () => "Previous month",
            nextMonthButton: () => "Next month",
            openCalendarDescription: () => "Custom instructions",
          },
        },
      }}
    >
      <DatePickerWithInput onRequestPickerClose={() => {}} open />
    </I18nProvider>,
  );

  expect(screen.getByRole("dialog")).toHaveAccessibleDescription(
    "Custom instructions",
  );
});

test("renders a Close button that closes the picker and refocuses the input", async () => {
  const user = userEvent.setup();
  const onRequestPickerClose = jest.fn();
  render(
    <DatePickerWithInput onRequestPickerClose={onRequestPickerClose} open />,
  );

  await user.click(screen.getByRole("button", { name: "Close" }));

  expect(onRequestPickerClose).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("textbox", { name: "Date" })).toHaveFocus();
});

test("disables dates outside the configured range", () => {
  render(
    <DatePickerWithInput
      onRequestPickerClose={() => {}}
      open
      selectedDate={new Date(2019, 3, 4)}
      minDate="2019-04-04"
      maxDate="2019-04-30"
    />,
  );

  expect(
    screen.getByRole("button", { name: "Wednesday, 3 April 2019" }),
  ).toBeDisabled();
  expect(
    screen.getByRole("button", {
      name: "Thursday, 4 April 2019, selected",
    }),
  ).toBeEnabled();
});

test("allows navigating to, and viewing, a month outside minDate/maxDate via the selectors", async () => {
  const user = userEvent.setup();
  render(
    <DatePickerWithInput
      onRequestPickerClose={() => {}}
      open
      selectedDate={new Date(2024, 5, 15)}
      minDate="2024-06-10"
      maxDate="2024-06-20"
    />,
  );

  await user.selectOptions(
    screen.getByRole("combobox", { name: "Choose the year" }),
    "2025",
  );

  expect(screen.getByRole("combobox", { name: "Choose the year" })).toHaveValue(
    "2025",
  );
  expect(
    screen.getByRole("button", { name: "Monday, 30 June 2025" }),
  ).toBeDisabled();
});

test("supports a custom yearRangeOffset to narrow the year selector options", () => {
  render(
    <DatePickerWithInput
      onRequestPickerClose={() => {}}
      open
      selectedDate={new Date(2025, 5, 15)}
      yearRangeOffset={1}
    />,
  );

  const yearSelect = screen.getByRole("combobox", {
    name: "Choose the year",
  }) as HTMLSelectElement;
  const optionValues = Array.from(yearSelect.options).map(
    (option) => option.value,
  );

  expect(optionValues).toEqual(["2024", "2025", "2026"]);
});

test("positions against the input container when mounted already open", async () => {
  const computePositionSpy = jest.spyOn(floatingUi, "computePosition");

  try {
    render(
      <DatePickerWithInput
        onRequestPickerClose={() => {}}
        open
        disablePortal
      />,
    );

    await waitFor(() => expect(computePositionSpy).toHaveBeenCalled());

    const [reference] = computePositionSpy.mock.calls[0];
    expect(reference).toContainElement(screen.getByLabelText("Date"));
  } finally {
    computePositionSpy.mockRestore();
  }
});
