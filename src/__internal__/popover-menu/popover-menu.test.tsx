import React from "react";
import { flushSync } from "react-dom";
import {
  render,
  renderHook,
  screen,
  waitFor,
  fireEvent,
  act,
} from "@testing-library/react";
import PopoverMenu, {
  FocusableHandle,
  PopoverMenuProps,
  getSubmenuOffset,
  menuPopoverMiddleware,
} from "./popover-menu.component";
import {
  MenuItem,
  MenuItemDivider,
  MenuItemHeading,
  MenuItemLeading,
  MenuItemLabel,
  MenuItemSubtext,
} from "./menu-item";
import userEvent from "@testing-library/user-event";
import Button from "../../components/button/__next__";
import Icon from "../../components/icon";
import { PopoverControlProps } from "./contexts";
import * as floatingUi from "@floating-ui/react-dom";
import { useHandleDropdownMenuKeyDown } from "./hooks";
import { mockMatchMedia } from "../../__spec_helper__/__internal__/test-utils";

interface AdditionalControlProps extends PopoverControlProps {
  onClick?: () => void;
  onKeyDown?: (e: React.KeyboardEvent) => void;
}

const popoverControlButton = (
  ref: Readonly<React.RefObject<HTMLButtonElement | null>>,
  props: AdditionalControlProps,
) => (
  <Button {...props} ref={ref}>
    Button label
  </Button>
);

const popoverControlInput = (
  ref: Readonly<React.RefObject<HTMLInputElement | null>>,
  props: AdditionalControlProps,
) => <input aria-label="combobox-label" {...props} ref={ref} />;

const buttonChildren = (
  <>
    <Button>Item 1</Button>
    <Button>Item 2</Button>
    <Button>Item 3</Button>
  </>
);

test("includes flip middleware by default and removes it when disabled", () => {
  expect(menuPopoverMiddleware().map(({ name }) => name)).toContain("flip");
  expect(
    menuPopoverMiddleware({ flipEnabled: false }).map(({ name }) => name),
  ).not.toContain("flip");
});

const renderPopoverMenu = <TRef extends FocusableHandle = HTMLElement>({
  open = false,
  children,
  onOpen = () => {},
  onClose = () => {},
  popoverControl = popoverControlInput as unknown as PopoverMenuProps<TRef>["popoverControl"],
  ...props
}: Partial<PopoverMenuProps<TRef>> = {}) => {
  return render(
    <PopoverMenu<TRef>
      open={open}
      onOpen={onOpen}
      onClose={onClose}
      popoverControl={(ref, controlProps) => {
        return popoverControl(ref, {
          ...controlProps,
          onKeyDown: (e) => {
            if (e.key === "Enter") onOpen();
          },
        } as AdditionalControlProps);
      }}
      {...props}
    >
      {children ?? (
        <>
          <MenuItem id="item-1">
            <MenuItemLeading>
              <Icon type="home" />
            </MenuItemLeading>
            <MenuItemLabel prefix="Item: ">1</MenuItemLabel>
            <MenuItemSubtext>Subtext</MenuItemSubtext>
          </MenuItem>
          <MenuItemDivider />
          <MenuItemHeading text="Heading">
            <MenuItem id="item-2">
              <MenuItemLabel>Item 2</MenuItemLabel>
            </MenuItem>
          </MenuItemHeading>
          <MenuItem id="item-3">
            <MenuItemLabel>Item 3</MenuItemLabel>
          </MenuItem>
        </>
      )}
    </PopoverMenu>,
  );
};

test("a portalled menu treats menu clicks as inside and handles Escape", async () => {
  const user = userEvent.setup();
  const onClose = jest.fn();
  const { container } = renderPopoverMenu<HTMLButtonElement>({
    open: true,
    disablePortal: false,
    isButtonMenu: true,
    popoverControl: popoverControlButton,
    onClose,
    children: buttonChildren,
  });

  const item = screen.getByRole("button", { name: "Item 1" });
  expect(container).not.toContainElement(item);
  await user.click(item);
  expect(onClose).not.toHaveBeenCalled();

  await user.keyboard("{Escape}");
  expect(onClose).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("button", { name: "Button label" })).toHaveFocus();
});

const PopoverMenuWithState = <TRef extends FocusableHandle = HTMLElement>({
  children,
  popoverControl = popoverControlInput as unknown as PopoverMenuProps<TRef>["popoverControl"],
  disabledItems,
  applyDisabledButton,
  synchronousSubmenuClose = false,
  onClose = () => {},
  ...props
}: Partial<PopoverMenuProps<TRef>> & {
  disabledItems?: number[];
  synchronousSubmenuClose?: boolean;
  applyDisabledButton?:
    | "disabled"
    | "aria-disabled-bool"
    | "aria-disabled-string";
} = {}) => {
  const [open, setOpen] = React.useState(false);
  const [submenuOpen, setSubmenuOpen] = React.useState(false);

  return (
    <PopoverMenu<TRef>
      open={open}
      onOpen={() => setOpen(true)}
      onClose={(ev) => {
        onClose(ev);
        setOpen(false);
      }}
      popoverControl={(ref, controlProps) => {
        return popoverControl(ref, {
          ...controlProps,
          onClick: () => setOpen(true),
          onKeyDown: (e) => {
            if (e.key === "Enter") {
              setOpen(true);
            }
          },
        } as AdditionalControlProps);
      }}
      {...props}
    >
      {children ?? (
        <>
          <MenuItem id="item-1" disabled={disabledItems?.includes(0)}>
            <Button>Item 1</Button>
          </MenuItem>
          <MenuItem
            id="item-2"
            disabled={disabledItems?.includes(1)}
            submenu={
              <>
                <Button>Subitem 1</Button>
                <Button>Subitem 2</Button>
              </>
            }
            submenuOpen={submenuOpen}
            onSubmenuOpen={() => setSubmenuOpen(true)}
            onSubmenuClose={() => {
              if (synchronousSubmenuClose) {
                flushSync(() => setSubmenuOpen(false));
              } else {
                setSubmenuOpen(false);
              }
            }}
          >
            <Button
              disabled={applyDisabledButton === "disabled"}
              aria-disabled={
                applyDisabledButton === "aria-disabled-bool" ||
                applyDisabledButton === "aria-disabled-string"
                  ? "true"
                  : undefined
              }
              onClick={() => setSubmenuOpen((p) => !p)}
            >
              Item 2
            </Button>
          </MenuItem>
          <MenuItem id="item-3" disabled={disabledItems?.includes(2)}>
            <Button>Item 3</Button>
          </MenuItem>
        </>
      )}
    </PopoverMenu>
  );
};

const focusTrigger = (role: "combobox" | "button" = "combobox") => {
  const name = role === "combobox" ? "combobox-label" : "Button label";
  screen.getByRole(role, { name }).focus();
};

const createRect = (width: number, height = 40) =>
  ({
    x: 0,
    y: 0,
    top: 0,
    left: 0,
    bottom: height,
    right: width,
    width,
    height,
    toJSON: () => ({}),
  }) as DOMRect;

describe("PopoverMenu - optional hiding", () => {
  it("positions the menu against the control wrapper when rendered open on mount", async () => {
    const autoUpdateSpy = jest.spyOn(floatingUi, "autoUpdate");
    try {
      renderPopoverMenu({ open: true });

      await waitFor(() => expect(autoUpdateSpy).toHaveBeenCalled());

      const [reference, floating] = autoUpdateSpy.mock.calls[0];
      expect(reference).toHaveAttribute(
        "data-component",
        "popover-menu-control",
      );
      expect(reference).toContainElement(
        screen.getByLabelText("combobox-label"),
      );
      expect(floating).toBe(screen.getByTestId("menu-wrapper"));
    } finally {
      autoUpdateSpy.mockRestore();
    }
  });

  it.each([undefined, false, true])(
    "only includes hide middleware when enabled (hideWhenReferenceHidden=%s)",
    async (hideWhenReferenceHidden) => {
      const useFloatingSpy = jest.spyOn(floatingUi, "useFloating");
      try {
        renderPopoverMenu({ open: true, hideWhenReferenceHidden });
        const hideMiddleware = [expect.objectContaining({ name: "hide" })];
        const matchMiddleware = hideWhenReferenceHidden
          ? expect.arrayContaining
          : expect.not.arrayContaining;
        const middleware = matchMiddleware(hideMiddleware);

        await waitFor(() => {
          expect(useFloatingSpy).toHaveBeenCalledWith(
            expect.objectContaining({ middleware }),
          );
        });
      } finally {
        useFloatingSpy.mockRestore();
      }
    },
  );

  it.each([false, true])(
    "inherits the parent's hide option in submenus (hideWhenReferenceHidden=%s)",
    async (hideWhenReferenceHidden) => {
      const user = userEvent.setup();
      const useFloatingSpy = jest.spyOn(floatingUi, "useFloating");
      try {
        render(
          <PopoverMenuWithState<HTMLButtonElement>
            isButtonMenu
            hideWhenReferenceHidden={hideWhenReferenceHidden}
            popoverControl={popoverControlButton}
          />,
        );
        await user.click(screen.getByRole("button", { name: "Button label" }));
        await user.click(screen.getByRole("button", { name: "Item 2" }));

        const wrappers = screen.getAllByTestId("menu-wrapper");
        expect(wrappers).toHaveLength(2);
        const hideMiddleware = [expect.objectContaining({ name: "hide" })];
        const matchMiddleware = hideWhenReferenceHidden
          ? expect.arrayContaining
          : expect.not.arrayContaining;
        const middleware = matchMiddleware(hideMiddleware);

        expect(useFloatingSpy.mock.calls.length).toBeGreaterThanOrEqual(
          wrappers.length,
        );
        useFloatingSpy.mock.calls.forEach(([options]) => {
          expect(options).toEqual(expect.objectContaining({ middleware }));
        });
      } finally {
        useFloatingSpy.mockRestore();
      }
    },
  );
});

