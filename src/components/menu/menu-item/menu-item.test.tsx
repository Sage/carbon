import React, { createRef } from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { Menu, MenuItem, MenuItemHandle, MenuFullscreen } from "..";
import {
  StrictMenuContextType,
  StrictMenuProvider,
} from "../__internal__/strict-menu.context";
import SubmenuContext from "../__internal__/submenu/submenu.context";

import {
  testStyledSystemFlexBox,
  testStyledSystemPadding,
} from "../../../__spec_helper__/__internal__/test-utils";
import Logger from "../../../__internal__/utils/logger";
import Search from "../../search";

describe("MenuItem entrance animation", () => {
  const media = "(prefers-reduced-motion: no-preference)";

  it.each([undefined, false])(
    "does not animate when animateIn is %s",
    (animateIn) => {
      render(
        <Menu>
          <MenuItem href="#home" animateIn={animateIn}>
            Home
          </MenuItem>
        </Menu>,
      );

      const item = screen.getByRole("link", { name: "Home" });
      expect(item).not.toHaveStyleRule("animation", expect.anything(), {
        media,
      });
      expect(item).not.toHaveAttribute("animateIn");
    },
  );

  it("animates an opted-in top-level item using the prototype timing", () => {
    render(
      <Menu>
        <MenuItem href="#home" animateIn>
          Home
        </MenuItem>
      </Menu>,
    );

    const item = screen.getByRole("link", { name: "Home" });
    expect(item).toHaveStyleRule(
      "animation",
      expect.stringMatching(/^\S+ 400ms cubic-bezier\(0\.22,1,0\.36,1\) both$/),
      { media },
    );
    expect(item).not.toHaveAttribute("animateIn");
  });

  it("animates a submenu trigger but does not animate nested items", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Menu" animateIn clickToOpen>
          <MenuItem href="#child" animateIn>
            Child
          </MenuItem>
        </MenuItem>
      </Menu>,
    );

    const trigger = screen.getByRole("button", { name: "Menu" });
    expect(trigger).toHaveStyleRule(
      "animation",
      expect.stringContaining("400ms"),
      { media },
    );
    expect(trigger).not.toHaveAttribute("animateIn");
    await user.click(trigger);
    expect(screen.getByRole("link", { name: "Child" })).not.toHaveStyleRule(
      "animation",
      expect.anything(),
      { media },
    );
  });

  it("does not animate items inside MenuFullscreen", () => {
    render(
      <Menu>
        <MenuFullscreen isOpen onClose={() => {}}>
          <MenuItem href="#home" animateIn>
            Home
          </MenuItem>
        </MenuFullscreen>
      </Menu>,
    );

    expect(screen.getByRole("link", { name: "Home" })).not.toHaveStyleRule(
      "animation",
      expect.anything(),
      { media },
    );
  });
});

test("logs error if not used within Menu", () => {
  const loggerErrorSpy = jest
    .spyOn(Logger, "error")
    .mockImplementation(() => {});

  render(<MenuItem>content</MenuItem>);

  expect(loggerErrorSpy).toHaveBeenCalledWith(
    expect.stringContaining(
      "Carbon Menu: Context not found. Have you wrapped your Carbon subcomponents properly? See stack trace for more details.",
    ),
  );

  loggerErrorSpy.mockRestore();
});

