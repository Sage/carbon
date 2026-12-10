import React, { useEffect, useRef, useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import Search from "../../components/search";
import { MenuItem, MenuItemHeading, PopoverMenu } from ".";

const ScrollCheckFrame = ({
  children,
  title,
  instructions,
}: {
  children: React.ReactNode;
  title: string;
  instructions: string;
}) => {
  const host = useRef<HTMLDivElement>(null);
  const panel = useRef<HTMLElement>(null);
  const [position, setPosition] = useState({ page: 0, container: 0 });
  const [baseline, setBaseline] = useState<typeof position | null>(null);

  useEffect(() => {
    const container = host.current;
    const update = () =>
      setPosition({
        page: Math.round(window.scrollY),
        container: Math.round(container?.scrollTop ?? 0),
      });
    update();
    window.addEventListener("scroll", update, { passive: true });
    container?.addEventListener("scroll", update, { passive: true });
    return () => {
      window.removeEventListener("scroll", update);
      container?.removeEventListener("scroll", update);
    };
  }, []);

  const prepare = () => {
    const container = host.current;
    if (!container) return;
    container.scrollTop = 200;
    window.scrollTo(
      0,
      window.scrollY +
        container.getBoundingClientRect().top -
        (panel.current?.offsetHeight ?? 200) -
        24,
    );
    const next = {
      page: Math.round(window.scrollY),
      container: Math.round(container.scrollTop),
    };
    setPosition(next);
    setBaseline(next);
  };

  return (
    <main style={{ padding: 24 }}>
      <header
        ref={panel}
        style={{
          position: "sticky",
          top: 0,
          zIndex: 1,
          background: "white",
          padding: 16,
          border: "1px solid #767676",
        }}
      >
        <h2 style={{ marginTop: 0 }}>{title}</h2>
        <p>
          Choose Start scroll check, then open the control below. Only the
          results list should scroll; page and container values should stay at
          their baseline.
        </p>
        <p>{instructions}</p>
        <button type="button" onClick={prepare}>
          Start scroll check
        </button>
        <p style={{ marginBottom: 0 }}>
          <output aria-label="Current scroll position">
            Page: {position.page}px; container: {position.container}px.
          </output>
          {baseline && (
            <span>
              {" "}
              Baseline — page: {baseline.page}px; container:{" "}
              {baseline.container}px.
            </span>
          )}
        </p>
      </header>
      <div style={{ height: 1100 }} />
      <div
        ref={host}
        role="region"
        aria-label="Scrollable QA container"
        style={{
          height: 340,
          overflow: "auto",
          border: "2px solid #767676",
          padding: 24,
        }}
      >
        <div style={{ height: 260 }} />
        <div style={{ width: 320, maxWidth: "100%" }}>{children}</div>
        <div style={{ height: 900 }} />
      </div>
      <div style={{ height: 4000 }} />
    </main>
  );
};

const MenuScrollQA = ({
  strategy,
  disablePortal,
  grouped,
}: {
  strategy: "absolute" | "fixed";
  disablePortal: boolean;
  grouped: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(18);
  const options = Array.from({ length: 30 }, (_, index) => (
    <MenuItem
      key={index}
      id={`qa-scroll-option-${index}`}
      selected={selected === index}
      style={{ minHeight: index % 3 === 0 ? 64 : 40, flexShrink: 0 }}
      onClick={() => {
        setSelected(index);
        setOpen(false);
      }}
    >
      Result {index + 1}
    </MenuItem>
  ));

  return (
    <ScrollCheckFrame
      title={`${strategy === "absolute" ? "Absolute" : "Fixed"} positioning, ${disablePortal ? "portal off" : "portal on"}`}
      instructions="Open, close and reopen the list. Try Arrow keys, Home, End, PageUp and PageDown. The selected result should be visible on opening; navigation should cross group headings without losing the highlighted result."
    >
      <PopoverMenu<HTMLInputElement>
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
        popoverStrategy={strategy}
        disablePortal={disablePortal}
        maxHeight="144px"
        focusSelectedOnOpen
        highlightSelectedOption
        enablePageNavigation
        matchReferenceWidth
        popoverControl={(ref, props) => (
          <label style={{ display: "block" }}>
            QA dropdown
            <input
              {...props}
              ref={ref}
              value={`Result ${selected + 1}`}
              readOnly
              onClick={() => setOpen((value) => !value)}
              style={{ display: "block", width: "100%", height: 40 }}
            />
          </label>
        )}
      >
        {grouped ? (
          <>
            <MenuItemHeading text="Recent results">
              {options.slice(0, 15)}
            </MenuItemHeading>
            <MenuItemHeading text="Suggested results">
              {options.slice(15)}
            </MenuItemHeading>
          </>
        ) : (
          options
        )}
      </PopoverMenu>
    </ScrollCheckFrame>
  );
};

const searchGroups = [
  "Recent results",
  "Suggested results",
  "Other results",
].map((heading, group) => ({
  heading,
  items: Array.from({ length: 15 }, (_, index) => ({
    value: `Result ${group * 15 + index + 1}`,
    label: `Result ${group * 15 + index + 1}`,
    ...(index % 4 === 0 && {
      subtext: "A result with additional detail to check variable-height rows.",
    }),
  })),
}));

const GroupedSearchQA = () => {
  const [value, setValue] = useState("result");
  const [open, setOpen] = useState(false);
  const [selection, setSelection] = useState("None");
  const groups = searchGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        item.label.toLowerCase().includes(value.toLowerCase()),
      ),
    }))
    .filter((group) => group.items.length > 0);
  return (
    <ScrollCheckFrame
      title="Grouped Search results"
      instructions="Focus Search to open three groups. Use ArrowDown and ArrowUp to move through every group, then Enter to select. Replace the text with result to repeat. Highlighted results should remain visible without moving the page or container."
    >
      <Search
        label="Search grouped results"
        value={value}
        open={open && value.length > 0 && groups.length > 0}
        maxHeight="160px"
        minQueryLength={1}
        listData={groups}
        onFocus={() => setOpen(true)}
        onChange={(event) => {
          setValue(event.target.value);
          setOpen(true);
        }}
        onClose={() => setOpen(false)}
        onListItemSelect={(next) => {
          setValue(next);
          setSelection(next);
          setOpen(false);
        }}
      />
      <p>
        Last selected result: <output>{selection}</output>
      </p>
    </ScrollCheckFrame>
  );
};