describe("PopoverMenu - typeahead (Search)", () => {
  it("does not render the list when closed", () => {
    renderPopoverMenu();

    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
  });

  it("renders the list with options when open", () => {
    renderPopoverMenu({ open: true });

    expect(screen.getAllByRole("listbox")[0]).toBeInTheDocument();
    expect(screen.getAllByRole("option")).toHaveLength(4);
    expect(screen.getAllByRole("listbox")[0]).not.toHaveAttribute("tabindex");
    expect(screen.getByTestId("menu-wrapper")).not.toHaveAttribute(
      "data-element",
    );
  });

  it("applies an opted-in data element to the menu wrapper", () => {
    renderPopoverMenu({
      open: true,
      menuWrapperDataElement: "custom-menu-wrapper",
    });

    expect(screen.getByTestId("menu-wrapper")).toHaveAttribute(
      "data-element",
      "custom-menu-wrapper",
    );
  });

  it("applies an opted-in tab index to the list", () => {
    renderPopoverMenu({ open: true, listTabIndex: -1 });

    expect(screen.getAllByRole("listbox")[0]).toHaveAttribute("tabindex", "-1");
  });

  it("wrapper has expected data- attributes", () => {
    renderPopoverMenu({
      "data-role": "popover-menu-role",
      "data-element": "popover-menu-element",
    });
    const wrapper = screen.getByTestId("popover-menu-role");

    expect(wrapper).toHaveAttribute("data-component", "popover-menu");
    expect(wrapper).toHaveAttribute("data-element", "popover-menu-element");
  });

  it("popoverControl button receives aria-haspopup='listbox'", () => {
    renderPopoverMenu();

    expect(
      screen.getByRole("combobox", { name: "combobox-label" }),
    ).toHaveAttribute("aria-haspopup", "listbox");
  });

  it("popoverControl receives aria-expanded='false' when closed", () => {
    renderPopoverMenu({ open: false });

    expect(
      screen.getByRole("combobox", { name: "combobox-label" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("popoverControl button receives aria-expanded='true' when open", () => {
    renderPopoverMenu({ open: true });

    expect(
      screen.getByRole("combobox", { name: "combobox-label" }),
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("aria-controls on the button references the listbox id", () => {
    renderPopoverMenu({ open: true });

    const button = screen.getByRole("combobox", { name: "combobox-label" });
    const listbox = screen.getAllByRole("listbox")[0];

    expect(button).toHaveAttribute("aria-controls", listbox.id);
  });

  it("id prop is applied to the list element", () => {
    renderPopoverMenu({
      id: "my-menu",
      "data-role": "popover-menu-role",
      open: true,
    });

    expect(screen.getAllByRole("listbox")[0]).toHaveAttribute("id", "my-menu");
  });

  describe("when the list opens", () => {
    it("calls the onOpen callback", async () => {
      const user = userEvent.setup();
      const onOpen = jest.fn();
      renderPopoverMenu({ open: false, onOpen });

      focusTrigger();
      await user.keyboard("{Enter}");

      expect(onOpen).toHaveBeenCalledTimes(1);
    });

    it("focuses the selected item when the list is opened and the the user presses ArrowDown", async () => {
      const user = userEvent.setup();
      render(
        <PopoverMenuWithState>
          <MenuItem>Item 1</MenuItem>
          <MenuItem selected>Item 2</MenuItem>
          <MenuItem>Item 3</MenuItem>
        </PopoverMenuWithState>,
      );

      focusTrigger();
      await user.keyboard("{Enter}");
      const items = Array.from(screen.queryAllByRole("option") || []);
      const selectedItem = items.find(
        (item) => item.getAttribute("aria-selected") === "true",
      );
      await user.keyboard("{ArrowDown}");

      expect(selectedItem).toHaveAttribute("data-has-focus", "true");

      await user.keyboard("{ArrowDown}");

      expect(selectedItem).not.toHaveAttribute("data-has-focus", "true");
      expect(items[2]).toHaveAttribute("data-has-focus", "true");
    });

    it("focuses first item when the selected item is disabled and the list is opened", async () => {
      const user = userEvent.setup();
      render(
        <PopoverMenuWithState>
          <MenuItem>Item 1</MenuItem>
          <MenuItem selected disabled>
            Item 2
          </MenuItem>
          <MenuItem>Item 3</MenuItem>
        </PopoverMenuWithState>,
      );

      focusTrigger();
      await user.keyboard("{Enter}");
      await user.keyboard("{ArrowDown}");
      const items = Array.from(screen.queryAllByRole("option") || []);

      expect(items[0]).toHaveAttribute("data-has-focus", "true");
    });

    it("focuses the selected item when the list is opened and the user presses ArrowUp", async () => {
      const user = userEvent.setup();
      render(
        <PopoverMenuWithState>
          <MenuItem>Item 1</MenuItem>
          <MenuItem selected>Item 2</MenuItem>
          <MenuItem>Item 3</MenuItem>
        </PopoverMenuWithState>,
      );

      focusTrigger();
      await user.keyboard("{Enter}");
      const items = Array.from(screen.queryAllByRole("option") || []);
      const selectedItem = items.find(
        (item) => item.getAttribute("aria-selected") === "true",
      );
      await user.keyboard("{ArrowUp}");

      expect(selectedItem).toHaveAttribute("data-has-focus", "true");

      await user.keyboard("{ArrowUp}");

      expect(selectedItem).not.toHaveAttribute("data-has-focus", "true");
      expect(items[0]).toHaveAttribute("data-has-focus", "true");
    });
  });

  it("focuses the last item when list is open and nothing is highlighted or selected", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({ open: true });

    focusTrigger();
    await user.keyboard("{Enter}");
    await user.keyboard("{ArrowUp}");
    const options = screen.getAllByRole("option");
    const last = options[options.length - 1];

    expect(last).toHaveAttribute("data-has-focus", "true");
  });

  it("focuses the last item on ArrowUp when focusSelectedOnOpen is set but no option is selected", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({ open: true, focusSelectedOnOpen: true });

    focusTrigger();
    await user.keyboard("{ArrowUp}");
    const options = screen.getAllByRole("option");

    expect(options[options.length - 1]).toHaveAttribute(
      "data-has-focus",
      "true",
    );
  });

  it("activates the selected option only when opted in and follows selection changes", () => {
    const menu = (selectedItem: number, highlightSelectedOption = false) => (
      <PopoverMenu
        open
        onClose={() => {}}
        popoverControl={popoverControlInput}
        focusSelectedOnOpen
        highlightSelectedOption={highlightSelectedOption}
      >
        <MenuItem selected={selectedItem === 1}>Item 1</MenuItem>
        <MenuItem selected={selectedItem === 2}>Item 2</MenuItem>
      </PopoverMenu>
    );
    const { rerender } = render(menu(1));
    const [firstOption, secondOption] = screen.getAllByRole("option");

    expect(firstOption).not.toHaveAttribute("data-has-focus", "true");

    rerender(menu(1, true));
    expect(firstOption).toHaveAttribute("data-has-focus", "true");
    expect(screen.getByRole("combobox")).toHaveAttribute(
      "aria-activedescendant",
      firstOption.id,
    );

    rerender(menu(2, true));
    expect(firstOption).not.toHaveAttribute("data-has-focus", "true");
    expect(secondOption).toHaveAttribute("data-has-focus", "true");
    expect(screen.getByRole("combobox")).toHaveAttribute(
      "aria-activedescendant",
      secondOption.id,
    );
  });

  it("activates a selected option nested inside a semantic group", () => {
    render(
      <PopoverMenu
        open
        onClose={() => {}}
        popoverControl={popoverControlInput}
        highlightSelectedOption
      >
        <MenuItemHeading text="Colours" semanticGroup>
          <MenuItem selected>Amber</MenuItem>
        </MenuItemHeading>
      </PopoverMenu>,
    );

    const selectedOption = screen.getByRole("option", { name: "Amber" });

    expect(selectedOption).toHaveAttribute("data-has-focus", "true");
    expect(screen.getByRole("combobox")).toHaveAttribute(
      "aria-activedescendant",
      selectedOption.id,
    );
  });

  it("rederives the selected option id when a non-virtualised menu reopens", () => {
    const menu = (open: boolean) => (
      <PopoverMenu
        open={open}
        onClose={() => {}}
        popoverControl={popoverControlInput}
        highlightSelectedOption
      >
        <MenuItem selected>Item 1</MenuItem>
      </PopoverMenu>
    );
    const { rerender } = render(menu(true));
    const input = screen.getByRole("combobox");
    const initialOptionId = screen.getByRole("option").id;

    expect(input).toHaveAttribute("aria-activedescendant", initialOptionId);

    rerender(menu(false));
    expect(input).not.toHaveAttribute("aria-activedescendant");

    rerender(menu(true));
    const reopenedOptionId = screen.getByRole("option").id;

    expect(reopenedOptionId).not.toBe(initialOptionId);
    expect(input).toHaveAttribute("aria-activedescendant", reopenedOptionId);
  });

  it("does not highlight a selected disabled option", () => {
    renderPopoverMenu({
      open: true,
      focusSelectedOnOpen: true,
      highlightSelectedOption: true,
      children: (
        <MenuItem selected disabled>
          Item 1
        </MenuItem>
      ),
    });

    expect(screen.getByRole("option")).not.toHaveAttribute(
      "data-has-focus",
      "true",
    );
    expect(screen.getByRole("combobox")).not.toHaveAttribute(
      "aria-activedescendant",
    );
  });

  it("shows list when user clicks the control and focuses selected item on ArrowDown", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState>
        <MenuItem>Item 1</MenuItem>
        <MenuItem selected>Item 2</MenuItem>
        <MenuItem>Item 3</MenuItem>
      </PopoverMenuWithState>,
    );

    await user.click(screen.getByRole("combobox", { name: "combobox-label" }));
    const items = Array.from(screen.queryAllByRole("option") || []);
    const selectedItem = items.find(
      (item) => item.getAttribute("aria-selected") === "true",
    );
    await user.keyboard("{ArrowDown}");

    expect(selectedItem).toHaveAttribute("data-has-focus", "true");

    await user.keyboard("{ArrowDown}");

    expect(selectedItem).not.toHaveAttribute("data-has-focus", "true");
    expect(items[2]).toHaveAttribute("data-has-focus", "true");
  });

  it("shows list when user clicks the control and focuses selected item on ArrowUp", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState>
        <MenuItem>Item 1</MenuItem>
        <MenuItem selected>Item 2</MenuItem>
        <MenuItem>Item 3</MenuItem>
      </PopoverMenuWithState>,
    );

    await user.click(screen.getByRole("combobox", { name: "combobox-label" }));
    const items = Array.from(screen.queryAllByRole("option") || []);
    const selectedItem = items.find(
      (item) => item.getAttribute("aria-selected") === "true",
    );
    await user.keyboard("{ArrowUp}");

    expect(selectedItem).toHaveAttribute("data-has-focus", "true");

    await user.keyboard("{ArrowUp}");

    expect(selectedItem).not.toHaveAttribute("data-has-focus", "true");
    expect(items[0]).toHaveAttribute("data-has-focus", "true");
  });

  it("calls onClose when Escape is pressed while open and control is an input", async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    renderPopoverMenu({ open: true, onClose });

    focusTrigger();
    await user.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("calls onClose when Escape is pressed while open and control is a Button", async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    render(
      <PopoverMenu<HTMLButtonElement>
        open
        onOpen={() => {}}
        onClose={onClose}
        popoverControl={(
          ref,
          {
            "aria-haspopup": ariaHasPopup,
            "aria-controls": ariaControls,
            "aria-expanded": ariaExpanded,
          },
        ) => (
          <Button
            aria-label="button-label"
            ref={ref}
            aria-haspopup={ariaHasPopup}
            aria-controls={ariaControls}
            aria-expanded={ariaExpanded}
          >
            Button
          </Button>
        )}
      >
        <MenuItem>Item 1</MenuItem>
      </PopoverMenu>,
    );

    screen.getByRole("button", { name: "button-label" }).focus();
    await user.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("ArrowDown focuses the first item when list is open and nothing is highlighted", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({ open: true });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    const [first] = screen.getAllByRole("option");

    expect(first).toHaveAttribute("data-has-focus", "true");
    expect(
      screen.getByRole("combobox", { name: "combobox-label" }),
    ).toHaveAttribute("aria-activedescendant", "item-1");
  });

  it("ArrowDown advances the highlight to the next item", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({ open: true });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");
    const options = screen.getAllByRole("option");

    expect(options[0]).not.toHaveAttribute("data-has-focus", "true");
    expect(options[2]).toHaveAttribute("data-has-focus", "true");
    expect(
      screen.getByRole("combobox", { name: "combobox-label" }),
    ).toHaveAttribute("aria-activedescendant", "item-2");
  });

  it("ArrowDown wraps from the last item back to the first", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({
      open: true,
      children: (
        <>
          <MenuItem>Item 1</MenuItem>
          <MenuItem>Item 2</MenuItem>
        </>
      ),
    });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");
    const [first, second] = screen.getAllByRole("option");

    expect(first).toHaveAttribute("data-has-focus", "true");
    expect(second).not.toHaveAttribute("data-has-focus", "true");
  });

  it("ArrowUp retreats the highlight to the previous item", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({ open: true });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowUp}");
    const [first, second] = screen.getAllByRole("option");

    expect(first).toHaveAttribute("data-has-focus", "true");
    expect(second).not.toHaveAttribute("data-has-focus", "true");
    expect(
      screen.getByRole("combobox", { name: "combobox-label" }),
    ).toHaveAttribute("aria-activedescendant", "item-1");
  });

  it("ArrowUp wraps from the first item to the last", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({ open: true });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowUp}");
    const options = screen.getAllByRole("option");
    const last = options[options.length - 1];

    expect(last).toHaveAttribute("data-has-focus", "true");
    expect(
      screen.getByRole("combobox", { name: "combobox-label" }),
    ).toHaveAttribute("aria-activedescendant", "item-3");
  });

  it("Home moves the highlight to the first item", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({ open: true });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Home}");
    const [first, second] = screen.getAllByRole("option");

    expect(first).toHaveAttribute("data-has-focus", "true");
    expect(second).not.toHaveAttribute("data-has-focus", "true");
    expect(
      screen.getByRole("combobox", { name: "combobox-label" }),
    ).toHaveAttribute("aria-activedescendant", "item-1");
  });

  it("PageUp moves the highlight up by a fixed number of items when enabled", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({
      open: true,
      enablePageNavigation: true,
      children: (
        <>
          {Array.from({ length: 14 }, (_, index) => (
            <MenuItem key={index} id={`item-${index + 1}`}>
              Item {index + 1}
            </MenuItem>
          ))}
        </>
      ),
    });

    focusTrigger();
    await user.keyboard("{End}");
    await user.keyboard("{PageUp}");
    const options = screen.getAllByRole("option");

    expect(options[3]).toHaveAttribute("data-has-focus", "true");
    expect(
      screen.getByRole("combobox", { name: "combobox-label" }),
    ).toHaveAttribute("aria-activedescendant", "item-4");
  });

  it("Home moves the highlight to the first item that is not disabled", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({
      open: true,
      children: (
        <>
          <MenuItem id="item-1" disabled>
            Item 1
          </MenuItem>
          <MenuItem id="item-2">Item 2</MenuItem>
          <MenuItem id="item-3">Item 3</MenuItem>
          <MenuItem id="item-4">Item 4</MenuItem>
        </>
      ),
    });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Home}");
    const [first, second] = screen.getAllByRole("option");

    expect(first).not.toHaveAttribute("data-has-focus", "true");
    expect(second).toHaveAttribute("data-has-focus", "true");
    expect(
      screen.getByRole("combobox", { name: "combobox-label" }),
    ).toHaveAttribute("aria-activedescendant", "item-2");
  });

  it("End moves the highlight to the last item", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({ open: true });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{End}");
    const options = screen.getAllByRole("option");
    const last = options[options.length - 1];

    expect(last).toHaveAttribute("data-has-focus", "true");
    expect(
      screen.getByRole("combobox", { name: "combobox-label" }),
    ).toHaveAttribute("aria-activedescendant", "item-3");
  });

  it("PageDown moves the highlight down by a fixed number of items when enabled", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({
      open: true,
      enablePageNavigation: true,
      children: (
        <>
          {Array.from({ length: 14 }, (_, index) => (
            <MenuItem key={index} id={`item-${index + 1}`}>
              Item {index + 1}
            </MenuItem>
          ))}
        </>
      ),
    });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{PageDown}");
    const options = screen.getAllByRole("option");

    expect(options[10]).toHaveAttribute("data-has-focus", "true");
    expect(
      screen.getByRole("combobox", { name: "combobox-label" }),
    ).toHaveAttribute("aria-activedescendant", "item-11");
  });

  it("End moves the highlight to the last item that is not disabled", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({
      open: true,
      children: (
        <>
          <MenuItem id="item-1">Item 1</MenuItem>
          <MenuItem id="item-2">Item 2</MenuItem>
          <MenuItem id="item-3">Item 3</MenuItem>
          <MenuItem id="item-4" disabled>
            Item 4
          </MenuItem>
        </>
      ),
    });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{End}");
    const options = screen.getAllByRole("option");

    expect(options[2]).toHaveAttribute("data-has-focus", "true");
    expect(
      screen.getByRole("combobox", { name: "combobox-label" }),
    ).toHaveAttribute("aria-activedescendant", "item-3");
  });

  it("Enter clicks the currently highlighted item", async () => {
    const user = userEvent.setup();
    const onItemClick = jest.fn();
    renderPopoverMenu({
      open: true,
      children: (
        <>
          <MenuItem onClick={onItemClick}>Item 1</MenuItem>
          <MenuItem>Item 2</MenuItem>
        </>
      ),
    });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");

    expect(onItemClick).toHaveBeenCalledTimes(1);
  });

  it("closes the list when the user presses Tab", async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    renderPopoverMenu({ open: true, onClose });

    focusTrigger();
    await user.keyboard("{Tab}");

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("does not confirm the highlighted item on Space by default", async () => {
    const user = userEvent.setup();
    const onItemClick = jest.fn();
    renderPopoverMenu({
      open: true,
      children: (
        <>
          <MenuItem onClick={onItemClick}>Item 1</MenuItem>
          <MenuItem>Item 2</MenuItem>
        </>
      ),
    });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    await user.keyboard(" ");

    expect(onItemClick).not.toHaveBeenCalled();
  });

  it("confirms the highlighted item on Space when selectOnSpaceAndTab is set", async () => {
    const user = userEvent.setup();
    const onItemClick = jest.fn();
    renderPopoverMenu({
      open: true,
      selectOnSpaceAndTab: true,
      children: (
        <>
          <MenuItem onClick={onItemClick}>Item 1</MenuItem>
          <MenuItem>Item 2</MenuItem>
        </>
      ),
    });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    await user.keyboard(" ");

    expect(onItemClick).toHaveBeenCalledTimes(1);
  });

  it("confirms the highlighted item and closes on Tab when selectOnSpaceAndTab is set", async () => {
    const user = userEvent.setup();
    const onItemClick = jest.fn();
    const onClose = jest.fn();
    renderPopoverMenu({
      open: true,
      selectOnSpaceAndTab: true,
      onClose,
      children: (
        <>
          <MenuItem onClick={onItemClick}>Item 1</MenuItem>
          <MenuItem>Item 2</MenuItem>
        </>
      ),
    });

    focusTrigger();
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Tab}");

    expect(onItemClick).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalled();
  });
});

