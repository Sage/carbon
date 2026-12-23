import React from "react";
import { ThemeProvider } from "styled-components";
import CarbonProvider from "../carbon-provider";
import baseTheme from "../../style/themes/base";
import { render, screen } from "@testing-library/react";
import {
  testStyledSystemSpacing,
  testStyledSystemColor,
  testStyledSystemLayout,
  testStyledSystemFlexBox,
  testStyledSystemGrid,
  testStyledSystemPosition,
} from "../../__spec_helper__/__internal__/test-utils";
import Logger from "../../__internal__/utils/logger";
import Box from "./box.component";

test("does not log a deprecation warning when Box uses a supported as prop", () => {
  const loggerSpy = jest.spyOn(Logger, "deprecate");

  render(
    <>
      <Box as="div" />
      <Box as="span" />
    </>,
  );

  expect(loggerSpy).not.toHaveBeenCalled();
  loggerSpy.mockRestore();
});

test("logs a deprecation warning only once when two Boxes use an unsupported as prop", () => {
  const loggerSpy = jest.spyOn(Logger, "deprecate");

  render(
    <>
      <Box as="section" />
      <Box as="section" />
    </>,
  );

  expect(loggerSpy).toHaveBeenCalledWith(
    "The value 'section' for the 'as' prop is deprecated and will soon be removed. Please use 'div' or 'span' instead.",
  );
  expect(loggerSpy).toHaveBeenCalledTimes(1);
  loggerSpy.mockRestore();
});

testStyledSystemSpacing(
  (props) => (
    <ThemeProvider theme={baseTheme}>
      <Box data-role="box" {...props} />
    </ThemeProvider>
  ),
  () => screen.getByTestId("box"),
);
testStyledSystemColor(
  (props) => <Box data-role="box" {...props} />,
  () => screen.getByTestId("box"),
);
testStyledSystemLayout(
  (props) => <Box data-role="box" {...props} />,
  () => screen.getByTestId("box"),
);
testStyledSystemFlexBox(
  (props) => <Box data-role="box" {...props} />,
  () => screen.getByTestId("box"),
);
testStyledSystemGrid(
  (props) => <Box data-role="box" {...props} />,
  () => screen.getByTestId("box"),
);
testStyledSystemPosition(
  (props) => (
    <ThemeProvider theme={baseTheme}>
      <Box data-role="box" {...props} />
    </ThemeProvider>
  ),
  () => screen.getByTestId("box"),
);

test("renders global-space aliases while retaining legacy numeric spacing", () => {
  render(
    <ThemeProvider theme={baseTheme}>
      <Box p="m" m={8} data-role="box" />
    </ThemeProvider>,
  );

  const box = screen.getByTestId("box");
  expect(box).toHaveStyleRule("padding", "var(--global-space-layout-m)");
  expect(box).toHaveStyleRule("margin", "var(--spacing800)");
});

test("preserves unitless declarations through the styled-components adapter", () => {
  render(<Box flexGrow={1} position="fixed" data-role="box" />);

  const box = screen.getByTestId("box");
  expect(box).toHaveStyleRule("flex-grow", "1");
  expect(box).toHaveStyleRule("z-index", "3");
});

test("converts nested responsive declarations through the styled-components adapter", () => {
  render(<Box minWidth={[1, 2]} data-role="box" />);

  const box = screen.getByTestId("box");
  expect(box).toHaveStyleRule("min-width", "1px");
  expect(box).toHaveStyleRule("min-width", "2px", {
    media: "screen and (min-width: 40em)",
  });
});

test("renders Box with 'break-word' overflowWrap style when overflowWrap prop is set to 'break-word'", () => {
  render(<Box overflowWrap="break-word" data-role="box" />);

  const box = screen.getByTestId("box");
  expect(box).toHaveStyle(`overflow-wrap: break-word`);
});

test("sets the styling for 'gap' when it is passed in as a prop", () => {
  render(<Box display="flex" gap="20px" data-role="box" />);

  const box = screen.getByTestId("box");
  expect(box).toHaveStyleRule("gap", "20px");
});

test("sets the styling for 'row-gap' when it is passed in as a prop", () => {
  render(<Box display="flex" rowGap="20px" data-role="box" />);

  const box = screen.getByTestId("box");
  expect(box).toHaveStyleRule("row-gap", "20px");
});

test("sets the styling for 'column-gap' when it is passed in as a prop", () => {
  render(<Box display="flex" columnGap="20px" data-role="box" />);

  const box = screen.getByTestId("box");
  expect(box).toHaveStyleRule("column-gap", "20px");
});

