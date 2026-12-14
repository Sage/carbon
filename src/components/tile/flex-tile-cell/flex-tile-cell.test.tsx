import React from "react";
import { ThemeProvider } from "styled-components";
import { render, screen } from "@testing-library/react";
import baseTheme from "../../../style/themes/base";
import FlexTileCell from "./flex-tile-cell.component";
import {
  testStyledSystemFlexBox,
  testStyledSystemPadding,
  testStyledSystemMargin,
} from "../../../__spec_helper__/__internal__/test-utils";
import FlexTileDivider from "../flex-tile-divider";

describe("FlexTileCell", () => {
  testStyledSystemMargin(
    (props) => (
      <ThemeProvider theme={baseTheme}>
        <FlexTileCell {...props}>Test</FlexTileCell>
      </ThemeProvider>
    ),
    () => screen.getByText("Test"),
  );
  testStyledSystemPadding(
    (props) => (
      <ThemeProvider theme={baseTheme}>
        <FlexTileCell {...props}>Test</FlexTileCell>
      </ThemeProvider>
    ),
    () => screen.getByText("Test"),
  );
  testStyledSystemFlexBox(
    (props) => <FlexTileCell {...props}>Test</FlexTileCell>,
    () => screen.getByText("Test"),
  );

  it("uses new spacing tokens without a theme provider", () => {
    render(
      <FlexTileCell p={2} m={1}>
        Test
      </FlexTileCell>,
    );

    const cell = screen.getByText("Test");
    expect(cell).toHaveStyleRule(
      "padding",
      "var(--global-space-layout-2-xs,var(--spacing200))",
    );
    expect(cell).toHaveStyleRule(
      "margin",
      "var(--global-space-layout-3-xs,var(--spacing100))",
    );
  });

  it("does not render when falsy children are passed", () => {
    render(<FlexTileCell data-role="flex-tile-cell">{null}</FlexTileCell>);

    expect(screen.queryByTestId("flex-tile-cell")).not.toBeInTheDocument();
  });

  it("renders when children are passed", () => {
    render(<FlexTileCell>Cell Content</FlexTileCell>);

    expect(screen.getByText("Cell Content")).toBeVisible();
  });

  it("has proper data attributes applied", () => {
    render(
      <FlexTileCell data-element="foo" data-role="bar">
        <FlexTileDivider />
        Cell Content
      </FlexTileCell>,
    );
    const element = screen.getByText("Cell Content");
    expect(element).toHaveAttribute("data-component", "flex-tile-cell");
    expect(element).toHaveAttribute("data-element", "foo");
    expect(element).toHaveAttribute("data-role", "bar");
  });
});