describe("PopoverMenu - Select configuration", () => {
  it("uses the selected option as the PageDown base when nothing is highlighted", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({
      open: true,
      enablePageNavigation: true,
      children: Array.from({ length: 15 }, (_, index) => (
        <MenuItem
          key={`pgs-${index}`}
          id={`pgs-${index}`}
          selected={index === 3}
        >
          Item {index}
        </MenuItem>
      )),
    });

    const input = screen.getByRole("combobox", { name: "combobox-label" });
    input.focus();
    await user.keyboard("{PageDown}");

    expect(input).toHaveAttribute("aria-activedescendant", "pgs-13");
  });

  it("uses the first option as the PageDown base when nothing is highlighted or selected", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({
      open: true,
      enablePageNavigation: true,
      children: Array.from({ length: 15 }, (_, index) => (
        <MenuItem key={`pgn-${index}`} id={`pgn-${index}`}>
          Item {index}
        </MenuItem>
      )),
    });

    const input = screen.getByRole("combobox", { name: "combobox-label" });
    input.focus();
    await user.keyboard("{PageDown}");

    expect(input).toHaveAttribute("aria-activedescendant", "pgn-10");
  });

  it("uses the last option as the PageUp base when nothing is highlighted or selected", async () => {
    const user = userEvent.setup();
    renderPopoverMenu({
      open: true,
      enablePageNavigation: true,
      children: Array.from({ length: 15 }, (_, index) => (
        <MenuItem key={`pgu-${index}`} id={`pgu-${index}`}>
          Item {index}
        </MenuItem>
      )),
    });

    const input = screen.getByRole("combobox", { name: "combobox-label" });
    input.focus();
    await user.keyboard("{PageUp}");

    expect(input).toHaveAttribute("aria-activedescendant", "pgu-4");
  });

  it("closes on Tab without confirming when no option is highlighted and selectOnSpaceAndTab is set", async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    const onItemClick = jest.fn();
    renderPopoverMenu({
      open: true,
      selectOnSpaceAndTab: true,
      onClose,
      children: (
        <>
          <MenuItem onClick={onItemClick}>Item 1</MenuItem>
          <MenuItem>Item 2</MenuItem>
        </>
      ),
    });

    const input = screen.getByRole("combobox", { name: "combobox-label" });
    input.focus();
    await user.keyboard("{Tab}");

    expect(onItemClick).not.toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it("renders the empty listbox when the menu has no children", () => {
    render(
      <PopoverMenu open onClose={() => {}} popoverControl={popoverControlInput}>
        {null}
      </PopoverMenu>,
    );

    expect(screen.getByRole("listbox")).toBeInTheDocument();
  });
});

