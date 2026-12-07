import React, { useState, useEffect } from "react";
import { render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Menu, MenuItem } from "..";
import MenuFullscreen from ".";

import Logger from "../../../__internal__/utils/logger";
import CarbonProvider from "../../carbon-provider";

test("logs error if not used within Menu", () => {
  const loggerErrorSpy = jest
    .spyOn(Logger, "error")
    .mockImplementation(() => {});

  render(<MenuFullscreen onClose={() => {}} />);

  expect(loggerErrorSpy).toHaveBeenCalledWith(
    expect.stringContaining(
      "Carbon Menu: Context not found. Have you wrapped your Carbon subcomponents properly? See stack trace for more details.",
    ),
  );

  loggerErrorSpy.mockRestore();
});

test("should not render the menu when `isOpen` is falsy", () => {
  render(
    <CarbonProvider>
      <Menu>
        <MenuFullscreen onClose={() => {}}>
          <MenuItem href="#">Item one</MenuItem>
        </MenuFullscreen>
      </Menu>
    </CarbonProvider>,
  );

  expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
});

test("should have the expected `data-` tags when menu is open", () => {
  render(
    <CarbonProvider>
      <Menu>
        <MenuFullscreen
          data-element="bar"
          data-role="baz"
          isOpen
          onClose={() => {}}
        />
      </Menu>
    </CarbonProvider>,
  );
  const menu = screen.getByRole("dialog");

  expect(menu).toHaveAttribute("data-component", "menu-fullscreen");
  expect(menu).toHaveAttribute("data-element", "bar");
  expect(menu).toHaveAttribute("data-role", "baz");
});

test("should have the expected ARIA properties when menu is open", () => {
  render(
    <CarbonProvider>
      <Menu>
        <MenuFullscreen isOpen onClose={() => {}} aria-label="My menu" />
      </Menu>
    </CarbonProvider>,
  );
  const menu = screen.getByRole("dialog");

  expect(menu).toHaveAttribute("aria-modal", "true");
});

test("should call the passed `onClose` callback when the close button is clicked", async () => {
  const onClose = jest.fn();
  const user = userEvent.setup();
  render(
    <CarbonProvider>
      <Menu>
        <MenuFullscreen isOpen onClose={onClose}>
          <MenuItem href="#">Item 1</MenuItem>
        </MenuFullscreen>
      </Menu>
    </CarbonProvider>,
  );
  await user.click(screen.getByRole("button", { name: "Close" }));

  expect(onClose).toHaveBeenCalled();
});

test("should call the passed `onClose` callback when the 'Escape' key is pressed", async () => {
  const onClose = jest.fn();
  const user = userEvent.setup();
  render(
    <CarbonProvider>
      <Menu>
        <MenuFullscreen isOpen onClose={onClose}>
          <MenuItem href="#">Item 1</MenuItem>
        </MenuFullscreen>
      </Menu>
    </CarbonProvider>,
  );
  await user.keyboard("{Escape}");

  expect(onClose).toHaveBeenCalled();
});

test("should call the passed `onClick` callback when the menu item is clicked", async () => {
  const onClick = jest.fn();
  const user = userEvent.setup();
  render(
    <CarbonProvider>
      <Menu>
        <MenuFullscreen isOpen onClose={() => {}}>
          <MenuItem onClick={onClick} href="#">
            Item 1
          </MenuItem>
        </MenuFullscreen>
      </Menu>
    </CarbonProvider>,
  );
  await user.click(screen.getByRole("link"));

  expect(onClick).toHaveBeenCalled();
});

test("should call the passed `onClick` callback when the submenu item is clicked", async () => {
  const onClick = jest.fn();
  const user = userEvent.setup();
  render(
    <CarbonProvider>
      <Menu>
        <MenuFullscreen isOpen onClose={() => {}}>
          <MenuItem submenu="Submenu" onClick={onClick} href="#">
            <MenuItem href="#">Item 1</MenuItem>
          </MenuItem>
        </MenuFullscreen>
      </Menu>
    </CarbonProvider>,
  );
  await user.click(screen.getByRole("link", { name: "Submenu" }));

  expect(onClick).toHaveBeenCalled();
});

test("should focus the root container, when menu is opened", () => {
  render(
    <CarbonProvider>
      <Menu>
        <MenuFullscreen isOpen onClose={() => {}}>
          <MenuItem submenu="Submenu">
            <MenuItem href="#">Item 1</MenuItem>
          </MenuItem>
        </MenuFullscreen>
      </Menu>
    </CarbonProvider>,
  );

  expect(screen.getByRole("dialog")).toHaveFocus();
});

test("renders a divider between each child but not after the last one", () => {
  render(
    <CarbonProvider>
      <Menu>
        <MenuFullscreen isOpen onClose={() => {}}>
          <MenuItem href="#">Item one</MenuItem>
          <MenuItem href="#">Item two</MenuItem>
          <MenuItem href="#">Item three</MenuItem>
        </MenuFullscreen>
      </Menu>
    </CarbonProvider>,
  );

  expect(screen.getAllByRole("link")).toHaveLength(3);
  expect(screen.getAllByTestId("divider")).toHaveLength(2);
});

