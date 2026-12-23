import React from "react";
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { VerticalMenu, VerticalMenuItem } from ".";
import logger from "../../__internal__/utils/logger";
import Dialog from "../dialog";
import CarbonProvider from "../carbon-provider";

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
  it("keeps a dialog rendered by a flyout child mounted while tabbing and activating its link", async () => {
    const user = userEvent.setup();
    const DialogAction = () => {
      const [open, setOpen] = React.useState(false);
      const [clicks, setClicks] = React.useState(0);
      return (
        <>
          <VerticalMenuItem
            title="Open child dialog"
            onClick={() => setOpen(true)}
          />
          <Dialog
            title="Child dialog"
            open={open}
            onCancel={() => setOpen(false)}
          >
            <a
              href="#dialog-link"
              onClick={(event) => {
                event.preventDefault();
                setClicks((count) => count + 1);
              }}
            >
              Dialog link
            </a>
            <button type="button">Next dialog control</button>
            <output aria-label="Dialog link activations">{clicks}</output>
          </Dialog>
        </>
      );
    };
    render(
      <CarbonProvider>
        <VerticalMenu collapsed>
          <VerticalMenuItem title="Parent" iconType="home">
            <DialogAction />
          </VerticalMenuItem>
        </VerticalMenu>
      </CarbonProvider>,
    );
    const parent = screen.getByRole("button", { name: "Parent" });
    act(() => parent.focus());
    await user.keyboard("{Enter}{Enter}");
    const link = screen.getByRole("link", { name: "Dialog link" });
    act(() => link.focus());
    await user.tab();
    expect(
      screen.getByRole("button", { name: "Next dialog control" }),
    ).toHaveFocus();
    await user.tab({ shift: true });
    expect(link).toHaveFocus();
    await user.click(link);
    expect(
      screen.getByRole("status", { name: "Dialog link activations" }),
    ).toHaveTextContent("1");
    expect(screen.getByRole("dialog", { name: "Child dialog" })).toBeVisible();
    expect(screen.getByTestId("vertical-menu-flyout")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await waitFor(() =>
      expect(
        screen.queryByRole("dialog", { name: "Child dialog" }),
      ).not.toBeInTheDocument(),
    );
    expect(screen.getByRole("group", { name: "Parent" })).toBeVisible();
  });

  it("lets the pointer enter and leave a label without dismissing it when returning to its trigger", async () => {
    const user = userEvent.setup();
    render(
      <VerticalMenu collapsed>
        <VerticalMenuItem title="Home" iconType="home" href="#home" />
      </VerticalMenu>,
    );
    const home = screen.getByRole("link", { name: "Home" });
    await user.hover(home);
    const label = screen.getByTestId("vertical-menu-item-label");
    fireEvent.mouseOut(home, { relatedTarget: label });
    expect(label).toBeVisible();
    fireEvent.mouseOut(label, { relatedTarget: home });
    expect(label).toBeVisible();
    fireEvent.mouseOut(home, { relatedTarget: label });
    fireEvent.mouseOut(label, { relatedTarget: document.body });
    expect(
      screen.queryByTestId("vertical-menu-item-label"),
    ).not.toBeInTheDocument();
  });

  it("labels a static collapsed item and handles Escape dispatched at the document", async () => {
    const user = userEvent.setup();
    render(
      <VerticalMenu collapsed>
        <VerticalMenuItem
          title="Static item"
          iconType="home"
          data-role="static-item"
        />
      </VerticalMenu>,
    );
    await user.hover(screen.getByTestId("static-item"));
    expect(screen.getByTestId("vertical-menu-item-label")).toHaveTextContent(
      "Static item",
    );
    fireEvent.keyUp(document, { key: "Escape" });
    expect(
      screen.queryByTestId("vertical-menu-item-label"),
    ).not.toBeInTheDocument();
  });

  const switchableMenu = (collapsed: boolean) => (
    <VerticalMenu aria-label="Navigation" collapsed={collapsed}>
      <VerticalMenuItem iconType="home" title="Home" href="#home" />
      <VerticalMenuItem iconType="bullet_list" title="Transactions" defaultOpen>
        <VerticalMenuItem title="Draft" href="#draft" />
      </VerticalMenuItem>
    </VerticalMenu>
  );

  it("closes an open flyout on expansion and preserves the inline open state", async () => {
    const user = userEvent.setup();
    const { rerender } = render(switchableMenu(true));
    await user.click(screen.getByRole("button", { name: "Transactions" }));
    expect(screen.getByRole("group", { name: "Transactions" })).toBeVisible();

    rerender(switchableMenu(false));
    expect(
      screen.queryByRole("group", { name: "Transactions" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("navigation")).toContainElement(
      screen.getByRole("link", { name: "Draft" }),
    );
    expect(
      screen.getByRole("button", { name: "Transactions" }),
    ).toHaveAttribute("aria-expanded", "true");

    rerender(switchableMenu(true));
    expect(
      screen.queryByRole("group", { name: "Transactions" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("link", { name: "Draft" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Transactions" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("clears a visible label when expanded without showing it again on collapse", async () => {
    const user = userEvent.setup();
    const { rerender } = render(switchableMenu(true));
    const label = () =>
      screen.queryByText("Home", {
        selector: '[data-role="vertical-menu-item-label"]',
      });
    await user.hover(screen.getByRole("link", { name: "Home" }));
    expect(label()).toBeVisible();

    rerender(switchableMenu(false));
    expect(label()).not.toBeInTheDocument();
    expect(screen.getByText("Home")).toBeVisible();

    rerender(switchableMenu(true));
    expect(label()).not.toBeInTheDocument();
  });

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

  it("dismisses a focused item's label on Escape but not other keys", async () => {
    const user = userEvent.setup();
    renderCollapsed();
    const home = screen.getByRole("link", { name: "Home" });
    const label = () =>
      screen.queryByText("Home", {
        selector: '[data-role="vertical-menu-item-label"]',
      });

    await user.tab();
    expect(home).toHaveFocus();
    expect(label()).toBeVisible();

    await user.keyboard("{ArrowRight}");
    expect(label()).toBeVisible();

    await user.keyboard("{Escape}");
    expect(label()).not.toBeInTheDocument();
    expect(home).toHaveFocus();
  });

  it("shows only the hovered label and restores the focused label after hover ends", async () => {
    const user = userEvent.setup();
    renderCollapsed();
    const home = screen.getByRole("link", { name: "Home" });
    const banking = screen.getByRole("link", { name: "Banking" });
    await user.tab();
    expect(screen.getAllByTestId("vertical-menu-item-label")).toHaveLength(1);
    expect(screen.getByTestId("vertical-menu-item-label")).toHaveTextContent(
      "Home",
    );

    await user.hover(banking);
    expect(screen.getAllByTestId("vertical-menu-item-label")).toHaveLength(1);
    expect(screen.getByTestId("vertical-menu-item-label")).toHaveTextContent(
      "Banking",
    );
    expect(home).toHaveFocus();

    await user.unhover(banking);
    expect(screen.getAllByTestId("vertical-menu-item-label")).toHaveLength(1);
    expect(screen.getByTestId("vertical-menu-item-label")).toHaveTextContent(
      "Home",
    );
    expect(home).toHaveFocus();
  });

  it("does not restore a focused label dismissed with Escape after hovering another item", async () => {
    const user = userEvent.setup();
    renderCollapsed();
    await user.tab();
    await user.keyboard("{Escape}");
    expect(screen.queryAllByTestId("vertical-menu-item-label")).toHaveLength(0);
    const banking = screen.getByRole("link", { name: "Banking" });
    await user.hover(banking);
    expect(screen.getByTestId("vertical-menu-item-label")).toHaveTextContent(
      "Banking",
    );
    await user.unhover(banking);
    expect(screen.queryAllByTestId("vertical-menu-item-label")).toHaveLength(0);
    expect(screen.getByRole("link", { name: "Home" })).toHaveFocus();
  });

  it("keeps both labels dismissed after Escape until the pointer re-enters", async () => {
    const user = userEvent.setup();
    renderCollapsed();
    await user.tab();
    const banking = screen.getByRole("link", { name: "Banking" });
    await user.hover(banking);
    await user.keyboard("{Escape}");
    expect(screen.queryAllByTestId("vertical-menu-item-label")).toHaveLength(0);
    await user.unhover(banking);
    expect(screen.queryAllByTestId("vertical-menu-item-label")).toHaveLength(0);
    await user.hover(banking);
    expect(screen.getByRole("link", { name: "Home" })).toHaveFocus();
    expect(screen.getAllByTestId("vertical-menu-item-label")).toHaveLength(1);
    expect(screen.getByTestId("vertical-menu-item-label")).toHaveTextContent(
      "Banking",
    );
  });

  it("restores the focused label if the hovered item is removed", async () => {
    const user = userEvent.setup();
    const menu = (showBanking: boolean) => (
      <VerticalMenu collapsed>
        <VerticalMenuItem title="Home" iconType="home" href="#home" />
        {showBanking && (
          <VerticalMenuItem title="Banking" iconType="bank" href="#banking" />
        )}
      </VerticalMenu>
    );
    const { rerender } = render(menu(true));
    await user.tab();
    await user.hover(screen.getByRole("link", { name: "Banking" }));
    expect(screen.getByTestId("vertical-menu-item-label")).toHaveTextContent(
      "Banking",
    );
    rerender(menu(false));
    expect(
      await screen.findByTestId("vertical-menu-item-label"),
    ).toHaveTextContent("Home");
    expect(screen.getAllByTestId("vertical-menu-item-label")).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Home" })).toHaveFocus();
  });

  it("dismisses a hovered label without moving focus and shows it again on re-entry", async () => {
    const user = userEvent.setup();
    const escapeHandler = jest.fn();
    render(
      <>
        <input
          aria-label="Outside the navigation"
          onKeyUp={(event) => {
            if (event.key === "Escape") escapeHandler();
          }}
        />
        <VerticalMenu collapsed>
          <VerticalMenuItem iconType="home" title="Home" href="#home" />
        </VerticalMenu>
      </>,
    );
    const input = screen.getByRole("textbox", {
      name: "Outside the navigation",
    });
    const home = screen.getByRole("link", { name: "Home" });
    const label = () =>
      screen.queryByText("Home", {
        selector: '[data-role="vertical-menu-item-label"]',
      });

    await user.click(input);
    await user.hover(home);
    expect(label()).toBeVisible();
    expect(input).toHaveFocus();

    await user.keyboard("{ArrowRight}");
    expect(label()).toBeVisible();
    await user.keyboard("{Escape}");
    expect(label()).not.toBeInTheDocument();
    expect(input).toHaveFocus();

    await user.unhover(home);
    expect(escapeHandler).toHaveBeenCalledTimes(1);
    await user.hover(home);
    expect(label()).toBeVisible();
    expect(input).toHaveFocus();
  });

  it("leaves Escape to the focused control when focus has moved outside an open flyout", async () => {
    const user = userEvent.setup();
    const escapeHandler = jest.fn();
    render(
      <>
        <input
          aria-label="Outside the flyout"
          onKeyUp={(event) => {
            if (event.key === "Escape") escapeHandler();
          }}
        />
        <VerticalMenu collapsed>
          <VerticalMenuItem title="Parent" iconType="home">
            <VerticalMenuItem title="Child" href="#child" />
          </VerticalMenuItem>
        </VerticalMenu>
      </>,
    );
    const parent = screen.getByRole("button", { name: "Parent" });
    act(() => parent.focus());
    await user.keyboard("{Enter}");
    expect(screen.getByRole("link", { name: "Child" })).toHaveFocus();
    const input = screen.getByRole("textbox", { name: "Outside the flyout" });
    act(() => input.focus());
    await user.keyboard("{Escape}");
    expect(
      screen.queryByRole("group", { name: "Parent" }),
    ).not.toBeInTheDocument();
    expect(input).toHaveFocus();
    expect(escapeHandler).toHaveBeenCalledTimes(1);
  });

  it("does not consume Escape from another control inside the same navigation", async () => {
    const user = userEvent.setup();
    const handleEscape = jest.fn();
    render(
      <VerticalMenu collapsed>
        <VerticalMenuItem title="Home" iconType="home" href="#home" />
        <li>
          <button
            type="button"
            onKeyUp={(event) => {
              if (event.key === "Escape") handleEscape();
            }}
          >
            Other navigation control
          </button>
        </li>
      </VerticalMenu>,
    );
    const control = screen.getByRole("button", {
      name: "Other navigation control",
    });
    act(() => control.focus());
    await user.hover(screen.getByRole("link", { name: "Home" }));
    expect(screen.getByTestId("vertical-menu-item-label")).toHaveTextContent(
      "Home",
    );

    await user.keyboard("{Escape}");
    expect(handleEscape).toHaveBeenCalledTimes(1);
    expect(control).toHaveFocus();
    expect(screen.queryAllByTestId("vertical-menu-item-label")).toHaveLength(0);
  });

  it("ignores Escape from a separate dialog while a hover label is open", async () => {
    const user = userEvent.setup();
    const escapeHandler = jest.fn();
    render(
      <>
        <VerticalMenu collapsed>
          <VerticalMenuItem title="Home" iconType="home" href="#home" />
        </VerticalMenu>
        <div role="dialog" aria-label="Separate dialog">
          <input
            aria-label="Dialog input"
            onKeyUp={(event) => {
              if (event.key === "Escape") escapeHandler();
            }}
          />
        </div>
      </>,
    );
    const input = screen.getByRole("textbox", { name: "Dialog input" });
    act(() => input.focus());
    await user.hover(screen.getByRole("link", { name: "Home" }));
    const label = screen.getByText("Home", {
      selector: '[data-role="vertical-menu-item-label"]',
    });
    await user.keyboard("{Escape}");
    expect(label).toBeVisible();
    expect(input).toHaveFocus();
    expect(escapeHandler).toHaveBeenCalledTimes(1);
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

  it("closes on Escape from a portalled flyout child and restores focus to the trigger", async () => {
    const user = userEvent.setup();
    renderCollapsed();
    const parent = screen.getByRole("button", { name: "Transactions" });
    act(() => parent.focus());
    await user.keyboard("{Enter}");
    expect(screen.getByRole("link", { name: "Draft" })).toHaveFocus();

    await user.keyboard("{Escape}");

    expect(screen.queryByRole("group")).not.toBeInTheDocument();
    expect(parent).toHaveAttribute("aria-expanded", "false");
    expect(parent).toHaveFocus();
  });

  it("ignores Escape dispatched outside the trigger and flyout while the flyout is open", async () => {
    const user = userEvent.setup();
    renderCollapsed();
    const parent = screen.getByRole("button", { name: "Transactions" });
    await user.click(parent);
    const outside = screen.getByRole("link", { name: "Banking" });

    // Dispatch without moving focus, since an outside focus event closes the flyout.
    expect(fireEvent.keyUp(outside, { key: "Escape" })).toBe(true);

    expect(screen.getByRole("group", { name: "Transactions" })).toBeVisible();
    expect(parent).toHaveAttribute("aria-expanded", "true");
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

  it("closes a clicked flyout when tabbing to another parent and opening it with the keyboard", async () => {
    const user = userEvent.setup();
    render(
      <VerticalMenu collapsed>
        <VerticalMenuItem title="First">
          <VerticalMenuItem title="First child" href="#first" />
        </VerticalMenuItem>
        <VerticalMenuItem title="Second">
          <VerticalMenuItem title="Second child" href="#second" />
        </VerticalMenuItem>
      </VerticalMenu>,
    );
    const first = screen.getByRole("button", { name: "First" });
    const second = screen.getByRole("button", { name: "Second" });

    await user.click(first);
    expect(screen.getByRole("group", { name: "First" })).toBeVisible();
    await user.tab();

    expect(second).toHaveFocus();
    expect(screen.queryByRole("group")).not.toBeInTheDocument();
    expect(first).toHaveAttribute("aria-expanded", "false");
    await user.keyboard("{Enter}");

    expect(screen.getAllByRole("group")).toHaveLength(1);
    expect(screen.getByRole("group", { name: "Second" })).toBeVisible();
    expect(screen.getByRole("link", { name: "Second child" })).toHaveFocus();
  });

  it("keeps the flyout open when focus moves between its trigger and portalled children", async () => {
    const user = userEvent.setup();
    renderCollapsed();
    const parent = screen.getByRole("button", { name: "Transactions" });
    await user.click(parent);

    act(() => screen.getByRole("link", { name: "Draft" }).focus());
    expect(screen.getByRole("group", { name: "Transactions" })).toBeVisible();
    act(() => parent.focus());
    expect(screen.getByRole("group", { name: "Transactions" })).toBeVisible();
    expect(parent).toHaveFocus();
  });

  it("includes custom focusable controls in flyout keyboard navigation", async () => {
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
    expect(screen.getByRole("button", { name: "Custom" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("button", { name: "Custom" })).toHaveFocus();
  });

  it("skips static, disabled, hidden and negative-tabindex entries in the flyout", async () => {
    const user = userEvent.setup();
    render(
      <VerticalMenu collapsed>
        <VerticalMenuItem title="Parent" iconType="home">
          <VerticalMenuItem title="Section heading" />
          <li>
            <button type="button" disabled>
              Disabled
            </button>
          </li>
          <li hidden>
            <a href="#hidden">Hidden</a>
          </li>
          <li style={{ display: "none" }}>
            <a href="#css-hidden">CSS hidden</a>
          </li>
          <li style={{ visibility: "hidden" }}>
            <a href="#invisible">Invisible</a>
          </li>
          <li>
            <a href="#skipped" tabIndex={-1}>
              Skipped
            </a>
          </li>
          <VerticalMenuItem title="First" href="#first" />
          <VerticalMenuItem title="Last" href="#last" />
        </VerticalMenuItem>
      </VerticalMenu>,
    );
    act(() => screen.getByRole("button", { name: "Parent" }).focus());
    await user.keyboard("{Enter}");
    expect(screen.getByRole("link", { name: "First" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "Last" })).toHaveFocus();
    await user.tab();
    expect(screen.getByRole("link", { name: "First" })).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("link", { name: "Last" })).toHaveFocus();
  });

  it("does not trap Tab when a flyout has no focusable content", async () => {
    const user = userEvent.setup();
    render(
      <VerticalMenu collapsed>
        <VerticalMenuItem title="Parent" iconType="home">
          <VerticalMenuItem title="Section heading" />
        </VerticalMenuItem>
      </VerticalMenu>,
    );
    act(() => screen.getByRole("button", { name: "Parent" }).focus());
    await user.keyboard("{Enter}");
    const flyout = screen.getByRole("group", { name: "Parent" });
    expect(flyout).toHaveFocus();
    await user.tab();
    expect(flyout).not.toHaveFocus();
  });

  it("keeps custom links named and labelled without forwarded refs or event props", async () => {
    const user = userEvent.setup();
    const CustomLink = ({
      to,
      children,
      className,
    }: {
      to: string;
      children?: React.ReactNode;
      className?: string;
    }) => (
      <a href={to} className={className}>
        {children}
      </a>
    );
    render(
      <VerticalMenu collapsed>
        <VerticalMenuItem
          title="Custom link"
          iconType="home"
          component={CustomLink}
          to="#custom"
        />
      </VerticalMenu>,
    );
    const link = screen.getByRole("link", { name: "Custom link" });
    await user.hover(link);
    expect(
      screen.getByText("Custom link", {
        selector: '[data-role="vertical-menu-item-label"]',
      }),
    ).toBeVisible();
    await user.unhover(link);
    await user.tab();
    expect(link).toHaveFocus();
    expect(
      screen.getByText("Custom link", {
        selector: '[data-role="vertical-menu-item-label"]',
      }),
    ).toBeVisible();
  });

  it("restores focus to the parent when a client-side link closes the flyout", async () => {
    const user = userEvent.setup();
    render(
      <VerticalMenu collapsed>
        <VerticalMenuItem title="Parent" iconType="home">
          <VerticalMenuItem
            title="Destination"
            href="#destination"
            onClick={(event) => event.preventDefault()}
          />
        </VerticalMenuItem>
      </VerticalMenu>,
    );
    const parent = screen.getByRole("button", { name: "Parent" });
    act(() => parent.focus());
    await user.keyboard("{Enter}");
    expect(screen.getByRole("link", { name: "Destination" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(
      screen.queryByRole("group", { name: "Parent" }),
    ).not.toBeInTheDocument();
    expect(parent).toHaveFocus();
  });

  it("preserves focus moved to page content by a client-side navigation handler", async () => {
    const user = userEvent.setup();
    render(
      <>
        <h1 tabIndex={-1}>Destination heading</h1>
        <VerticalMenu collapsed>
          <VerticalMenuItem title="Parent" iconType="home">
            <VerticalMenuItem
              title="Destination"
              href="#destination"
              onClick={(event) => {
                event.preventDefault();
                screen
                  .getByRole("heading", { name: "Destination heading" })
                  .focus();
              }}
            />
          </VerticalMenuItem>
        </VerticalMenu>
      </>,
    );
    act(() => screen.getByRole("button", { name: "Parent" }).focus());
    await user.keyboard("{Enter}{Enter}");
    expect(
      screen.queryByRole("group", { name: "Parent" }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Destination heading" }),
    ).toHaveFocus();
  });

  it.each([false, true])(
    "recognizes active callbacks on hidden descendants with defaultOpen=%s",
    (defaultOpen) => {
      render(
        <VerticalMenu collapsed>
          <VerticalMenuItem title="Parent" iconType="home">
            <VerticalMenuItem
              title="Active child"
              href="#active"
              defaultOpen={defaultOpen}
              active={(isOpen) => isOpen === defaultOpen}
            />
          </VerticalMenuItem>
        </VerticalMenu>,
      );
      expect(screen.getByRole("button", { name: "Parent" })).toHaveStyleRule(
        "content",
        '""',
        { modifier: "&:before" },
      );
    },
  );

  it("does not mark a parent active when a hidden descendant callback returns false", () => {
    render(
      <VerticalMenu collapsed>
        <VerticalMenuItem title="Parent" iconType="home">
          <VerticalMenuItem
            title="Inactive child"
            href="#inactive"
            active={() => false}
          />
        </VerticalMenuItem>
      </VerticalMenu>,
    );
    expect(screen.getByRole("button", { name: "Parent" })).not.toHaveStyleRule(
      "content",
      '""',
      { modifier: "&:before" },
    );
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

  it("preserves the flyout and its action while interacting with a separate dialog", async () => {
    const user = userEvent.setup();
    const handleAction = jest.fn();
    render(
      <>
        <VerticalMenu collapsed>
          <VerticalMenuItem title="Parent" iconType="home">
            <VerticalMenuItem title="Flyout action" onClick={() => {}} />
          </VerticalMenuItem>
        </VerticalMenu>
        <div role="dialog" aria-label="Separate dialog">
          <button type="button" onClick={handleAction}>
            Dialog action
          </button>
        </div>
      </>,
    );
    act(() => screen.getByRole("button", { name: "Parent" }).focus());
    await user.keyboard("{Enter}");
    expect(screen.getByRole("button", { name: "Flyout action" })).toHaveFocus();

    const dialogAction = screen.getByRole("button", { name: "Dialog action" });
    await user.click(dialogAction);
    expect(handleAction).toHaveBeenCalledTimes(1);
    expect(dialogAction).toHaveFocus();
    expect(screen.getByRole("group", { name: "Parent" })).toBeVisible();
    expect(
      screen.getByRole("button", { name: "Flyout action" }),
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