describe("pending initial button-menu focus", () => {
  let frames: Map<number, FrameRequestCallback>;
  let requestFrame: jest.SpyInstance<number, [FrameRequestCallback]>;
  let cancelFrame: jest.SpyInstance<void, [number]>;

  beforeEach(() => {
    frames = new Map();
    let nextId = 0;
    requestFrame = jest
      .spyOn(window, "requestAnimationFrame")
      .mockImplementation((callback: FrameRequestCallback) => {
        nextId += 1;
        frames.set(nextId, callback);
        return nextId;
      });
    cancelFrame = jest
      .spyOn(window, "cancelAnimationFrame")
      .mockImplementation((id: number) => {
        frames.delete(id);
      });
  });

  afterEach(() => {
    requestFrame.mockRestore();
    cancelFrame.mockRestore();
  });

  const runFrame = () => {
    act(() => {
      for (const [id, callback] of Array.from(frames)) {
        if (frames.delete(id)) callback(performance.now());
      }
    });
  };

  it.each([true, false])(
    "preserves pointer-opened submenu focus before the first frame with disablePortal=%s",
    async (disablePortal) => {
      const user = userEvent.setup();
      render(
        <PopoverMenuWithState<HTMLButtonElement>
          isButtonMenu
          disablePortal={disablePortal}
          popoverControl={popoverControlButton}
        />,
      );
      await user.click(screen.getByRole("button", { name: "Button label" }));
      await user.click(screen.getByRole("button", { name: "Item 2" }));
      const submenuItem = screen.getByRole("button", { name: "Subitem 1" });
      expect(submenuItem).toHaveFocus();

      runFrame();

      expect(submenuItem).toHaveFocus();
      expect(screen.getAllByRole("list")).toHaveLength(2);
    },
  );

  it.each([true, false])(
    "preserves keyboard-opened submenu focus before the first frame with disablePortal=%s",
    async (disablePortal) => {
      const user = userEvent.setup();
      render(
        <PopoverMenuWithState<HTMLButtonElement>
          isButtonMenu
          disablePortal={disablePortal}
          popoverControl={popoverControlButton}
        />,
      );
      await user.click(screen.getByRole("button", { name: "Button label" }));
      // With the opening frame held, the first ArrowDown enters the menu.
      await user.keyboard("{ArrowDown}{ArrowDown}{ArrowRight}");
      const submenuItem = screen.getByRole("button", { name: "Subitem 1" });
      expect(submenuItem).toHaveFocus();

      runFrame();

      expect(submenuItem).toHaveFocus();
    },
  );

  it("preserves keyboard navigation within the root menu before the first frame", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Button label" }));
    await user.keyboard("{ArrowDown}{ArrowDown}");
    const item = screen.getByRole("button", { name: "Item 2" });
    expect(item).toHaveFocus();

    runFrame();

    expect(item).toHaveFocus();
  });

  it("preserves an item's autofocus established before the opening effect", () => {
    renderPopoverMenu<HTMLButtonElement>({
      open: true,
      isButtonMenu: true,
      popoverControl: popoverControlButton,
      children: (
        <>
          <Button>First item</Button>
          <button autoFocus>Autofocused item</button>
        </>
      ),
    });
    const item = screen.getByRole("button", { name: "Autofocused item" });
    expect(item).toHaveFocus();

    runFrame();

    expect(item).toHaveFocus();
  });

  it("preserves Escape restoration when the controlled parent has not closed yet", async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    renderPopoverMenu<HTMLButtonElement>({
      open: true,
      isButtonMenu: true,
      popoverControl: popoverControlButton,
      children: buttonChildren,
      onClose,
    });
    act(() => screen.getByRole("button", { name: "Item 1" }).focus());
    await user.keyboard("{Escape}");
    const trigger = screen.getByRole("button", { name: "Button label" });
    expect(trigger).toHaveFocus();

    runFrame();

    expect(trigger).toHaveFocus();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("preserves Tab's destination when the controlled parent has not closed yet", () => {
    const onClose = jest.fn();
    renderPopoverMenu<HTMLButtonElement>({
      open: true,
      isButtonMenu: true,
      popoverControl: popoverControlButton,
      children: buttonChildren,
      onClose,
    });
    render(<button>After</button>);
    const first = screen.getByRole("button", { name: "Item 1" });
    act(() => first.focus());
    fireEvent.keyDown(first, { key: "Tab" });
    const after = screen.getByRole("button", { name: "After" });
    expect(after).toHaveFocus();

    runFrame();

    expect(after).toHaveFocus();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it.each([false, true])(
    "does not focus a menu after a click-away close request (previously focused=%s)",
    async (previouslyFocused) => {
      const user = userEvent.setup();
      const onClose = jest.fn();
      renderPopoverMenu<HTMLButtonElement>({
        open: true,
        isButtonMenu: true,
        popoverControl: popoverControlButton,
        children: buttonChildren,
        onClose,
      });
      render(<button>Outside</button>);
      const outside = screen.getByRole("button", { name: "Outside" });
      if (previouslyFocused)
        act(() => screen.getByRole("button", { name: "Item 1" }).focus());
      await user.click(outside);
      expect(outside).toHaveFocus();

      runFrame();

      expect(outside).toHaveFocus();
      expect(onClose).toHaveBeenCalledTimes(1);
    },
  );

  it("allows focus dismissal after a menu item was focused before the initial frame", () => {
    const onClose = jest.fn();
    renderPopoverMenu<HTMLButtonElement>({
      open: true,
      isButtonMenu: true,
      popoverControl: popoverControlButton,
      children: buttonChildren,
      onClose,
    });
    render(<button>Outside</button>);
    const outside = screen.getByRole("button", { name: "Outside" });
    act(() => {
      screen.getByRole("button", { name: "Item 1" }).focus();
      outside.focus();
    });

    runFrame();

    expect(outside).toHaveFocus();
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it.each([
    { opening: "click", expected: "Item 1" },
    { opening: "ArrowDown", expected: "Item 1" },
    { opening: "ArrowUp", expected: "Item 3" },
  ])(
    "still performs initial focus when opened with $opening and focus has not moved",
    async ({ opening, expected }) => {
      const user = userEvent.setup();
      render(
        <PopoverMenuWithState<HTMLButtonElement>
          isButtonMenu
          popoverControl={popoverControlButton}
        />,
      );
      const trigger = screen.getByRole("button", { name: "Button label" });
      if (opening === "click") {
        await user.click(trigger);
      } else {
        act(() => trigger.focus());
        await user.keyboard(`{${opening}}`);
      }
      expect(trigger).toHaveFocus();

      runFrame();

      expect(screen.getByRole("button", { name: expected })).toHaveFocus();
    },
  );

  it("cancels pending initial focus when the menu unmounts", async () => {
    const user = userEvent.setup();
    render(<button>Outside</button>);
    const { unmount } = render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Button label" }));
    const outside = screen.getByRole("button", { name: "Outside" });
    act(() => outside.focus());
    unmount();

    runFrame();

    expect(outside).toHaveFocus();
  });
});

describe("PopoverMenu - button menu", () => {
  it("does not request dismissal again when a click follows focus loss before the parent closes the menu", async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    render(<button>Outside control</button>);
    renderPopoverMenu<HTMLButtonElement>({
      open: true,
      isButtonMenu: true,
      popoverControl: popoverControlButton,
      children: buttonChildren,
      onClose,
    });

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
    );

    const outside = screen.getByRole("button", { name: "Outside control" });
    act(() => outside.focus());
    await waitFor(() => expect(onClose).toHaveBeenCalledTimes(1));

    await user.click(outside);

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it.each([
    { pointerEnd: "pointerUp", destination: "trigger" },
    { pointerEnd: "pointerCancel", destination: "trigger" },
    { pointerEnd: "pointerUp", destination: "body" },
  ] as const)(
    "defers trigger pointer dismissal until $pointerEnd when focus moves to $destination",
    async ({ pointerEnd, destination }) => {
      const user = userEvent.setup();
      const onClose = jest.fn();
      render(
        <PopoverMenuWithState<HTMLButtonElement>
          isButtonMenu
          disablePortal={false}
          popoverControl={popoverControlButton}
          onClose={onClose}
        >
          {buttonChildren}
        </PopoverMenuWithState>,
      );
      const trigger = screen.getByRole("button", { name: "Button label" });
      await user.click(trigger);
      const item = screen.getByRole("button", { name: "Item 1" });
      await waitFor(() => expect(item).toHaveFocus());

      fireEvent.pointerDown(trigger);
      const target = destination === "body" ? document.body : trigger;
      act(() => {
        item.blur();
        target.focus();
      });
      await act(async () => {
        await new Promise<void>((resolve) =>
          requestAnimationFrame(() => resolve()),
        );
      });

      expect(onClose).not.toHaveBeenCalled();
      expect(screen.getByRole("list")).toBeVisible();

      fireEvent[pointerEnd](trigger);

      await waitFor(() =>
        expect(screen.queryByRole("list")).not.toBeInTheDocument(),
      );
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(target).toHaveFocus();
    },
  );

  it("preserves a hidden menu after body focus loss but dismisses it for an outside control", async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    render(
      <>
        <PopoverMenuWithState<HTMLButtonElement>
          isButtonMenu
          disablePortal={false}
          popoverControl={popoverControlButton}
          onClose={onClose}
        >
          {buttonChildren}
        </PopoverMenuWithState>
        <button>Outside control</button>
      </>,
    );
    const trigger = screen.getByRole("button", { name: "Button label" });
    await user.click(trigger);
    const item = screen.getByRole("button", { name: "Item 1" });
    await waitFor(() => expect(item).toHaveFocus());
    const wrapper = screen.getByTestId("menu-wrapper");
    act(() => {
      wrapper.style.visibility = "hidden";
      item.blur();
    });
    await act(async () => {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
    });

    expect(document.body).toHaveFocus();
    expect(onClose).not.toHaveBeenCalled();
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByRole("list", { hidden: true })).not.toBeVisible();

    const outside = screen.getByRole("button", { name: "Outside control" });
    act(() => outside.focus());

    await waitFor(() =>
      expect(
        screen.queryByRole("list", { hidden: true }),
      ).not.toBeInTheDocument(),
    );
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(outside).toHaveFocus();
  });

  it("dismisses a visible menu when its focused item blurs to the body", async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
        onClose={onClose}
      >
        {buttonChildren}
      </PopoverMenuWithState>,
    );
    await user.click(screen.getByRole("button", { name: "Button label" }));
    const item = screen.getByRole("button", { name: "Item 1" });
    await waitFor(() => expect(item).toHaveFocus());
    act(() => item.blur());

    await waitFor(() =>
      expect(screen.queryByRole("list")).not.toBeInTheDocument(),
    );
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(document.body).toHaveFocus();
  });

  it("does not dismiss during initial focus setup before a menu item has received focus", async () => {
    const onClose = jest.fn();
    render(<button>Outside control</button>);
    renderPopoverMenu<HTMLButtonElement>({
      open: true,
      isButtonMenu: true,
      popoverControl: popoverControlButton,
      children: buttonChildren,
      onClose,
    });
    act(() => screen.getByRole("button", { name: "Outside control" }).focus());

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
    );

    expect(onClose).not.toHaveBeenCalled();
    expect(screen.getByRole("list")).toBeVisible();
  });

  it("does not focus the Tab destination twice when onClose has already focused it", async () => {
    const user = userEvent.setup();
    render(
      <>
        <PopoverMenuWithState<HTMLButtonElement>
          isButtonMenu
          disablePortal={false}
          popoverControl={popoverControlButton}
          onClose={() =>
            screen.getByRole("button", { name: "After menu" }).focus()
          }
        >
          {buttonChildren}
        </PopoverMenuWithState>
        <button>After menu</button>
      </>,
    );
    await user.click(screen.getByRole("button", { name: "Button label" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
    );
    const destination = screen.getByRole("button", { name: "After menu" });
    const focusSpy = jest.spyOn(destination, "focus");
    try {
      await user.tab();

      expect(destination).toHaveFocus();
      expect(focusSpy).toHaveBeenCalledTimes(1);
      expect(screen.queryByRole("list")).not.toBeInTheDocument();
    } finally {
      focusSpy.mockRestore();
    }
  });

  it.each(["trigger", "outside control"])(
    "closes after focus leaves the menu for the %s without moving focus back",
    async (destination) => {
      const user = userEvent.setup();
      const onClose = jest.fn();
      render(
        <>
          <PopoverMenuWithState<HTMLButtonElement>
            isButtonMenu
            disablePortal={false}
            popoverControl={popoverControlButton}
            onClose={onClose}
          >
            {buttonChildren}
          </PopoverMenuWithState>
          <button>Outside control</button>
        </>,
      );
      const trigger = screen.getByRole("button", { name: "Button label" });
      await user.click(trigger);
      await waitFor(() =>
        expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
      );
      const target =
        destination === "trigger"
          ? trigger
          : screen.getByRole("button", { name: "Outside control" });

      act(() => target.focus());

      await waitFor(() =>
        expect(screen.queryByRole("list")).not.toBeInTheDocument(),
      );
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(onClose).toHaveBeenCalledWith(expect.any(FocusEvent));
      expect(target).toHaveFocus();
      expect(trigger).toHaveAttribute("aria-expanded", "false");
    },
  );

  it("keeps the root menu open while focus moves between items and into its portalled submenu", async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        disablePortal={false}
        popoverControl={popoverControlButton}
        onClose={onClose}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Button label" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
    );
    await user.keyboard("{ArrowDown}{ArrowRight}");
    await act(async () => {
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => resolve()),
      );
    });

    expect(screen.getByRole("button", { name: "Subitem 1" })).toHaveFocus();
    expect(screen.getAllByRole("list")).toHaveLength(2);
    expect(onClose).not.toHaveBeenCalled();
  });

  it.each([false, true])(
    "preserves Tab order when a custom control does not attach its ref (shift=%s)",
    async (shift) => {
      const user = userEvent.setup();
      const onClose = jest.fn();
      render(
        <>
          <PopoverMenuWithState<HTMLButtonElement>
            isButtonMenu
            disablePortal={false}
            popoverControl={(_ref, props) => (
              <button {...props}>Custom control</button>
            )}
            onClose={onClose}
          >
            {buttonChildren}
          </PopoverMenuWithState>
          <button>After menu</button>
        </>,
      );

      const control = screen.getByRole("button", { name: "Custom control" });
      await user.click(control);
      const item = screen.getByRole("button", { name: "Item 1" });
      await waitFor(() => expect(item).toHaveFocus());
      await user.tab({ shift });

      expect(item).not.toBeInTheDocument();
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(
        shift ? control : screen.getByRole("button", { name: "After menu" }),
      ).toHaveFocus();
    },
  );

  it("passes aria-haspopup='true' to the popoverControl button", () => {
    renderPopoverMenu<HTMLButtonElement>({
      isButtonMenu: true,
      popoverControl: popoverControlButton,
    });

    expect(
      screen.getByRole("button", { name: "Button label" }),
    ).toHaveAttribute("aria-haspopup", "true");
  });

  it("passes aria-expanded='false' when closed to the popoverControl button", () => {
    renderPopoverMenu<HTMLButtonElement>({
      isButtonMenu: true,
      popoverControl: popoverControlButton,
      open: false,
      children: buttonChildren,
    });

    expect(
      screen.getByRole("button", { name: "Button label" }),
    ).toHaveAttribute("aria-expanded", "false");
  });

  it("passes aria-expanded='true' when open to the popoverControl button", () => {
    renderPopoverMenu<HTMLButtonElement>({
      isButtonMenu: true,
      popoverControl: popoverControlButton,
      open: true,
      children: buttonChildren,
    });

    expect(
      screen.getByRole("button", { name: "Button label" }),
    ).toHaveAttribute("aria-expanded", "true");
  });

  it("passes aria-controls referencing the list id when open to the popoverControl button", () => {
    renderPopoverMenu<HTMLButtonElement>({
      isButtonMenu: true,
      popoverControl: popoverControlButton,
      open: true,
      id: "foo",
      children: buttonChildren,
    });

    const button = screen.getByRole("button", { name: "Button label" });

    expect(button).toHaveAttribute("aria-controls", "foo");
  });

  it("renders the items with role='listitem' when isButtonMenu is true", () => {
    renderPopoverMenu<HTMLButtonElement>({
      isButtonMenu: true,
      popoverControl: popoverControlButton,
      open: true,
      children: buttonChildren,
    });

    const items = screen.getAllByRole("listitem");

    expect(items).toHaveLength(3);
  });

  it("applies the action radius to the menu items", () => {
    renderPopoverMenu<HTMLButtonElement>({
      isButtonMenu: true,
      popoverControl: popoverControlButton,
      open: true,
      children: buttonChildren,
    });

    screen.getAllByRole("listitem").forEach((item) => {
      expect(item).toHaveStyleRule(
        "border-radius",
        "var(--global-radius-action-m)",
      );
    });
  });

  it.each([
    ["Enter", "{Enter}"],
    ["Space", " "],
    ["ArrowDown", "{ArrowDown}"],
  ])(
    "focuses the first non-disabled item when the the list is opened by the user pressing %s on the popover control",
    async (_, key) => {
      const user = userEvent.setup();
      render(
        <PopoverMenuWithState<HTMLButtonElement>
          isButtonMenu
          popoverControl={popoverControlButton}
        >
          <Button disabled>Item 1</Button>
          <Button href="#" disabled>
            Item 2
          </Button>
          <Button>Item 3</Button>
          <Button>Item 4</Button>
        </PopoverMenuWithState>,
      );

      focusTrigger("button");
      await user.keyboard(key);

      await waitFor(() =>
        expect(screen.getByRole("button", { name: "Item 3" })).toHaveFocus(),
      );
    },
  );

  it("focuses the last non-disabled item when the the list is opened by the user pressing ArrowUp", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      >
        <Button>Item 1</Button>
        <Button>Item 2</Button>
        <Button disabled>Item 3</Button>
        <Button href="#" disabled>
          Item 4
        </Button>
      </PopoverMenuWithState>,
    );

    focusTrigger("button");
    await user.keyboard("{ArrowUp}");

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 2" })).toHaveFocus(),
    );
  });

  it("does not loop the focus when the user presses ArrowDown on the last item", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      >
        <Button>Item 1</Button>
        <Button>Item 2</Button>
        <Button>Item 3</Button>
      </PopoverMenuWithState>,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));
    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
    );
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowDown}");

    expect(screen.getByRole("button", { name: "Item 3" })).toHaveFocus();
  });

  it("does not loop the focus when the user presses ArrowUp on the first item", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      >
        <Button>Item 1</Button>
        <Button>Item 2</Button>
        <Button>Item 3</Button>
      </PopoverMenuWithState>,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));
    await user.keyboard("{ArrowUp}");
    await user.keyboard("{ArrowUp}");
    await user.keyboard("{ArrowUp}");
    await user.keyboard("{ArrowUp}");

    expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus();
  });

  it("displays a submenu when the user clicks on an item that has one", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));
    await user.click(screen.getByRole("button", { name: "Item 2" }));

    expect(screen.getByRole("button", { name: "Subitem 1" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Subitem 2" })).toBeVisible();
  });

  it("does not display a submenu when the user clicks on a disabled item that has one", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
        disabledItems={[1]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));
    await user.click(screen.getByRole("button", { name: "Item 2" }));

    expect(
      screen.queryByRole("button", { name: "Subitem 1" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Subitem 2" }),
    ).not.toBeInTheDocument();
  });

  it("displays a submenu when one is passed to an item and the user presses Enter whilst it is focused", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
    );

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");

    expect(screen.getByRole("button", { name: "Subitem 1" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Subitem 2" })).toBeVisible();
  });

  it("displays a submenu when one is passed to an item and the user presses ArrowRight whilst it is focused", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
    );

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("button", { name: "Subitem 1" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Subitem 2" })).toBeVisible();
  });

  it("does not loop focus to the first item within the submenu when the user presses ArrowDown", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
    );

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("button", { name: "Subitem 1" })).toHaveFocus();

    await user.keyboard("{ArrowDown}");

    expect(screen.getByRole("button", { name: "Subitem 2" })).toHaveFocus();

    await user.keyboard("{ArrowDown}");

    expect(screen.getByRole("button", { name: "Subitem 2" })).toHaveFocus();
  });

  it("does not loop focus to the last item within the submenu when the user presses ArrowUp", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
    );

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("button", { name: "Subitem 1" })).toHaveFocus();

    await user.keyboard("{ArrowUp}");

    expect(screen.getByRole("button", { name: "Subitem 1" })).toHaveFocus();
  });

  it("focuses the first item within the submenu when the user presses Home", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
    );

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("button", { name: "Subitem 1" })).toHaveFocus();

    await user.keyboard("{ArrowDown}");

    expect(screen.getByRole("button", { name: "Subitem 2" })).toHaveFocus();

    await user.keyboard("{Home}");

    expect(screen.getByRole("button", { name: "Subitem 1" })).toHaveFocus();
  });

  it("focuses the last item within the submenu when the user presses End", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
    );

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("button", { name: "Subitem 1" })).toHaveFocus();

    await user.keyboard("{End}");

    expect(screen.getByRole("button", { name: "Subitem 2" })).toHaveFocus();
  });

  it("focuses the parent item of the submenu when the user presses ArrowLeft when focus is within the submenu", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
    );

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("button", { name: "Subitem 1" })).toHaveFocus();

    await user.keyboard("{ArrowLeft}");

    expect(screen.getByRole("button", { name: "Item 2" })).toHaveFocus();
  });

  it.each([false, true])(
    "keeps a portalled parent menu open after clicking its background and handles the next outside click (synchronous submenu close=%s)",
    async (synchronousSubmenuClose) => {
      const user = userEvent.setup();
      const onClose = jest.fn();
      render(
        <PopoverMenuWithState<HTMLButtonElement>
          isButtonMenu
          disablePortal={false}
          popoverControl={popoverControlButton}
          synchronousSubmenuClose={synchronousSubmenuClose}
          onClose={onClose}
        />,
      );

      await user.click(screen.getByRole("button", { name: "Button label" }));
      await waitFor(() =>
        expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
      );
      await user.keyboard("{ArrowDown}{ArrowRight}");
      expect(screen.getByRole("button", { name: "Subitem 1" })).toHaveFocus();

      await user.click(screen.getAllByRole("list")[0]);
      expect(
        screen.queryByRole("button", { name: "Subitem 1" }),
      ).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Item 1" })).toBeVisible();
      expect(screen.getByRole("button", { name: "Item 2" })).toHaveFocus();
      expect(onClose).not.toHaveBeenCalled();

      await user.click(document.body);
      expect(screen.queryByRole("list")).not.toBeInTheDocument();
      expect(onClose).toHaveBeenCalledTimes(1);
    },
  );

  it.each([false, true])(
    "closes the open menu and submenu once on an outside click with synchronous submenu close=%s",
    async (synchronousSubmenuClose) => {
      const user = userEvent.setup();
      const onClose = jest.fn();
      render(
        <PopoverMenuWithState<HTMLButtonElement>
          isButtonMenu
          popoverControl={popoverControlButton}
          synchronousSubmenuClose={synchronousSubmenuClose}
          onClose={onClose}
        />,
      );

      await user.click(screen.getByRole("button", { name: "Button label" }));
      await user.click(screen.getByRole("button", { name: "Item 2" }));

      expect(screen.getByRole("button", { name: "Subitem 1" })).toBeVisible();
      expect(screen.getByRole("button", { name: "Subitem 2" })).toBeVisible();

      await user.click(document.body);

      expect(onClose).toHaveBeenCalledTimes(1);

      expect(
        screen.queryByRole("button", { name: "Subitem 1" }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "Subitem 2" }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "Item 1" }),
      ).not.toBeInTheDocument();
      expect(
        screen.queryByRole("button", { name: "Item 2" }),
      ).not.toBeInTheDocument();
    },
  );

  it.each([
    { disablePortal: true, shift: false },
    { disablePortal: true, shift: true },
    { disablePortal: false, shift: false },
    { disablePortal: false, shift: true },
  ])(
    "closes the submenu and main menu once when tabbing from a submenu item with shift=$shift and disablePortal=$disablePortal",
    async ({ disablePortal, shift }) => {
      const user = userEvent.setup();
      const onClose = jest.fn();
      render(
        <PopoverMenuWithState<HTMLButtonElement>
          isButtonMenu
          disablePortal={disablePortal}
          popoverControl={popoverControlButton}
          onClose={onClose}
        />,
      );

      await user.click(screen.getByRole("button", { name: "Button label" }));
      // Opening schedules focus on the first item for the next animation frame.
      // Wait for that before opening a submenu so it cannot steal submenu focus.
      await waitFor(() => {
        expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus();
      });
      const parentItem = screen.getByRole("button", { name: "Item 2" });
      await user.click(parentItem);

      const submenuItem = screen.getByRole("button", { name: "Subitem 1" });
      expect(submenuItem).toHaveFocus();

      // Simulate pressing the Tab key to move focus away from the submenu item
      // fireEvent used to avoid trying to move focus in unit test as it breaks outside browser
      fireEvent.keyDown(submenuItem, { key: "Tab", shiftKey: shift });

      expect(submenuItem).not.toBeInTheDocument();
      expect(parentItem).not.toBeInTheDocument();
      expect(
        screen.getByRole("button", { name: "Button label" }),
      ).toHaveAttribute("aria-expanded", "false");
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(onClose).toHaveBeenCalledWith(
        expect.objectContaining({ key: "Tab", shiftKey: shift }),
      );
    },
  );

  it("closes one menu at a time and focuses its trigger when the user presses Escape", async () => {
    const user = userEvent.setup();
    const onClose = jest.fn();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
        onClose={onClose}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));
    await user.click(screen.getByRole("button", { name: "Item 2" }));

    expect(screen.getByRole("button", { name: "Subitem 1" })).toBeVisible();
    expect(screen.getByRole("button", { name: "Subitem 2" })).toBeVisible();

    screen.getByRole("button", { name: "Subitem 1" }).focus();
    await user.keyboard("{Escape}");

    expect(
      screen.queryByRole("button", { name: "Subitem 1" }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Subitem 2" }),
    ).not.toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Item 2" })).toHaveFocus();
    expect(
      screen.getByRole("button", { name: "Button label" }),
    ).toHaveAttribute("aria-expanded", "true");
    expect(onClose).not.toHaveBeenCalled();

    await user.keyboard("{Escape}");

    expect(
      screen.queryByRole("button", { name: "Item 2" }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Button label" })).toHaveFocus();
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith(
      expect.objectContaining({ key: "Escape" }),
    );
  });

  it("does not display a submenu when the child of a submenu item has a child with disabled attribute", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
        applyDisabledButton="disabled"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));
    await user.click(screen.getByRole("button", { name: "Item 2" }));

    expect(
      screen.queryByRole("button", { name: "Subitem 1" }),
    ).not.toBeInTheDocument();
  });

  it("does not display a submenu when the child of a submenu item has a child with aria-disabled=true attribute", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
        applyDisabledButton="aria-disabled-bool"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));
    await user.click(screen.getByRole("button", { name: "Item 2" }));

    expect(
      screen.queryByRole("button", { name: "Subitem 1" }),
    ).not.toBeInTheDocument();
  });

  it("does not display a submenu when the child of a submenu item has a child with aria-disabled='true' attribute", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
        applyDisabledButton="aria-disabled-string"
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));
    await user.click(screen.getByRole("button", { name: "Item 2" }));

    expect(
      screen.queryByRole("button", { name: "Subitem 1" }),
    ).not.toBeInTheDocument();
  });

  it("moves focus back to the submenu first item when the user presses ArrowRight from the parent and the submenu is open", async () => {
    const user = userEvent.setup();
    render(
      <PopoverMenuWithState<HTMLButtonElement>
        isButtonMenu
        popoverControl={popoverControlButton}
      />,
    );

    await user.click(screen.getByRole("button", { name: "Button label" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "Item 1" })).toHaveFocus(),
    );

    await user.keyboard("{ArrowDown}");
    await user.keyboard("{Enter}");

    expect(screen.getByRole("button", { name: "Subitem 1" })).toHaveFocus();

    await user.click(screen.getByRole("button", { name: "Item 2" }));

    expect(screen.getByRole("button", { name: "Item 2" })).toHaveFocus();

    await user.keyboard("{ArrowRight}");

    expect(screen.getByRole("button", { name: "Subitem 1" })).toHaveFocus();
  });
});