test("should not render a divider when menu contains a falsy values", () => {
  render(
    <CarbonProvider>
      <Menu>
        <MenuFullscreen isOpen onClose={() => {}}>
          <MenuItem href="#">Submenu Item One</MenuItem>
          {false && <MenuItem href="#">Product Item One</MenuItem>}
        </MenuFullscreen>
      </Menu>
    </CarbonProvider>,
  );

  expect(screen.queryByTestId("divider")).not.toBeInTheDocument();
});

test("should maintain the state of any child items if items are added or removed", () => {
  jest.useFakeTimers();
  const MockFullScreenMenuWithUpdatingItems = () => {
    const [extraItem, setExtraItem] = useState(false);
    const [counter, setCounter] = useState(0);

    useEffect(() => {
      const timeout = setTimeout(() => {
        setExtraItem(true);
      }, 5000);
      return () => clearTimeout(timeout);
    }, []);

    useEffect(() => {
      const interval = setInterval(() => {
        setCounter((prev) => (prev >= 2 ? prev : prev + 1));
      }, 2000);
      return () => clearInterval(interval);
    }, []);

    return (
      <CarbonProvider>
        <Menu>
          <MenuFullscreen onClose={() => {}} isOpen>
            {extraItem ? (
              <MenuItem submenu="extra submenu">
                <MenuItem href="#">Item One</MenuItem>
                <MenuItem href="#">Item Two</MenuItem>
              </MenuItem>
            ) : null}
            <MenuItem submenu="submenu 1">
              <MenuItem href="#">Item One</MenuItem>
              <MenuItem href="#">Item Two</MenuItem>
            </MenuItem>
            <MenuItem submenu={`submenu 2 - count ${counter}`} href="#">
              <MenuItem href="#">Item One</MenuItem>
              <MenuItem href="#">Item Two</MenuItem>
            </MenuItem>
          </MenuFullscreen>
        </Menu>
      </CarbonProvider>
    );
  };

  render(<MockFullScreenMenuWithUpdatingItems />);

  act(() => {
    jest.advanceTimersByTime(5000);
  });

  expect(screen.getByRole("link", { name: /submenu 2/ })).toHaveTextContent(
    "count 2",
  );

  jest.useRealTimers();
});

test("preserves keyed item state when items before the last item are reordered", async () => {
  const StatefulItem = ({ name }: { name: string }) => {
    const [count, setCount] = useState(0);
    return (
      <MenuItem onClick={() => setCount((value) => value + 1)}>
        {name} - {count}
      </MenuItem>
    );
  };
  const renderMenu = (names: string[]) => (
    <CarbonProvider>
      <Menu>
        <MenuFullscreen isOpen onClose={() => {}}>
          {names.map((name) => (
            <StatefulItem key={name} name={name} />
          ))}
        </MenuFullscreen>
      </Menu>
    </CarbonProvider>
  );
  const user = userEvent.setup();
  const { rerender } = render(renderMenu(["Alpha", "Beta", "Gamma"]));
  await user.click(screen.getByRole("button", { name: "Alpha - 0" }));

  rerender(renderMenu(["Beta", "Alpha", "Gamma"]));

  expect(screen.getByRole("button", { name: "Alpha - 1" })).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Beta - 0" })).toBeInTheDocument();
  expect(
    screen
      .getAllByRole("button")
      .slice(1)
      .map((item) => item.textContent),
  ).toEqual(["Beta - 0", "Alpha - 1", "Gamma - 0"]);
});

test("renders text and numeric children with dividers", () => {
  render(
    <CarbonProvider>
      <Menu>
        <MenuFullscreen isOpen onClose={() => {}}>
          {"Section"}
          {0}
          <MenuItem href="#">Last item</MenuItem>
        </MenuFullscreen>
      </Menu>
    </CarbonProvider>,
  );

  expect(screen.getByRole("dialog")).toHaveTextContent("Section0Last item");
  expect(screen.getByRole("link", { name: "Last item" })).toBeInTheDocument();
  expect(screen.getAllByTestId("divider")).toHaveLength(2);
});

test.each([
  ["appending", ["Alpha", "Beta"], ["Alpha", "Beta", "Gamma"]],
  ["removing", ["Alpha", "Beta", "Gamma"], ["Alpha", "Beta"]],
])(
  "preserves item state and focus when %s a trailing item",
  async (_, before, after) => {
    const StatefulItem = ({ name }: { name: string }) => {
      const [count, setCount] = useState(0);
      return (
        <MenuItem onClick={() => setCount((value) => value + 1)}>
          {name} - {count}
        </MenuItem>
      );
    };
    const renderMenu = (names: string[]) => (
      <CarbonProvider>
        <Menu>
          <MenuFullscreen isOpen onClose={() => {}}>
            {names.map((name) => (
              <StatefulItem key={name} name={name} />
            ))}
          </MenuFullscreen>
        </Menu>
      </CarbonProvider>
    );
    const user = userEvent.setup();
    const { rerender } = render(renderMenu(before));
    await user.click(screen.getByRole("button", { name: "Beta - 0" }));
    const item = screen.getByRole("button", { name: "Beta - 1" });
    expect(item).toHaveFocus();

    rerender(renderMenu(after));

    expect(screen.getByRole("button", { name: "Beta - 1" })).toBe(item);
    expect(item).toHaveFocus();
  },
);