const gapContexts = [
  {
    name: "without a provider",
    expected: "var(--global-space-layout-2-xs,var(--spacing200))",
    wrap: (element: React.ReactElement) => element,
  },
  {
    name: "with an empty theme",
    expected: "var(--global-space-layout-2-xs,var(--spacing200))",
    wrap: (element: React.ReactElement) => (
      <ThemeProvider theme={{}}>{element}</ThemeProvider>
    ),
  },
  {
    name: "with CarbonProvider",
    expected: "var(--spacing200)",
    wrap: (element: React.ReactElement) => (
      <CarbonProvider>{element}</CarbonProvider>
    ),
  },
  {
    name: "with a consumer spacing scale",
    expected: "var(--spacing200)",
    wrap: (element: React.ReactElement) => (
      <ThemeProvider theme={{ space: [0, "111px", "999px"] }}>
        {element}
      </ThemeProvider>
    ),
  },
  {
    name: "with a partial theme",
    expected: "var(--spacing200)",
    wrap: (element: React.ReactElement) => (
      <ThemeProvider theme={{ colors: { brand: "red" } }}>
        {element}
      </ThemeProvider>
    ),
  },
];

describe.each(gapContexts)("gap tokens $name", ({ wrap, expected }) => {
  test.each([
    ["gap", "gap"],
    ["columnGap", "column-gap"],
    ["rowGap", "row-gap"],
  ] as const)("%s uses the appropriate tokens", (prop, cssProperty) => {
    render(wrap(<Box display="flex" data-role="box" {...{ [prop]: 2 }} />));

    expect(screen.getByTestId("box")).toHaveStyleRule(cssProperty, expected);
  });
});

test("applies all numeric gap props without a theme provider", () => {
  render(
    <Box display="grid" gap={1} columnGap={2} rowGap={3} data-role="box" />,
  );

  const box = screen.getByTestId("box");
  expect(box).toHaveStyleRule(
    "gap",
    "var(--global-space-layout-3-xs,var(--spacing100))",
  );
  expect(box).toHaveStyleRule(
    "column-gap",
    "var(--global-space-layout-2-xs,var(--spacing200))",
  );
  expect(box).toHaveStyleRule(
    "row-gap",
    "var(--global-space-layout-xs,var(--spacing300))",
  );
});

test("consumer spacing overrides padding while gaps use legacy tokens", () => {
  render(
    <ThemeProvider theme={{ space: [0, "111px", "999px"] }}>
      <Box display="flex" data-role="box" p={2} gap={2} />
    </ThemeProvider>,
  );

  const box = screen.getByTestId("box");
  expect(box).toHaveStyleRule("padding", "999px");
  expect(box).toHaveStyleRule("gap", "var(--spacing200)");
});

test("an empty provider selects new spacing", () => {
  render(
    <ThemeProvider theme={{}}>
      <Box data-role="box" p={2} />
    </ThemeProvider>,
  );
  expect(screen.getByTestId("box")).toHaveStyleRule(
    "padding",
    "var(--global-space-layout-2-xs,var(--spacing200))",
  );
});

test.each([
  [
    "no provider",
    undefined,
    "var(--global-space-layout-2-xs,var(--spacing200))",
  ],
  ["empty theme", {}, "var(--global-space-layout-2-xs,var(--spacing200))"],
  ["Carbon theme", baseTheme, "var(--spacing200)"],
  ["custom scale", { space: [0, 4, "12px"] }, "12px"],
  ["partial theme", { colors: { brand: "red" } }, "8px"],
] as const)("numeric spacing with %s", (_name, theme, expected) => {
  const box = <Box data-role="box" p={2} />;
  render(theme ? <ThemeProvider theme={theme}>{box}</ThemeProvider> : box);
  expect(screen.getByTestId("box")).toHaveStyleRule("padding", expected);
});

test("overrides the styling for 'display' when `hidden` is passed in as a prop", () => {
  render(<Box display="flex" data-role="box" hidden />);

  const box = screen.getByTestId("box");
  expect(box).toHaveStyle(`display: none`);
});

[false, undefined].forEach((hidden) => {
  test(`uses the provided styling for 'display' when 'hidden' is omitted as a prop via value, "${hidden}"`, () => {
    render(<Box display="flex" data-role="box" hidden={hidden} />);

    const box = screen.getByTestId("box");
    expect(box).toHaveStyle(`display: flex`);
  });
});

it("applies the boxShadow styling correctly when a design token is passed in", () => {
  render(<Box boxShadow="boxShadow100" data-role="box" />);

  const box = screen.getByTestId("box");
  expect(box).toHaveStyleRule("box-shadow", "var(--boxShadow100)");
});