test("the dropdown key handler closes the menu for a non-element event target", () => {
  render(<ul aria-label="Menu" />);
  const ref = { current: screen.getByRole<HTMLUListElement>("list") };
  const onClose = jest.fn();
  const setAriaActivedescendant = jest.fn();
  const { result } = renderHook(() =>
    useHandleDropdownMenuKeyDown(ref, setAriaActivedescendant, onClose, {
      isButtonMenu: true,
    }),
  );
  const nativeEvent = new KeyboardEvent("keydown", { key: "Tab" });

  result.current({
    target: document,
    key: "Tab",
    nativeEvent,
  } as unknown as React.KeyboardEvent<HTMLElement>);

  expect(onClose).toHaveBeenCalledTimes(1);
  expect(onClose).toHaveBeenCalledWith(nativeEvent);
  expect(setAriaActivedescendant).not.toHaveBeenCalled();
});

test("renders the list container with the expected max-height when size is small", () => {
  renderPopoverMenu({ open: true, size: "small" });
  const listbox = screen.getAllByRole("listbox")[0];

  expect(listbox).toHaveStyleRule(
    "max-height",
    "calc(5 * var(--global-size-s))",
  );
});

test("renders the list container with the expected max-height when size is medium", () => {
  renderPopoverMenu({ open: true, size: "medium" });
  const listbox = screen.getAllByRole("listbox")[0];

  expect(listbox).toHaveStyleRule(
    "max-height",
    "calc(5 * var(--global-size-m))",
  );
});

