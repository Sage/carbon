import React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { VerticalMenu, VerticalMenuItem } from ".";
import logger from "../../__internal__/utils/logger";

describe("VerticalMenu", () => {
  it("logs error if not within VerticalMenu or VerticalMenuFullscreen", () => {
    const loggerSpy = jest.spyOn(logger, "error").mockImplementation(() => {});

    render(<VerticalMenuItem title="Item1" />);

    expect(loggerSpy).toHaveBeenCalledWith(
      expect.stringContaining(
        "Carbon VerticalMenu: Context not found. Have you wrapped your Carbon subcomponents properly? See stack trace for more details.",
      ),
    );

    loggerSpy.mockRestore();
  });

  it("does not log error if within VerticalMenu", () => {
    const loggerSpy = jest.spyOn(logger, "error").mockImplementation(() => {});

    render(
      <VerticalMenu>
        <VerticalMenuItem title="Item1" />
      </VerticalMenu>,
    );

    expect(loggerSpy).not.toHaveBeenCalled();

    loggerSpy.mockRestore();
  });

  it("does not log error if within VerticalMenuFullScreen", () => {
    const loggerSpy = jest.spyOn(logger, "error").mockImplementation(() => {});

    render(
      <VerticalMenu>
        <VerticalMenuItem title="Item1" />
      </VerticalMenu>,
    );

    expect(loggerSpy).not.toHaveBeenCalled();

    loggerSpy.mockRestore();
  });

  it("should accept aria-label prop", () => {
    render(
      <VerticalMenu aria-label="test">
        <VerticalMenuItem title="Item1" />
      </VerticalMenu>,
    );

    expect(screen.getByRole("navigation")).toHaveAttribute(
      "aria-label",
      "test",
    );
  });

  it("should accept aria-labelledby prop", () => {
    render(
      <VerticalMenu aria-labelledby="test">
        <VerticalMenuItem title="Item1" />
      </VerticalMenu>,
    );

    expect(screen.getByRole("navigation")).toHaveAttribute(
      "aria-labelledby",
      "test",
    );
  });

  it("should render with a custom width", () => {
    render(
      <VerticalMenu width="100px">
        <VerticalMenuItem title="Item1" />
      </VerticalMenu>,
    );

    expect(screen.getByRole("navigation")).toHaveStyle({
      width: "100px",
    });
  });

  it("should render with a custom height", () => {
    render(
      <VerticalMenu height="100px">
        <VerticalMenuItem title="Item1" />
      </VerticalMenu>,
    );

    expect(screen.getByRole("navigation")).toHaveStyle({
      height: "100px",
    });
  });

  it("should have the expected data attributes", () => {
    render(
      <VerticalMenu data-element="foo" data-role="bar">
        <VerticalMenuItem title="Item1" />
      </VerticalMenu>,
    );

    const menu = screen.getByRole("navigation");

    expect(menu).toHaveAttribute("data-component", "vertical-menu");
    expect(menu).toHaveAttribute("data-element", "foo");
    expect(menu).toHaveAttribute("data-role", "bar");
  });
});