describe("When MenuItem has no submenu", () => {
  testStyledSystemPadding(
    (props) => (
      <Menu>
        <MenuItem href="#" {...props}>
          Foo
        </MenuItem>
      </Menu>
    ),
    () => screen.getByTestId("menu-item-wrapper"),
  );

  testStyledSystemFlexBox(
    (props) => (
      <Menu>
        <MenuItem href="#" {...props}>
          Foo
        </MenuItem>
      </Menu>
    ),
    () => screen.getByRole("listitem"),
  );

  it("should apply the expected styling when `width` prop passed", () => {
    render(
      <Menu>
        <MenuItem width="50%" href="#">
          Item One
        </MenuItem>
      </Menu>,
    );

    expect(screen.getByRole("listitem")).toHaveStyle({
      width: "50%",
    });
  });

  it("should apply the expected styling when `maxWidth` prop passed", () => {
    render(
      <Menu>
        <MenuItem maxWidth="50%" href="#">
          Item One
        </MenuItem>
      </Menu>,
    );

    expect(screen.getByRole("listitem")).toHaveStyle({
      maxWidth: "50%",
    });
  });

  it("should apply the expected styling when `minWidth` prop passed", () => {
    render(
      <Menu>
        <MenuItem minWidth="50%" href="#">
          Item One
        </MenuItem>
      </Menu>,
    );

    expect(screen.getByRole("listitem")).toHaveStyle({
      minWidth: "50%",
    });
  });

  it("should render children correctly", () => {
    render(
      <Menu>
        <MenuItem href="#">Item One</MenuItem>
      </Menu>,
    );

    expect(screen.getByRole("listitem")).toHaveTextContent("Item One");
  });

  it("should render an anchor element if `href` prop is set", () => {
    render(
      <Menu>
        <MenuItem href="#">Item One</MenuItem>
      </Menu>,
    );

    expect(screen.getByRole("link", { name: "Item One" })).toBeVisible();
  });

  it("should render a button element if `onClick` prop is set", () => {
    render(
      <Menu>
        <MenuItem onClick={() => {}}>Item One</MenuItem>
      </Menu>,
    );

    expect(
      screen.getByRole("button", { name: "Item One" }),
    ).toBeInTheDocument();
  });

  it("should render an anchor element if both `href` and `onClick` props are set", () => {
    render(
      <Menu>
        <MenuItem onClick={() => {}} href="#">
          Item One
        </MenuItem>
      </Menu>,
    );

    expect(screen.getByRole("link", { name: "Item One" })).toBeInTheDocument();
  });

  it("should render additional `carbon-menu-item--has-link` class if specified `href` prop is set", () => {
    render(
      <Menu>
        <MenuItem href="#">Item One</MenuItem>
      </Menu>,
    );

    expect(screen.getByTestId("menu-item-wrapper")).toHaveClass(
      "carbon-menu-item--has-link",
    );
  });

  it("should render additional `carbon-menu-item--has-link` class if specified `onClick` prop is set", () => {
    render(
      <Menu>
        <MenuItem onClick={() => {}}>Item One</MenuItem>
      </Menu>,
    );

    expect(screen.getByTestId("menu-item-wrapper")).toHaveClass(
      "carbon-menu-item--has-link",
    );
  });

  it("should add a `title` attribute with the full text when `maxWidth` prop is set", () => {
    render(
      <Menu>
        <MenuItem maxWidth="100px" href="#">
          Item One
        </MenuItem>
      </Menu>,
    );

    expect(screen.getByRole("listitem", { name: "Item One" })).toHaveAttribute(
      "title",
      "Item One",
    );
  });

  // coverage
  it("renders with selected indicator when `selected` prop is passed", () => {
    render(
      <Menu>
        <MenuItem selected href="#">
          Item One
        </MenuItem>
      </Menu>,
    );

    expect(screen.getByTestId("menu-item-wrapper")).toHaveStyleRule(
      "background-color",
      "var(--nav-primary-bg-selected)",
      { modifier: "::before" },
    );
  });

  // coverage
  it("renders with selected indicator when `selected` prop is passed and is in MenuFullScreen", () => {
    render(
      <Menu>
        <MenuFullscreen isOpen onClose={() => {}}>
          <MenuItem selected href="#">
            Item One
          </MenuItem>
        </MenuFullscreen>
      </Menu>,
    );

    expect(screen.getByTestId("menu-item-wrapper")).toHaveStyleRule(
      "background-color",
      "var(--nav-primary-bg-selected)",
      { modifier: "::before" },
    );
  });

  it("should call onClick callback when MenuItem is clicked", async () => {
    const user = userEvent.setup();
    const onClickSpy = jest.fn();
    render(
      <Menu>
        <MenuItem onClick={onClickSpy}>Menu Item</MenuItem>
      </Menu>,
    );

    await user.click(screen.getByRole("button", { name: "Menu Item" }));

    expect(onClickSpy).toHaveBeenCalledTimes(1);
  });

  it("should call `onKeyDown` when the user presses a key and prop is set", () => {
    const onKeyDown = jest.fn();
    render(
      <Menu>
        <MenuItem href="#" onKeyDown={onKeyDown}>
          Item One
        </MenuItem>
      </Menu>,
    );
    const item = screen.getByRole("link", { name: "Item One" });
    fireEvent.keyDown(item, {
      key: "ArrowDown",
      code: "ArrowDown",
    });

    expect(onKeyDown).toHaveBeenCalled();
  });

  it("should add any passed `aria-label` to the underlying link element and remove one from any passed `icon`", () => {
    render(
      <Menu>
        <MenuItem icon="settings" href="#" ariaLabel="Item One">
          Item One
        </MenuItem>
      </Menu>,
    );

    expect(screen.getByRole("link", { name: "Item One" })).toHaveAttribute(
      "aria-label",
      "Item One",
    );
    expect(screen.getByTestId("icon")).not.toHaveAttribute("aria-label");
  });

  it("should add any passed `aria-label` to the underlying button element and remove one from any passed `icon`", () => {
    render(
      <Menu>
        <MenuItem icon="settings" onClick={() => {}} ariaLabel="Item One">
          Item One
        </MenuItem>
      </Menu>,
    );

    expect(screen.getByRole("button", { name: "Item One" })).toHaveAttribute(
      "aria-label",
      "Item One",
    );
    expect(screen.getByTestId("icon")).not.toHaveAttribute("aria-label");
  });

  it("should add any passed `aria-current` to the underlying link element", () => {
    render(
      <Menu>
        <MenuItem href="#" ariaCurrent="page">
          Item One
        </MenuItem>
      </Menu>,
    );

    expect(screen.getByRole("link", { name: "Item One" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("should add any passed `aria-current` to the underlying button element`", () => {
    render(
      <Menu>
        <MenuItem onClick={() => {}} ariaCurrent="page">
          Item One
        </MenuItem>
      </Menu>,
    );

    expect(screen.getByRole("button", { name: "Item One" })).toHaveAttribute(
      "aria-current",
      "page",
    );
  });

  it("should throw an error when `aria-label` is not set and menu item has no child text", () => {
    const consoleSpy = jest
      .spyOn(global.console, "error")
      .mockImplementation(() => {});

    expect(() => {
      render(
        <Menu>
          <MenuItem icon="settings" href="#" />
        </Menu>,
      );
    }).toThrow(
      "If no text or node is provided via the `submenu` prop, an `ariaLabel` should be given to facilitate accessibility",
    );

    consoleSpy.mockRestore();
  });

  it("should throw an error when menu item has empty children", () => {
    const consoleSpy = jest
      .spyOn(global.console, "error")
      .mockImplementation(() => {});

    expect(() => {
      render(
        <Menu>
          <MenuItem icon="settings" href="#" />
        </Menu>,
      );
    }).toThrow(
      "If no text or node is provided via the `submenu` prop, an `ariaLabel` should be given to facilitate accessibility",
    );

    consoleSpy.mockRestore();
  });

  it("should throw an error when menu item has null children", () => {
    const consoleSpy = jest
      .spyOn(global.console, "error")
      .mockImplementation(() => {});

    expect(() => {
      render(
        <Menu>
          <MenuItem icon="settings" href="#">
            {null}
          </MenuItem>
        </Menu>,
      );
    }).toThrow(
      "If no text or node is provided via the `submenu` prop, an `ariaLabel` should be given to facilitate accessibility",
    );

    consoleSpy.mockRestore();
  });

  it("should throw an error when menu item has undefined children", () => {
    const consoleSpy = jest
      .spyOn(global.console, "error")
      .mockImplementation(() => {});

    expect(() => {
      render(
        <Menu>
          <MenuItem icon="settings" href="#">
            {undefined}
          </MenuItem>
        </Menu>,
      );
    }).toThrow(
      "If no text or node is provided via the `submenu` prop, an `ariaLabel` should be given to facilitate accessibility",
    );

    consoleSpy.mockRestore();
  });

  it("should throw an error when ariaLabel is empty string", () => {
    const consoleSpy = jest
      .spyOn(global.console, "error")
      .mockImplementation(() => {});

    expect(() => {
      render(
        <Menu>
          <MenuItem icon="settings" href="#" ariaLabel="" />
        </Menu>,
      );
    }).toThrow(
      "If no text or node is provided via the `submenu` prop, an `ariaLabel` should be given to facilitate accessibility",
    );

    consoleSpy.mockRestore();
  });

  it("should throw an error when submenu is null", () => {
    const consoleSpy = jest
      .spyOn(global.console, "error")
      .mockImplementation(() => {});

    expect(() => {
      render(
        <Menu>
          <MenuItem icon="settings" href="#" submenu={null} />
        </Menu>,
      );
    }).toThrow(
      "If no text or node is provided via the `submenu` prop, an `ariaLabel` should be given to facilitate accessibility",
    );

    consoleSpy.mockRestore();
  });

  it("should throw an error when submenu is empty string", () => {
    const consoleSpy = jest
      .spyOn(global.console, "error")
      .mockImplementation(() => {});

    expect(() => {
      render(
        <Menu>
          <MenuItem icon="settings" href="#" submenu="" />
        </Menu>,
      );
    }).toThrow(
      "If no text or node is provided via the `submenu` prop, an `ariaLabel` should be given to facilitate accessibility",
    );

    consoleSpy.mockRestore();
  });

  it("should throw an error when when no `children` or `icon` are passed", () => {
    const consoleSpy = jest
      .spyOn(global.console, "error")
      .mockImplementation(() => {});

    expect(() => {
      render(
        <Menu>
          <MenuItem ariaLabel="a" href="#" />
        </Menu>,
      );
    }).toThrow(
      "Either prop `icon` must be defined or this node must have `children`.",
    );

    consoleSpy.mockRestore();
  });

  it("should pass the `href`, `target` and `rel` props as attributes to the underlying HTML anchor element", () => {
    const href = "https://carbon.sage.com";
    const target = "_blank";
    const rel = "noopener";
    render(
      <Menu>
        <MenuItem href={href} target={target} rel={rel}>
          Item One
        </MenuItem>
      </Menu>,
    );
    const anchor = screen.getByRole("link", { name: "Item One" });

    expect(anchor).toHaveAttribute("href", href);
    expect(anchor).toHaveAttribute("target", target);
    expect(anchor).toHaveAttribute("rel", rel);
  });

  it("should set the correct `data-` tags as attributes on the menu item", () => {
    render(
      <Menu>
        <MenuItem data-element="bar" data-role="baz" href="#">
          Item One
        </MenuItem>
      </Menu>,
    );
    const item = screen.getByRole("listitem");

    expect(item).toHaveAttribute("data-component", "menu-item");
    expect(item).toHaveAttribute("data-element", "bar");
    expect(item).toHaveAttribute("data-role", "baz");
  });

  it("should render with `icon`", () => {
    render(
      <Menu>
        <MenuItem href="#" icon="settings">
          Foo
        </MenuItem>
      </Menu>,
    );

    expect(screen.getByTestId("icon")).toBeVisible();
  });
});

describe("when MenuItem has a submenu", () => {
  it("should render correctly when `submenu` is passed as a React node", () => {
    const submenuNode = <span>Custom Submenu Title</span>;
    render(
      <Menu>
        <MenuItem submenu={submenuNode}>
          <MenuItem href="#">Submenu Item One</MenuItem>
        </MenuItem>
      </Menu>,
    );

    expect(
      screen.getByRole("button", { name: "Custom Submenu Title" }),
    ).toBeVisible();
  });

  it("should render correctly when `submenu` is passed as a complex composition", () => {
    const submenuNode = (
      <div>
        <>
          <div>
            <span>Custom Submenu Title</span>
          </div>
        </>
      </div>
    );
    render(
      <Menu>
        <MenuItem submenu={submenuNode}>
          <MenuItem href="#">Submenu Item One</MenuItem>
        </MenuItem>
      </Menu>,
    );

    expect(
      screen.getByRole("button", { name: "Custom Submenu Title" }),
    ).toBeVisible();
  });

  it("opens the submenu when the 'ArrowDown' key is pressed, then moves focus to the next submenu items on subsequent presses", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const submenuParentItem = screen.getByRole("button", { name: "Item One" });
    await user.tab();
    await user.keyboard("{arrowdown}");
    const submenuItems = screen.getAllByRole("link");

    expect(submenuParentItem).toHaveFocus();
    expect(submenuItems[0]).toBeVisible();

    await user.keyboard("{arrowdown}");
    expect(submenuItems[0]).toHaveFocus();
    await user.keyboard("{arrowdown}");
    expect(submenuItems[1]).toHaveFocus();
    await user.keyboard("{arrowdown}");
    expect(submenuItems[2]).toHaveFocus();
    await user.keyboard("{arrowdown}");
    expect(submenuItems[2]).toHaveFocus();
  });

  it("moves focus to the previous submenu item when 'ArrowUp' key is pressed", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const submenuParentItem = screen.getByRole("button", { name: "Item One" });
    await user.tab();
    await user.keyboard("{Enter}");
    const submenuItems = screen.getAllByRole("link");

    expect(submenuParentItem).toHaveFocus();
    expect(submenuItems[0]).toBeVisible();

    await user.keyboard("{End}");
    expect(submenuItems[2]).toHaveFocus();
    await user.keyboard("{arrowup}");
    expect(submenuItems[1]).toHaveFocus();
    await user.keyboard("{arrowup}");
    expect(submenuItems[0]).toHaveFocus();
    await user.keyboard("{arrowup}");
    expect(submenuItems[0]).toHaveFocus();
  });

  it("focuses last submenu item when 'End' key is pressed", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{arrowdown}");
    const submenuItems = screen.getAllByRole("link");

    await user.keyboard("{End}");

    expect(submenuItems[2]).toHaveFocus();
  });

  it("focuses first submenu item when 'Home' key is pressed", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{arrowdown}");
    const submenuItems = screen.getAllByRole("link");

    await user.keyboard("{End}");
    await user.keyboard("{Home}");

    expect(submenuItems[0]).toHaveFocus();
  });

  it("focuses succeeding submenu item when tabbing", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const submenuParentItem = screen.getByRole("button", { name: "Item One" });
    await user.tab();
    await user.keyboard("{arrowdown}");
    const submenuItems = screen.getAllByRole("link");

    expect(submenuParentItem).toHaveFocus();
    await user.tab();
    expect(submenuItems[0]).toHaveFocus();
    await user.tab();
    expect(submenuItems[1]).toHaveFocus();
    await user.tab();
    expect(submenuItems[2]).toHaveFocus();
    await user.tab();
    expect(submenuItems[2]).not.toHaveFocus();
  });

  it("focuses preceding submenu item when shift tabbing, then focuses on the parent menu item", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const submenuParentItem = screen.getByRole("button", { name: "Item One" });
    await user.tab();
    await user.keyboard("{arrowdown}");
    const submenuItems = screen.getAllByRole("link");
    await user.keyboard("{End}");

    expect(submenuItems[2]).toHaveFocus();
    await user.tab({ shift: true });
    expect(submenuItems[1]).toHaveFocus();
    await user.tab({ shift: true });
    expect(submenuItems[0]).toHaveFocus();
    await user.tab({ shift: true });
    expect(submenuParentItem).toHaveFocus();
  });

  it("closes submenu when shift tabbing from the parent menu item and focuses on the previous menu item", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem href="#">Item One</MenuItem>
        <MenuItem submenu="Item Two">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const submenuParentItem = screen.getByRole("button", { name: "Item Two" });
    await user.tab();
    await user.tab(); // focus item two
    await user.keyboard("{Enter}"); // open submenu
    const submenuItem = screen.getByRole("link", { name: /Submenu Item One/ });

    expect(submenuParentItem).toHaveFocus();
    expect(submenuItem).toBeVisible();

    await user.tab({ shift: true });
    expect(submenuItem).not.toBeVisible();
    expect(screen.getByRole("link", { name: "Item One" })).toHaveFocus();
  });

  it("allows focus on the last submenu item to be lost, when tabbing on it", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );
    await user.tab();
    await user.keyboard("{arrowdown}");
    const submenuItems = screen.getAllByRole("link");
    await user.keyboard("{End}");

    expect(submenuItems[2]).toHaveFocus();
    await user.tab();
    expect(submenuItems[2]).not.toHaveFocus();
  });

  it("skips any non-focusable submenu items when moving focus cursor with down arrow key", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Fruit">
          <MenuItem href="#">Apple</MenuItem>
          <MenuItem>Banana</MenuItem>
          <MenuItem>Cherry</MenuItem>
          <MenuItem href="#">Dates</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{ArrowDown}");
    await user.tab();

    const appleItem = await screen.findByRole("link", { name: "Apple" });
    expect(appleItem).toHaveFocus();

    await user.keyboard("{ArrowDown}");

    const datesItem = screen.getByRole("link", { name: "Dates" });
    expect(datesItem).toHaveFocus();
  });

  it("skips any non-focusable submenu items when moving focus cursor with up arrow key", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Fruit">
          <MenuItem href="#">Apple</MenuItem>
          <MenuItem>Banana</MenuItem>
          <MenuItem>Cherry</MenuItem>
          <MenuItem href="#">Dates</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{ArrowDown}");

    const datesItem = await screen.findByRole("link", { name: "Dates" });
    await user.keyboard("{End}");

    expect(datesItem).toHaveFocus();

    await user.keyboard("{ArrowUp}");

    const appleItem = screen.getByRole("link", { name: "Apple" });
    expect(appleItem).toHaveFocus();
  });

  it("focus moves to the last available focusable item, when End key is pressed and the last submenu item isn't focusable", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Fruit">
          <MenuItem href="#">Apple</MenuItem>
          <MenuItem href="#">Banana</MenuItem>
          <MenuItem href="#">Cherry</MenuItem>
          <MenuItem>Dates</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{ArrowDown}");
    await user.tab();

    const appleItem = await screen.findByRole("link", { name: "Apple" });
    expect(appleItem).toHaveFocus();

    await user.keyboard("{End}");

    const cherryItem = screen.getByRole("link", { name: "Cherry" });
    expect(cherryItem).toHaveFocus();
  });

  it("focus moves to the first focusable item, when 'Home' key is pressed and the first submenu item isn't focusable", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Fruit">
          <MenuItem>Apple</MenuItem>
          <MenuItem href="#">Banana</MenuItem>
          <MenuItem href="#">Cherry</MenuItem>
          <MenuItem href="#">Dates</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{ArrowDown}");
    await user.tab();

    const bananaItem = await screen.findByRole("link", { name: "Banana" });
    expect(bananaItem).toHaveFocus();

    await user.tab();
    await user.keyboard("{Home}");

    expect(bananaItem).toHaveFocus();
  });

  it("should focus the expected items when the user presses 'arrowdown' key and one item has an input child", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem>
            <Search value="foo" onChange={() => {}} />
          </MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{arrowdown}");
    const submenuItems = screen.getAllByRole("link");

    await user.keyboard("{arrowdown}");
    expect(submenuItems[0]).toHaveFocus();
    await user.keyboard("{arrowdown}");
    expect(screen.getByRole("searchbox")).toHaveFocus();
    await user.keyboard("{arrowdown}");
    expect(submenuItems[1]).toHaveFocus();
  });

  it("should focus the expected items when the user presses 'arrowup' key and one item has an input child", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem>
            <Search value="foo" onChange={() => {}} />
          </MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{arrowdown}");
    const submenuItems = screen.getAllByRole("link");
    await user.keyboard("{End}");

    expect(submenuItems[1]).toHaveFocus();
    await user.keyboard("{arrowup}");
    expect(screen.getByRole("searchbox")).toHaveFocus();
    await user.keyboard("{arrowup}");
    expect(submenuItems[0]).toHaveFocus();
  });

  it("should focus the expected items when the user presses 'tab' key and one item has an input child", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem>
            <Search value="foo" onChange={() => {}} />
          </MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{arrowdown}");
    const submenuItems = screen.getAllByRole("link");

    await user.tab();
    expect(submenuItems[0]).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("searchbox")).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Search" })).toHaveFocus();
    await user.tab();
    expect(submenuItems[1]).toHaveFocus();
  });

  it("should focus the expected item when the parent item is a link and the user opens the submenu and presses 'tab' key", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem href="#" submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{arrowdown}");
    await user.tab();

    expect(
      screen.getByRole("link", { name: "Submenu Item One" }),
    ).toHaveFocus();
  });

  it("should focus the expected item when the parent item is a link and the user opens the submenu and presses 'a' character key", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem href="#" submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{arrowdown}");
    await user.keyboard("{a}");

    expect(screen.getByRole("link", { name: "Item One" })).toHaveFocus();
  });

  it("should call the `onClick` callback if one is passed and the user clicks the parent item", async () => {
    const user = userEvent.setup();
    const onClick = jest.fn();
    render(
      <Menu>
        <MenuItem onClick={onClick} submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const submenuParentItem = screen.getByRole("button", { name: "Item One" });
    await user.click(submenuParentItem);

    expect(onClick).toHaveBeenCalled();
  });

  it("should close the submenu when the user clicks on a link submenu item", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Menu Item Three">
          <MenuItem href="#1">Item Submenu One</MenuItem>
          <MenuItem href="#2">Item Submenu Two</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const submenuParentItem = screen.getByRole("button", {
      name: "Menu Item Three",
    });
    await user.click(submenuParentItem);

    const submenuItem = screen.getByRole("link", { name: "Item Submenu One" });
    expect(submenuItem).toBeVisible();
    await user.click(submenuItem);

    expect(
      screen.queryByRole("link", { name: "Item Submenu One" }),
    ).not.toBeInTheDocument();
  });

  it("should close the submenu when the user clicks on a button submenu item", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Menu Item Three">
          <MenuItem onClick={() => {}}>Item Submenu One</MenuItem>
          <MenuItem href="#2">Item Submenu Two</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const submenuParentItem = screen.getByRole("button", {
      name: "Menu Item Three",
    });
    await user.click(submenuParentItem);

    const submenuItem = screen.getByRole("button", {
      name: "Item Submenu One",
    });
    expect(submenuItem).toBeVisible();
    await user.click(submenuItem);

    expect(
      screen.queryByRole("button", { name: "Item Submenu One" }),
    ).not.toBeInTheDocument();
  });

  it("should focus the first item when parent has `href` user presses 'arrowdown' key twice", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem href="#" submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const submenuParentItem = screen.getByRole("link", { name: "Item One" });
    await user.click(submenuParentItem);
    await user.unhover(submenuParentItem);
    await user.keyboard("{arrowdown}");
    await user.keyboard("{arrowdown}");
    const submenuItem = screen.getByRole("link", { name: "Submenu Item One" });

    expect(submenuItem).toHaveFocus();
  });

  it("maintains focus on the menu item when `submenu` is initially opened via click, closed via mouseout and then 'arrowdown' key pressed", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );

    const submenuParentItem = screen.getByRole("listitem");
    const submenuParentButton = screen.getByRole("button", {
      name: "Item One",
    });

    await user.click(submenuParentButton);
    await user.unhover(submenuParentButton);
    await user.keyboard("{arrowdown}");

    const submenu = await within(submenuParentItem).findByRole("list");
    const menuItem = screen.getByRole("button", { name: "Item One" });

    expect(submenu).toBeVisible();
    expect(menuItem).toHaveFocus();
  });

  it("focus moves to the first available focusable item, when a submenu opens and the first item isn't focusable", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Fruit">
          <MenuItem>Apple</MenuItem>
          <MenuItem href="#">Banana</MenuItem>
          <MenuItem href="#">Cherry</MenuItem>
          <MenuItem href="#">Dates</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{Enter}");
    await user.keyboard("{ArrowDown}");

    const bananaItem = await screen.findByRole("link", { name: "Banana" });
    expect(bananaItem).toHaveFocus();
  });

  it("should focus an interactive MenuItem when the focus method on the ref handle is invoked", async () => {
    const menuItemHandle = createRef<MenuItemHandle>();
    render(
      <Menu>
        <MenuItem href="#" ref={menuItemHandle}>
          Apple
        </MenuItem>
        <MenuItem href="#">Banana</MenuItem>
        <MenuItem href="#">Cherry</MenuItem>
        <MenuItem href="#">Dates</MenuItem>
      </Menu>,
    );

    act(() => {
      menuItemHandle.current?.focus();
    });

    const appleItem = await screen.findByRole("link", { name: "Apple" });
    expect(appleItem).toHaveFocus();
  });

  it("does not focus an non-interactive MenuItem when the focus method on the ref handle is invoked", () => {
    const menuItemHandle = createRef<MenuItemHandle>();
    render(
      <Menu>
        <MenuItem ref={menuItemHandle}>Apple</MenuItem>
        <MenuItem href="#">Banana</MenuItem>
        <MenuItem href="#">Cherry</MenuItem>
        <MenuItem href="#">Dates</MenuItem>
      </Menu>,
    );

    act(() => {
      menuItemHandle.current?.focus();
    });

    const appleItem = screen.getByText("Apple");
    expect(appleItem).not.toHaveFocus();
  });

  it("should focus an interactive Submenu when the focus method on the ref handle is invoked", async () => {
    const user = userEvent.setup();
    const menuItemHandle = createRef<MenuItemHandle>();
    render(
      <Menu>
        <MenuItem submenu="Fruit">
          <MenuItem ref={menuItemHandle} href="#">
            Apple
          </MenuItem>
          <MenuItem href="#">Banana</MenuItem>
          <MenuItem href="#">Cherry</MenuItem>
          <MenuItem href="#">Dates</MenuItem>
        </MenuItem>
      </Menu>,
    );
    await user.tab();
    await user.keyboard("{Enter}");

    act(() => {
      menuItemHandle.current?.focus();
    });

    const appleItem = await screen.findByRole("link", { name: "Apple" });
    expect(appleItem).toHaveFocus();
  });

  it("should not open the `submenu` when initially opened via click, closed via mouseout and then non-related key pressed", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const submenuParentItem = screen.getByRole("button", { name: "Item One" });
    await user.click(submenuParentItem);
    await user.unhover(submenuParentItem);
    await user.keyboard("{arrowleft}");
    const submenuItem = screen.queryByRole("link", {
      name: "Submenu Item One",
    });

    expect(submenuItem).not.toBeInTheDocument();
  });

  it("should not open if an unrelated key is pressed", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const parentItem = screen.getByRole("listitem");
    const parentItemButton = within(parentItem).getByRole("button");
    act(() => {
      parentItemButton.focus();
    });
    await user.keyboard("{ArrowLeft}");

    const submenu = within(parentItem).queryByRole("list");
    expect(submenu).not.toBeInTheDocument();
  });

  it("should close when the user presses 'Escape'", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem>
            <Search value="foo" onChange={() => {}} />
          </MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const parentItem = screen.getByRole("listitem");
    const parentItemButton = within(parentItem).getByRole("button");

    await user.tab();
    await user.keyboard("{arrowdown}");
    await user.keyboard("{arrowdown}");
    await user.keyboard("{Escape}");

    const submenu = within(parentItem).queryByRole("list");
    expect(submenu).not.toBeInTheDocument();
    expect(parentItemButton).toHaveFocus();
  });

  it("should not close when the user presses 'Enter' and focus is on input", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem>
            <Search value="foo" onChange={() => {}} />
          </MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const parentItem = screen.getByRole("listitem");

    await user.tab();
    await user.keyboard("{arrowdown}");
    await user.keyboard("{arrowdown}");
    await user.keyboard("{arrowdown}");

    expect(screen.getByDisplayValue("foo")).toHaveFocus();
    await user.keyboard("{Enter}");

    const submenu = within(parentItem).queryByRole("list");
    expect(submenu).toBeVisible();
    expect(screen.getByDisplayValue("foo")).toHaveFocus();
  });

  it("should close when the user presses 'Enter' and focus is not on input", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem>
            <Search value="foo" onChange={() => {}} />
          </MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{arrowdown}");
    await user.keyboard("{Enter}");

    await waitFor(() => {
      const parentItem = screen.getByRole("listitem");
      const submenu = within(parentItem).queryByRole("list");
      expect(submenu).not.toBeInTheDocument();
    });
  });

  it.each([
    ["Enter", "{Enter}"],
    ["Space", " "],
  ])(
    "should close when the focus is on a button parent item and '%s' key is pressed",
    async (_, key) => {
      const user = userEvent.setup();
      render(
        <Menu>
          <MenuItem submenu="Item One">
            <MenuItem href="#">Submenu Item One</MenuItem>
            <MenuItem href="#">Submenu Item Two</MenuItem>
            <MenuItem href="#">Submenu Item Three</MenuItem>
          </MenuItem>
        </Menu>,
      );
      const parentItem = screen.getByRole("listitem");

      await user.tab();
      await user.keyboard(key);
      const submenu = within(parentItem).queryByRole("list");

      expect(submenu).toBeVisible();

      await user.keyboard(key);
      expect(submenu).not.toBeInTheDocument();
    },
  );

  it("should close when the parent is a link parent item and 'Space' key is pressed", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem href="#" submenu="Item One">
          <MenuItem href="#">Submenu Item One</MenuItem>
          <MenuItem href="#">Submenu Item Two</MenuItem>
          <MenuItem href="#">Submenu Item Three</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const parentItem = screen.getByRole("listitem");

    await user.tab();
    await user.keyboard(" ");
    const submenu = within(parentItem).queryByRole("list");

    expect(submenu).toBeVisible();

    await user.keyboard(" ");
    expect(submenu).not.toBeInTheDocument();
  });

  it("should not throw an error when a passed null `children`", () => {
    expect(() => {
      render(
        <Menu>
          <MenuItem submenu="test">
            {true && <MenuItem href="#">One</MenuItem>}
            {false && <MenuItem href="#">Two</MenuItem>}
          </MenuItem>
        </Menu>,
      );
    }).not.toThrow();
  });

  it("should call the `handleKeyDown` function when one is passed via `submenuContext`", () => {
    const handleKeyDown = jest.fn();
    const contextValues: StrictMenuContextType = {
      menuVariant: "white",
      setOpenSubmenuId: () => {},
      openSubmenuId: null,
      registerItem: () => {},
      unregisterItem: () => {},
    };

    render(
      <StrictMenuProvider value={contextValues}>
        <SubmenuContext.Provider value={{ handleKeyDown }}>
          <MenuItem href="#">Item One</MenuItem>
        </SubmenuContext.Provider>
      </StrictMenuProvider>,
    );
    const item = screen.getByRole("link", { name: "Item One" });
    fireEvent.keyDown(item, { key: "ArrowDown", code: "ArrowDown" });

    expect(handleKeyDown).toHaveBeenCalled();
  });

  it("should call onSubmenuOpen callback when submenu is opened on hover", async () => {
    const user = userEvent.setup();
    const onSubmenuOpenSpy = jest.fn();
    render(
      <Menu>
        <MenuItem submenu="Submenu" onSubmenuOpen={onSubmenuOpenSpy}>
          <MenuItem href="#">Submenu Item</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.hover(screen.getByRole("button", { name: "Submenu" }));

    expect(onSubmenuOpenSpy).toHaveBeenCalledTimes(1);
  });

  it("should call onSubmenuOpen callback when Space key is pressed with clickToOpen", async () => {
    const user = userEvent.setup();
    const onSubmenuOpenSpy = jest.fn();
    render(
      <Menu>
        <MenuItem
          submenu="Submenu"
          clickToOpen
          onSubmenuOpen={onSubmenuOpenSpy}
        >
          <MenuItem href="#">Submenu Item</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard(" ");

    expect(onSubmenuOpenSpy).toHaveBeenCalledTimes(1);
  });

  it("should call onSubmenuOpen callback when Enter key is pressed with clickToOpen", async () => {
    const user = userEvent.setup();
    const onSubmenuOpenSpy = jest.fn();
    render(
      <Menu>
        <MenuItem
          submenu="Submenu"
          clickToOpen
          onSubmenuOpen={onSubmenuOpenSpy}
        >
          <MenuItem href="#">Submenu Item</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{Enter}");

    expect(onSubmenuOpenSpy).toHaveBeenCalledTimes(1);
  });

  it("should call onSubmenuOpen callback when ArrowDown key is pressed with clickToOpen", async () => {
    const user = userEvent.setup();
    const onSubmenuOpenSpy = jest.fn();
    render(
      <Menu>
        <MenuItem
          submenu="Submenu"
          clickToOpen
          onSubmenuOpen={onSubmenuOpenSpy}
        >
          <MenuItem href="#">Submenu Item</MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.tab();
    await user.keyboard("{ArrowDown}");

    expect(onSubmenuOpenSpy).toHaveBeenCalledTimes(1);
  });

  it("should call onSubmenuClose callback when submenu is closed", async () => {
    const user = userEvent.setup();
    const onSubmenuCloseSpy = jest.fn();
    render(
      <Menu>
        <MenuItem submenu="Submenu" onSubmenuClose={onSubmenuCloseSpy}>
          <MenuItem href="#">Submenu Item</MenuItem>
        </MenuItem>
        <MenuItem href="#">Other Item</MenuItem>
      </Menu>,
    );

    // Open submenu by hovering
    await user.hover(screen.getByRole("button", { name: "Submenu" }));

    // Close submenu by moving to another item
    await user.hover(screen.getByRole("link", { name: "Other Item" }));

    expect(onSubmenuCloseSpy).toHaveBeenCalledTimes(1);
  });

  describe("item background", () => {
    const getItem = (name: string) =>
      screen
        .getAllByRole("listitem")
        .find((item) => item.textContent?.startsWith(name)) as HTMLElement;

    it.each([
      ["black", "var(--nav-primary-bg-default)"],
      ["white", "var(--nav-tertiary-bg-default)"],
    ] as const)(
      "gives a %s item's list item its background, so translucent hover colours layer over it",
      (variant, background) => {
        render(
          <Menu variant={variant}>
            <MenuItem href="#">Item</MenuItem>
          </Menu>,
        );

        expect(getItem("Item")).toHaveStyleRule("background-color", background);
      },
    );

    it.each([
      ["black", "var(--nav-primary-bg-default)", "var(--nav-primary-bg-child)"],
      [
        "white",
        "var(--nav-tertiary-bg-default)",
        "var(--nav-tertiary-bg-child)",
      ],
    ] as const)(
      "gives a %s parent's list item the child background while its submenu is open",
      async (variant, background, childBackground) => {
        const user = userEvent.setup();
        render(
          <Menu variant={variant}>
            <MenuItem submenu="Parent">
              <MenuItem href="#">Child</MenuItem>
            </MenuItem>
            <MenuItem href="#">Other</MenuItem>
          </Menu>,
        );

        expect(getItem("Parent")).toHaveStyleRule(
          "background-color",
          background,
        );

        await user.hover(screen.getByRole("button", { name: "Parent" }));
        expect(getItem("Parent")).toHaveStyleRule(
          "background-color",
          childBackground,
        );

        await user.hover(screen.getByRole("link", { name: "Other" }));
        expect(getItem("Parent")).toHaveStyleRule(
          "background-color",
          background,
        );
      },
    );

    it("leaves submenu items to the submenu's background", async () => {
      const user = userEvent.setup();
      render(
        <Menu variant="black">
          <MenuItem submenu="Parent">
            <MenuItem href="#">Child</MenuItem>
          </MenuItem>
        </Menu>,
      );

      await user.hover(screen.getByRole("button", { name: "Parent" }));
      expect(getItem("Child")).not.toHaveStyleRule(
        "background-color",
        expect.anything(),
      );
    });
  });

  it("should render with `icon`", () => {
    render(
      <Menu>
        <MenuItem submenu="Submenu" icon="settings">
          <MenuItem href="#">Item One</MenuItem>
        </MenuItem>
      </Menu>,
    );

    const icon = screen.getAllByTestId("icon")[0];

    expect(icon).toBeVisible();
    expect(icon).toHaveAttribute("data-element", "settings");
  });

  it("should set the correct `data-` tags as attributes on the menu item", () => {
    render(
      <Menu>
        <MenuItem submenu="Submenu" data-element="bar" data-role="baz" href="#">
          <MenuItem href="#">Item One</MenuItem>
        </MenuItem>
      </Menu>,
    );
    const item = screen.getByRole("listitem");

    expect(item).toHaveAttribute("data-component", "menu-item");
    expect(item).toHaveAttribute("data-element", "bar");
    expect(item).toHaveAttribute("data-role", "baz");
  });

  // coverage
  it("renders with 'alternate' `variant`", async () => {
    const user = userEvent.setup();
    render(
      <Menu>
        <MenuItem submenu="Submenu">
          <MenuItem variant="alternate" href="#">
            Item One
          </MenuItem>
        </MenuItem>
      </Menu>,
    );

    await user.hover(screen.getByRole("button", { name: "Submenu" }));

    expect(screen.getByTestId("menu-item-wrapper")).toHaveStyleRule(
      "background-color",
      "var(--nav-tertiary-bg-child-alt)",
    );
  });

  // coverage
  it("renders items within submenu in MenuFullscreen with expected width", () => {
    render(
      <Menu>
        <MenuFullscreen isOpen onClose={() => {}}>
          <MenuItem submenu="Submenu">
            <MenuItem href="#" data-role="test-item">
              Item One
            </MenuItem>
          </MenuItem>
        </MenuFullscreen>
      </Menu>,
    );

    expect(screen.getByTestId("test-item")).toHaveStyle({ width: "100%" });
  });
});

test("should throw when `children` passed and `submenu` is an empty string", () => {
  const consoleSpy = jest
    .spyOn(global.console, "error")
    .mockImplementation(() => {});

  expect(() => {
    render(
      <Menu>
        <MenuItem submenu="">Item One</MenuItem>
      </Menu>,
    );
  }).toThrow(
    "You should not pass `children` when `submenu` is an empty string",
  );

  consoleSpy.mockRestore();
});