test("renders the list container with the expected max-height when size is large", () => {
  renderPopoverMenu({ open: true, size: "large" });
  const listbox = screen.getAllByRole("listbox")[0];

  expect(listbox).toHaveStyleRule(
    "max-height",
    "calc(5 * var(--global-size-l))",
  );
});

test.each([
  ["small", "xs", "xs"],
  ["medium", "s", "s"],
  ["large", "m", "s"],
] as const)(
  "renders the menu content with the expected padding when size is %s",
  (size, verticalPadding, horizontalPadding) => {
    renderPopoverMenu({ open: true, size });

    expect(screen.getByTestId("menu-content")).toHaveStyleRule(
      "padding",
      `var(--global-space-comp-${verticalPadding}) var(--global-space-comp-${horizontalPadding})`,
    );
  },
);

describe("getSubmenuOffset", () => {
  const createReference = (wrapperPadding?: string) => {
    const reference = document.createElement("li");

    if (wrapperPadding === undefined) return reference;

    const wrapper = document.createElement("div");
    wrapper.setAttribute("data-role", "menu-content");
    wrapper.style.paddingRight = wrapperPadding;
    wrapper.appendChild(reference);
    document.body.appendChild(wrapper);

    return reference;
  };

  afterEach(() => {
    document.body.innerHTML = "";
  });

  it("returns the parent menu's horizontal padding", () => {
    expect(
      getSubmenuOffset({ elements: { reference: createReference("8px") } }),
    ).toBe(8);
  });

  it("returns 0 when the parent menu has no resolvable padding", () => {
    expect(
      getSubmenuOffset({ elements: { reference: createReference("") } }),
    ).toBe(0);
  });

  it("returns 0 when the reference is not inside a menu", () => {
    expect(
      getSubmenuOffset({ elements: { reference: createReference() } }),
    ).toBe(0);
  });
});