describe("VerticalMenu when collapsed", () => {
  const renderCollapsed = (collapsed = true) =>
    render(
      <VerticalMenu aria-label="Navigation" collapsed={collapsed}>
        <VerticalMenuItem iconType="home" title="Home" href="#home" />
        <VerticalMenuItem iconType="bullet_list" title="Transactions">
          <VerticalMenuItem title="Draft" href="#draft" />
          <VerticalMenuItem title="Completed" href="#completed" active />
        </VerticalMenuItem>
        <VerticalMenuItem iconType="bank" title="Banking" href="#banking" />
      </VerticalMenu>,
    );

  it("narrows to the collapsed width, and back", () => {
    const { rerender } = renderCollapsed();
    expect(screen.getByRole("navigation")).toHaveStyle({ width: "64px" });
    rerender(
      <VerticalMenu aria-label="Navigation" collapsed={false} width="260px">
        <VerticalMenuItem iconType="home" title="Home" href="#home" />
      </VerticalMenu>,
    );
    expect(screen.getByRole("navigation")).toHaveStyle({ width: "260px" });
  });

  it("shows top-level items icon-only, named by their title", () => {
    renderCollapsed();
    const home = screen.getByRole("link", { name: "Home" });
    expect(home).toHaveAttribute("aria-label", "Home");
    expect(screen.queryByText("Home")).not.toBeInTheDocument();
    // Children are not expanded inline on the rail.
    expect(
      screen.queryByRole("link", { name: "Draft" }),
    ).not.toBeInTheDocument();
  });

  it("shows an item's title beside it on hover", async () => {
    const user = userEvent.setup();
    renderCollapsed();
    await user.hover(screen.getByRole("link", { name: "Banking" }));
    expect(
      await screen.findByText("Banking", {
        selector: '[data-role="vertical-menu-item-label"]',
      }),
    ).toBeVisible();
    await user.unhover(screen.getByRole("link", { name: "Banking" }));
    expect(
      screen.queryByText("Banking", {
        selector: '[data-role="vertical-menu-item-label"]',
      }),
    ).not.toBeInTheDocument();
  });

  it("opens a parent's children in a flyout, and closes it on Escape", async () => {
    const user = userEvent.setup();
    renderCollapsed();
    const parent = screen.getByRole("button", { name: "Transactions" });
    expect(parent).toHaveAttribute("aria-expanded", "false");
    await user.click(parent);
    expect(parent).toHaveAttribute("aria-expanded", "true");
    const flyout = screen.getByRole("group", { name: "Transactions" });
    expect(parent).toHaveAttribute("aria-controls", flyout.id);
    expect(screen.getByRole("link", { name: "Draft" })).toBeVisible();
    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("group", { name: "Transactions" }),
    ).not.toBeInTheDocument();
    expect(parent).toHaveFocus();
  });

  it("moves focus into the flyout when opened from the keyboard, and keeps Tab inside it", async () => {
    const user = userEvent.setup();
    renderCollapsed();
    act(() => screen.getByRole("button", { name: "Transactions" }).focus());
    await user.keyboard("{Enter}");
    expect(screen.getByRole("link", { name: "Draft" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "Completed" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "Draft" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("link", { name: "Completed" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("link", { name: "Draft" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("link", { name: "Completed" })).toHaveFocus();
  });

  it("leaves Tab alone in a flyout without menu items", async () => {
    const user = userEvent.setup();
    render(
      <VerticalMenu aria-label="Navigation" collapsed>
        <VerticalMenuItem iconType="bullet_list" title="Transactions">
          <li>
            <button type="button">Custom</button>
          </li>
        </VerticalMenuItem>
      </VerticalMenu>,
    );
    act(() => screen.getByRole("button", { name: "Transactions" }).focus());
    await user.keyboard("{Enter}");
    act(() => screen.getByRole("button", { name: "Custom" }).focus());
    await user.tab();
    expect(screen.getByRole("button", { name: "Custom" })).not.toHaveFocus();
  });

  it("keeps the flyout open on a click inside it that is not a link", async () => {
    const user = userEvent.setup();
    renderCollapsed();
    await user.click(screen.getByRole("button", { name: "Transactions" }));
    await user.click(screen.getByRole("group", { name: "Transactions" }));
    expect(
      screen.getByRole("group", { name: "Transactions" }),
    ).toBeInTheDocument();
  });

  it("closes the flyout on a click outside it, or on one of its links", async () => {
    const user = userEvent.setup();
    renderCollapsed();
    await user.click(screen.getByRole("button", { name: "Transactions" }));
    await user.click(document.body);
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Transactions" }));
    await user.click(screen.getByRole("link", { name: "Draft" }));
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
  });

  it("marks a parent active while one of its children is", () => {
    renderCollapsed();
    expect(
      screen.getByRole("button", { name: "Transactions" }),
    ).toHaveStyleRule("content", '""', { modifier: "&:before" });
  });

  it("moves the active marker from the parent to the child while the flyout is open", async () => {
    const user = userEvent.setup();
    renderCollapsed();
    const parent = screen.getByRole("button", { name: "Transactions" });
    await user.click(parent);
    expect(parent).not.toHaveStyleRule("content", '""', {
      modifier: "&:before",
    });
    expect(screen.getByRole("link", { name: "Completed" })).toHaveStyleRule(
      "content",
      '""',
      { modifier: "&:before" },
    );
  });

  it("marks a closed accordion parent active while one of its children is, when expanded", async () => {
    const user = userEvent.setup();
    renderCollapsed(false);
    const parent = screen.getByRole("button", { name: "Transactions" });
    expect(parent).toHaveStyleRule("content", '""', { modifier: "&:before" });

    await user.click(parent);
    expect(parent).not.toHaveStyleRule("content", '""', {
      modifier: "&:before",
    });
    expect(screen.getByRole("link", { name: "Completed" })).toHaveStyleRule(
      "content",
      '""',
      { modifier: "&:before" },
    );
  });
});
