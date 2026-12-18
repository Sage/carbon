import React from "react";
import { ThemeProvider } from "styled-components";
import baseTheme from "../../../style/themes/base";
import { render, screen } from "@testing-library/react";
import TileContent from "./tile-content.component";
import Tile from "../tile.component";
import {
  testStyledSystemHeight,
  testStyledSystemSpacing,
  testStyledSystemWidth,
} from "../../../__spec_helper__/__internal__/test-utils";

testStyledSystemSpacing(
  (props) => (
    <ThemeProvider theme={baseTheme}>
      <Tile>
        <TileContent data-role="tile-content" {...props}>
          Test
        </TileContent>
      </Tile>
    </ThemeProvider>
  ),
  () => screen.getByTestId("tile-content"),
);
test("uses new spacing tokens without a theme", () => {
  render(
    <Tile>
      <TileContent p={2} m={2}>
        Test
      </TileContent>
    </Tile>,
  );
  expect(screen.getByText("Test")).toHaveStyleRule(
    "padding",
    "var(--global-space-layout-2-xs,var(--spacing200))",
  );
  expect(screen.getByText("Test")).toHaveStyleRule(
    "margin",
    "var(--global-space-layout-2-xs,var(--spacing200))",
  );
});
testStyledSystemWidth(
  (props) => (
    <Tile>
      <TileContent data-role="tile-content" {...props}>
        Test
      </TileContent>
    </Tile>
  ),
  () => screen.getByTestId("tile-content"),
);
testStyledSystemHeight(
  (props) => (
    <Tile>
      <TileContent data-role="tile-content" {...props}>
        Test
      </TileContent>
    </Tile>
  ),
  () => screen.getByTestId("tile-content"),
);

test("does not render when no children are passed", () => {
  render(
    <Tile>
      <TileContent data-role="tile-content" />
    </Tile>,
  );

  expect(screen.queryByTestId("tile-content")).not.toBeInTheDocument();
});

test("does not render when falsy children are passed", () => {
  render(
    <Tile>
      <TileContent data-role="tile-content">{null}</TileContent>
    </Tile>,
  );

  expect(screen.queryByTestId("tile-content")).not.toBeInTheDocument();
});

test("renders when children are passed", () => {
  render(
    <Tile>
      <TileContent>Tile Content</TileContent>
    </Tile>,
  );

  expect(screen.getByText("Tile Content")).toBeVisible();
});

test("has proper data attributes applied", () => {
  render(
    <Tile>
      <TileContent data-element="foo" data-role="bar">
        Tile Content
      </TileContent>
    </Tile>,
  );
  const element = screen.getByText("Tile Content");
  expect(element).toHaveAttribute("data-component", "tile-content");
  expect(element).toHaveAttribute("data-element", "foo");
  expect(element).toHaveAttribute("data-role", "bar");
});