test("applies the action radius to the options", () => {
  renderPopoverMenu({ open: true });

  expect(screen.getByRole("option", { name: "Item 3" })).toHaveStyleRule(
    "border-radius",
    "var(--global-radius-action-m)",
  );
});

test("wraps any non-option children in list item with role of option", () => {
  render(
    <PopoverMenu
      open
      onOpen={() => {}}
      onClose={() => {}}
      popoverControl={() => <button>Control</button>}
    >
      <button>Not an option</button>
    </PopoverMenu>,
  );

  expect(screen.getByRole("option", { name: "Not an option" })).toBeVisible();
});

test("preserves caller-managed options and treats the reference and portalled menu as inside clicks", async () => {
  const user = userEvent.setup();
  const onClose = jest.fn();
  const CallerManagedMenu = () => {
    const [referenceElement, setReferenceElement] =
      React.useState<HTMLDivElement | null>(null);

    return (
      <>
        <div ref={setReferenceElement}>
          <PopoverMenu<HTMLInputElement>
            open
            disablePortal={false}
            wrapItems={false}
            clickAwayWithinReference
            controlElement={referenceElement}
            onClose={onClose}
            popoverControl={popoverControlInput}
          >
            <li role="option" aria-selected="false">
              Caller option
            </li>
          </PopoverMenu>
          <button>Reference action</button>
        </div>
        <button>Outside action</button>
      </>
    );
  };
  render(<CallerManagedMenu />);

  expect(screen.getAllByRole("option")).toHaveLength(1);
  await user.click(screen.getByRole("button", { name: "Reference action" }));
  await user.click(screen.getByRole("option", { name: "Caller option" }));
  expect(onClose).not.toHaveBeenCalled();
  await user.click(screen.getByRole("button", { name: "Outside action" }));
  expect(onClose).toHaveBeenCalledTimes(1);
});