it("applies the scroll styling when scrollVariant is passed in", () => {
  render(<Box scrollVariant="dark" data-role="box" />);

  const box = screen.getByTestId("box");
  expect(box).toHaveStyleRule("scrollbar-color", "#b3b3b3 #4d4d4d");
  expect(box).toHaveStyleRule("width", "8px", {
    modifier: "::-webkit-scrollbar",
  });
  expect(box).toHaveStyleRule("background-color", "#4d4d4d", {
    modifier: "::-webkit-scrollbar-track",
  });
  expect(box).toHaveStyleRule("background-color", "#b3b3b3", {
    modifier: "::-webkit-scrollbar-thumb",
  });
});

it("applies box sizing when boxSizing is passed in", () => {
  render(<Box boxSizing="border-box" data-role="box" />);

  expect(screen.getByTestId("box")).toHaveStyle({
    boxSizing: "border-box",
  });
});

test("sets the correct border radius when `borderRadius` is passed with multiple border radius values", () => {
  render(
    <Box
      borderRadius="borderRadius200 borderRadius200 borderRadius100 borderRadius100"
      data-role="box"
    />,
  );

  const box = screen.getByTestId("box");
  expect(box).toHaveStyle({
    borderRadius:
      "var(--borderRadius200) var(--borderRadius200) var(--borderRadius100) var(--borderRadius100)",
  });
});

it("applies the correct styling from the cssProps", () => {
  render(
    <Box
      width="100px"
      height="100px"
      opacity="25%"
      color="yellow"
      data-role="box"
    />,
  );

  const box = screen.getByTestId("box");
  expect(box).toHaveStyle({
    width: "100px",
    height: "100px",
    opacity: "25%",
    color: "rgb(255, 255, 0)",
  });
});

it("applies the correct styling from the cssProps, when the width and height are numeric", () => {
  render(<Box width={100} height={100} data-role="box" />);

  const box = screen.getByTestId("box");
  expect(box).toHaveStyle({
    width: "100px",
    height: "100px",
  });
});

it("applies the correct styling from the cssProps, when the width and height are percentage", () => {
  render(<Box width={0.5} height={0.5} data-role="box" />);

  const box = screen.getByTestId("box");
  expect(box).toHaveStyle({
    width: "50%",
    height: "50%",
  });
});

describe("ARIA attributes", () => {
  describe("aria-hidden", () => {
    test("visible element renders with the 'aria-hidden' attribute and correct value when 'true' is passed", () => {
      render(<Box aria-hidden="true" data-role="box" />);

      const box = screen.getByTestId("box");
      expect(box).toHaveAttribute("aria-hidden", "true");
    });

    test("visible element renders with the 'aria-hidden' attribute and correct value when 'false' is passed", () => {
      render(<Box aria-hidden="false" data-role="box" />);

      const box = screen.getByTestId("box");
      expect(box).toHaveAttribute("aria-hidden", "false");
    });

    test("visible element renders without the 'aria-hidden' attribute if not passed", () => {
      render(<Box data-role="box" />);

      const box = screen.getByTestId("box");
      expect(box).not.toHaveAttribute("aria-hidden");
    });
  });

  describe("aria-live", () => {
    test("visible element renders with the 'aria-live' attribute and correct value when 'off' is passed", () => {
      render(<Box aria-live="off" data-role="box" />);

      const box = screen.getByTestId("box");
      expect(box).toHaveAttribute("aria-live", "off");
    });

    test("visible element renders with the 'aria-live' attribute and correct value when 'assertive' is passed", () => {
      render(<Box aria-live="assertive" data-role="box" />);

      const box = screen.getByTestId("box");
      expect(box).toHaveAttribute("aria-live", "assertive");
    });

    test("visible element renders with the 'aria-live' attribute and correct value when 'polite' is passed", () => {
      render(<Box aria-live="polite" data-role="box" />);

      const box = screen.getByTestId("box");
      expect(box).toHaveAttribute("aria-live", "polite");
    });

    test("visible element renders without the 'aria-live' attribute if not passed", () => {
      render(<Box data-role="box" />);

      const box = screen.getByTestId("box");
      expect(box).not.toHaveAttribute("aria-live");
    });
  });

  describe("aria-atomic", () => {
    test("visible element renders with the 'aria-atomic' attribute and correct value when 'true' is passed", () => {
      render(<Box aria-atomic="true" data-role="box" />);

      const box = screen.getByTestId("box");
      expect(box).toHaveAttribute("aria-atomic", "true");
    });

    test("visible element renders with the 'aria-atomic' attribute and correct value when 'false' is passed", () => {
      render(<Box aria-atomic="false" data-role="box" />);

      const box = screen.getByTestId("box");
      expect(box).toHaveAttribute("aria-atomic", "false");
    });

    test("visible element renders without the 'aria-atomic' attribute if not passed", () => {
      render(<Box data-role="box" />);

      const box = screen.getByTestId("box");
      expect(box).not.toHaveAttribute("aria-atomic");
    });
  });
});