const meta = {
  title: "Popover Menu/Scroll QA",
  component: MenuScrollQA,
  parameters: {
    layout: "fullscreen",
    chromatic: { disableSnapshot: true },
    themeProvider: { chromatic: { theme: "sage" } },
    docs: {
      description: {
        component:
          "Manual scroll regression checks. Use Canvas (the story view), then Start scroll check. Test with grouped results enabled and disabled. Search uses its existing positioning and portal defaults; the four menu stories expose the full configuration matrix.",
      },
    },
  },
  args: { strategy: "absolute", disablePortal: true, grouped: true },
  argTypes: {
    strategy: { control: false },
    disablePortal: { control: false },
    grouped: { name: "Group results", control: "boolean" },
  },
} satisfies Meta<typeof MenuScrollQA>;
export default meta;
type Story = StoryObj<typeof meta>;

export const AbsolutePortalOff: Story = { name: "Absolute — portal off" };
export const AbsolutePortalOn: Story = {
  name: "Absolute — portal on",
  args: { disablePortal: false },
};
export const FixedPortalOff: Story = {
  name: "Fixed — portal off",
  args: { strategy: "fixed" },
};
export const FixedPortalOn: Story = {
  name: "Fixed — portal on",
  args: { strategy: "fixed", disablePortal: false },
};
export const GroupedSearchResults: Story = {
  name: "Grouped Search results",
  render: () => <GroupedSearchQA />,
  parameters: { controls: { disable: true } },
};