test("clicking the menu wrapper does not close the menu", async () => {
  const user = userEvent.setup();
  const onClose = jest.fn();
  render(
    <PopoverMenu
      open
      onOpen={() => {}}
      onClose={onClose}
      popoverControl={() => <button>Control</button>}
    >
      <MenuItem>Option 1</MenuItem>
    </PopoverMenu>,
  );

  await user.click(screen.getByTestId("menu-wrapper"));

  expect(onClose).not.toHaveBeenCalled();
});

test("menu width matches the controlElement width", async () => {
  const rectSpy = jest
    .spyOn(HTMLElement.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: HTMLElement) {
      if (this.getAttribute("data-role") === "input-container") {
        return createRect(320);
      }

      if (this.getAttribute("data-component") === "popover-menu-control") {
        return createRect(640);
      }

      return createRect(120);
    });

  const MenuWithReferenceSelector = () => {
    const [open, setOpen] = React.useState(false);
    const [controlElement, setControlElement] =
      React.useState<HTMLDivElement | null>(null);

    return (
      <PopoverMenu<HTMLInputElement>
        open={open}
        onOpen={() => {}}
        onClose={() => setOpen(false)}
        controlElement={controlElement}
        popoverControl={(ref, controlProps) => (
          <div>
            <div
              data-role="input-container"
              data-testid="input-container"
              ref={setControlElement}
            >
              <input
                aria-label="combobox-label"
                {...controlProps}
                ref={ref}
                onClick={() => setOpen(true)}
              />
            </div>
          </div>
        )}
      >
        <MenuItem>Option 1</MenuItem>
      </PopoverMenu>
    );
  };

  render(<MenuWithReferenceSelector />);

  await userEvent.click(
    screen.getByRole("combobox", { name: "combobox-label" }),
  );

  await waitFor(() => {
    expect(screen.getByTestId("menu-wrapper")).toHaveStyle("width: 320px");
  });

  rectSpy.mockRestore();
});

test("re-resolves the reference when the controlElement target is replaced while open", async () => {
  const autoUpdateSpy = jest.spyOn(floatingUi, "autoUpdate");

  const MenuWithSwappableReference = () => {
    const [useSecond, setUseSecond] = React.useState(false);
    const [controlElement, setControlElement] =
      React.useState<HTMLDivElement | null>(null);

    return (
      <PopoverMenu<HTMLInputElement>
        open
        onOpen={() => {}}
        onClose={() => {}}
        controlElement={controlElement}
        popoverControl={(ref, controlProps) => (
          <div>
            {useSecond ? (
              <div
                key="second"
                data-role="anchor-second"
                ref={setControlElement}
              />
            ) : (
              <div
                key="first"
                data-role="anchor-first"
                ref={setControlElement}
              />
            )}
            <input
              aria-label="combobox-label"
              {...controlProps}
              ref={ref}
              onClick={() => setUseSecond(true)}
            />
          </div>
        )}
      >
        <MenuItem>Option 1</MenuItem>
      </PopoverMenu>
    );
  };

  try {
    render(<MenuWithSwappableReference />);

    await waitFor(() => {
      const { calls } = autoUpdateSpy.mock;
      expect(calls.at(-1)?.[0]).toHaveAttribute("data-role", "anchor-first");
    });

    await userEvent.click(
      screen.getByRole("combobox", { name: "combobox-label" }),
    );

    await waitFor(() => {
      const { calls } = autoUpdateSpy.mock;
      expect(calls.at(-1)?.[0]).toHaveAttribute("data-role", "anchor-second");
    });
  } finally {
    autoUpdateSpy.mockRestore();
  }
});

test("menu width falls back to control wrapper width when controlElement is not provided", async () => {
  const rectSpy = jest
    .spyOn(HTMLElement.prototype, "getBoundingClientRect")
    .mockImplementation(function (this: HTMLElement) {
      if (this.getAttribute("data-role") === "input-container") {
        return createRect(320);
      }

      if (this.getAttribute("data-component") === "popover-menu-control") {
        return createRect(640);
      }

      return createRect(120);
    });

  const MenuWithReferenceFallback = () => {
    const [open, setOpen] = React.useState(false);

    return (
      <PopoverMenu<HTMLInputElement>
        open={open}
        onOpen={() => {}}
        onClose={() => setOpen(false)}
        popoverControl={(ref, controlProps) => (
          <div>
            <div data-role="input-container" data-testid="input-container">
              <input
                aria-label="combobox-label"
                {...controlProps}
                ref={ref}
                onClick={() => setOpen(true)}
              />
            </div>
          </div>
        )}
      >
        <MenuItem>Option 1</MenuItem>
      </PopoverMenu>
    );
  };

  render(<MenuWithReferenceFallback />);

  await userEvent.click(
    screen.getByRole("combobox", { name: "combobox-label" }),
  );

  await waitFor(() => {
    expect(screen.getByTestId("menu-wrapper")).toHaveStyle("width: 640px");
  });

  rectSpy.mockRestore();
});

describe("when animating the menu", () => {
  let heightSpy: jest.SpyInstance;

  beforeEach(() => {
    mockMatchMedia(true);
    heightSpy = jest
      .spyOn(HTMLUListElement.prototype, "offsetHeight", "get")
      .mockReturnValue(100);
  });

  afterEach(() => {
    jest.useRealTimers();
    heightSpy.mockRestore();
    mockMatchMedia(false);
  });

  const resizeList = (height: number) => {
    heightSpy.mockReturnValue(height);
    const [list] = screen.getAllByRole("listbox");
    const { calls, results } = (window.ResizeObserver as jest.Mock).mock;
    const index = results.findIndex(({ value }) =>
      value.observe.mock.calls.some(([target]: [Element]) => target === list),
    );

    act(() => {
      calls[index][0]([], results[index].value);
    });
  };

  it("animates the menu to the height of its content when reduced motion is not preferred", () => {
    renderPopoverMenu({ open: true });

    expect(screen.getByTestId("menu-content")).toHaveStyle({
      boxSizing: "content-box",
      height: "100px",
    });
    expect(screen.getByTestId("menu-wrapper")).toHaveStyleRule(
      "height",
      "calc(100px + 2 * var(--global-space-comp-s))",
    );
  });

  it("does not animate the menu when reduced motion is preferred", () => {
    mockMatchMedia(false);
    renderPopoverMenu({ open: true });

    expect(screen.getByTestId("menu-content")).not.toHaveStyleRule(
      "transition",
    );
    expect(screen.getByTestId("menu-wrapper")).not.toHaveStyleRule("height");
  });

  it("ends the reveal after the animation duration", () => {
    jest.useFakeTimers();
    renderPopoverMenu({ open: true });

    act(() => {
      jest.advanceTimersByTime(249);
    });

    expect(screen.getByTestId("menu-content")).toHaveStyle({
      height: "100px",
    });

    act(() => {
      jest.advanceTimersByTime(1);
    });

    expect(screen.getByTestId("menu-content")).not.toHaveStyleRule(
      "transition",
    );
    expect(screen.getByTestId("menu-wrapper")).not.toHaveStyleRule("height");
  });

  it("updates the height on resize without extending the reveal beyond its original time", () => {
    jest.useFakeTimers();
    renderPopoverMenu({ open: true });

    act(() => {
      jest.advanceTimersByTime(100);
    });
    resizeList(150);

    expect(screen.getByTestId("menu-content")).toHaveStyle({
      height: "150px",
    });

    act(() => {
      jest.advanceTimersByTime(150);
    });

    expect(screen.getByTestId("menu-content")).not.toHaveStyleRule(
      "transition",
    );
    expect(screen.getByTestId("menu-wrapper")).not.toHaveStyleRule("height");
  });

  it("does not restart the reveal when the content resizes after it has completed", () => {
    jest.useFakeTimers();
    renderPopoverMenu({ open: true });

    act(() => {
      jest.advanceTimersByTime(250);
    });
    resizeList(150);

    expect(screen.getByTestId("menu-content")).not.toHaveStyleRule(
      "transition",
    );
    expect(screen.getByTestId("menu-wrapper")).not.toHaveStyleRule("height");
  });
});
