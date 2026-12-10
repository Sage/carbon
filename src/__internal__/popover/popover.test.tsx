import React from "react";
// Native API stubs must remain installed until component cleanup effects run.
// eslint-disable-next-line testing-library/no-manual-cleanup
import { render, screen, act, waitFor, cleanup } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as floatingUi from "@floating-ui/react-dom";

jest.mock("@floating-ui/react-dom", () => {
  const actual = jest.requireActual("@floating-ui/react-dom");

  return {
    ...actual,
    autoUpdate: jest.fn((_, __, update) => {
      update();
      return () => {};
    }),
    useFloating: jest.fn(actual.useFloating),
  };
});
import Popover, { PopoverProps } from "./popover.component";
import Dialog from "../../components/dialog";
import ModalContext from "../modal/modal.context";

const waitForPosition = () => waitFor(() => {});
const originalUseFloating = jest.requireActual(
  "@floating-ui/react-dom",
).useFloating;

afterEach(() => {
  jest.mocked(floatingUi.useFloating).mockImplementation(originalUseFloating);
});

const PopoverWithButton = ({
  children = <div>I float!</div>,
  ...props
}: Omit<PopoverProps, "children" | "reference"> & {
  children?: React.ReactElement;
}) => {
  const [referenceElement, setReferenceElement] =
    React.useState<HTMLButtonElement | null>(null);

  return (
    <>
      <button ref={setReferenceElement} type="button">
        Reference
      </button>
      <Popover reference={referenceElement} {...props}>
        {children}
      </Popover>
    </>
  );
};

test.each([false, true])(
  "takes the floating element out of document flow before parent layout effects (override=%s)",
  (override) => {
    const observePosition = jest.fn();
    const Example = () => {
      const childRef = React.useRef<HTMLDivElement>(null);
      React.useLayoutEffect(() => {
        observePosition(childRef.current?.style.position);
      }, []);
      const child = <div ref={childRef}>Floating content</div>;

      return (
        <Popover
          reference={null}
          childRefOverride={override ? childRef : undefined}
        >
          {override ? <article>{child}</article> : child}
        </Popover>
      );
    };

    render(<Example />);

    expect(observePosition).toHaveBeenCalledTimes(1);
    expect(observePosition).toHaveBeenCalledWith("absolute");
  },
);

test("popup content is visible by default", () => {
  render(
    <Popover reference={null}>
      <div>I float!</div>
    </Popover>,
  );

  expect(screen.getByText("I float!")).toBeVisible();
});

test("popup content is visible when hide prop is false", () => {
  render(
    <Popover hide={false} reference={null}>
      <div>I float!</div>
    </Popover>,
  );

  expect(screen.getByText("I float!")).toBeVisible();
});

test("popup content is hidden when hide prop is true", () => {
  render(
    <Popover hide reference={null}>
      <div>I float!</div>
    </Popover>,
  );

  expect(screen.getByText("I float!")).not.toBeVisible();
});

test("renders popup in the document body to avoid any ancestors affecting its layout and styling", async () => {
  render(
    <main>
      <PopoverWithButton />
    </main>,
  );
  await waitForPosition();

  expect(document.body).toHaveTextContent(/I float!/);
  expect(screen.getByRole("main")).not.toHaveTextContent(/I float!/);
});

test("renders popup within the component's ancestor as normal when disablePortal prop is true", async () => {
  render(
    <main>
      <PopoverWithButton disablePortal />
    </main>,
  );
  await waitForPosition();

  expect(screen.getByRole("main")).toHaveTextContent(/I float!/);
});

test("falls back to a body portal when the native popover API is unavailable", async () => {
  render(
    <main>
      <PopoverWithButton useTopLayer />
    </main>,
  );
  await waitForPosition();

  expect(screen.getByText("I float!")).toBeVisible();
  expect(screen.getByRole("main")).not.toHaveTextContent("I float!");
});

describe("native top layer", () => {
  const originalShowPopover = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    "showPopover",
  );
  const originalHidePopover = Object.getOwnPropertyDescriptor(
    HTMLElement.prototype,
    "hidePopover",
  );
  const nativeMatches = HTMLElement.prototype.matches;
  let openPopovers: Set<HTMLElement>;
  let matchesSpy: jest.SpyInstance;
  const showPopover = jest.fn(function (this: HTMLElement) {
    openPopovers.add(this);
  });
  const hidePopover = jest.fn(function (this: HTMLElement) {
    openPopovers.delete(this);
  });

  beforeEach(() => {
    openPopovers = new Set();
    showPopover.mockClear();
    hidePopover.mockClear();
    Object.defineProperties(HTMLElement.prototype, {
      showPopover: { configurable: true, value: showPopover },
      hidePopover: { configurable: true, value: hidePopover },
    });
    matchesSpy = jest
      .spyOn(HTMLElement.prototype, "matches")
      .mockImplementation(function (this: HTMLElement, selector: string) {
        return selector === ":popover-open"
          ? openPopovers.has(this)
          : nativeMatches.call(this, selector);
      });
  });

  afterEach(() => {
    // Unmount while the native API stubs are still available to cleanup effects.
    cleanup();
    matchesSpy.mockRestore();
    for (const [name, descriptor] of [
      ["showPopover", originalShowPopover],
      ["hidePopover", originalHidePopover],
    ] as const) {
      if (descriptor) {
        Object.defineProperty(HTMLElement.prototype, name, descriptor);
      } else {
        Reflect.deleteProperty(HTMLElement.prototype, name);
      }
    }
  });

  test("keeps content beside its trigger, uses fixed positioning, and hides it on unmount", async () => {
    const { unmount } = render(
      <main>
        <PopoverWithButton useTopLayer />
      </main>,
    );
    const popover = showPopover.mock.instances[0];
    expect(screen.getByRole("main")).toHaveTextContent("I float!");
    expect(popover).toHaveAttribute("popover", "manual");
    expect(popover).toHaveStyle({
      position: "fixed",
      margin: "0",
      padding: "0",
      overflow: "visible",
    });
    expect(popover).toHaveStyleRule("border", "0");
    await waitFor(() =>
      expect(screen.getByText("I float!")).toHaveStyle({ position: "fixed" }),
    );

    unmount();

    expect(hidePopover).toHaveBeenCalledTimes(1);
    expect(hidePopover.mock.instances[0]).toBe(popover);
    expect(popover).not.toHaveAttribute("popover");
  });

  test("opens and closes with isOpen without hiding an already closed popover", () => {
    const { rerender, unmount } = render(
      <PopoverWithButton useTopLayer isOpen={false} />,
    );
    expect(showPopover).not.toHaveBeenCalled();

    rerender(<PopoverWithButton useTopLayer isOpen />);

    expect(showPopover).toHaveBeenCalledTimes(1);
    expect(hidePopover).not.toHaveBeenCalled();

    rerender(<PopoverWithButton useTopLayer isOpen={false} />);

    expect(hidePopover).toHaveBeenCalledTimes(1);
    expect(showPopover.mock.instances[0]).toHaveAttribute("popover", "manual");

    unmount();

    expect(hidePopover).toHaveBeenCalledTimes(1);
  });

  test("keeps a custom portal target instead of moving content into the closest dialog", async () => {
    const user = userEvent.setup();
    render(<aside aria-label="Submenu parent" />);
    const target = screen.getByRole("complementary", {
      name: "Submenu parent",
    });
    const PopoverInDialog = () => {
      const [reference, setReference] =
        React.useState<HTMLButtonElement | null>(null);
      const [open, setOpen] = React.useState(false);
      return (
        <ModalContext.Provider value={{ isInModal: true }}>
          <div role="dialog" aria-label="Parent dialog">
            <button
              ref={setReference}
              type="button"
              onClick={() => setOpen(true)}
            >
              Open popover
            </button>
            {open && (
              <Popover reference={reference} useTopLayer portalTarget={target}>
                <div>I float!</div>
              </Popover>
            )}
          </div>
        </ModalContext.Provider>
      );
    };
    render(<PopoverInDialog />);

    await user.click(screen.getByRole("button", { name: "Open popover" }));

    expect(target).toHaveTextContent("I float!");
    expect(screen.getByRole("dialog")).not.toHaveTextContent("I float!");
    expect(showPopover).toHaveBeenCalledTimes(1);
  });
});

test("when mounted, renders popup in the reference's nearest dialog ancestor if it has one", async () => {
  const DialogWithPopover = () => {
    const [isOpen, setIsOpen] = React.useState(false);
    const [referenceElement, setReferenceElement] =
      React.useState<HTMLButtonElement | null>(null);

    return (
      <Dialog open>
        <button
          ref={setReferenceElement}
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
        >
          Toggle popover
        </button>
        {isOpen && (
          <Popover reference={referenceElement}>
            <div>I float!</div>
          </Popover>
        )}
      </Dialog>
    );
  };
  const user = userEvent.setup();
  render(<DialogWithPopover />);

  // mount the popover
  await user.click(screen.getByRole("button", { name: /Toggle popover/ }));

  expect(screen.getByRole("dialog")).toHaveTextContent(/I float!/);
});

test("applies popup styling to the element specified via the childRefOverride prop", async () => {
  jest.mocked(floatingUi.useFloating).mockImplementation((options) => {
    const result = originalUseFloating(options);

    return { ...result, x: 12, y: 24 };
  });
  const UsingChildRefOverride = () => {
    const [referenceElement, setReferenceElement] =
      React.useState<HTMLButtonElement | null>(null);
    const floatingRef = React.useRef<HTMLDivElement>(null);

    return (
      <main>
        <button ref={setReferenceElement} type="button">
          Toggle popup
        </button>
        <Popover reference={referenceElement} childRefOverride={floatingRef}>
          <article>
            <div ref={floatingRef}>I float!</div>
          </article>
        </Popover>
      </main>
    );
  };
  const user = userEvent.setup();
  render(<UsingChildRefOverride />);

  await user.click(screen.getByRole("button", { name: /Toggle popup/ }));

  expect(screen.getByRole("article")).not.toHaveAttribute(
    "data-floating-placement",
  );
  expect(screen.getByText("I float!")).toHaveAttribute(
    "data-floating-placement",
  );
  expect(screen.getByText("I float!")).toHaveStyle({
    left: "12px",
    top: "24px",
  });
});

test("hides and restores a childRefOverride when its reference is clipped", async () => {
  let referenceHidden = false;
  jest.mocked(floatingUi.useFloating).mockImplementation((options) => {
    const result = originalUseFloating(options);

    return {
      ...result,
      middlewareData: { hide: { referenceHidden } },
      x: 12,
      y: 24,
    };
  });
  const UsingChildRefOverride = () => {
    const [referenceElement, setReferenceElement] =
      React.useState<HTMLButtonElement | null>(null);
    const floatingRef = React.useRef<HTMLDivElement>(null);

    return (
      <>
        <button ref={setReferenceElement} type="button">
          Reference
        </button>
        <Popover reference={referenceElement} childRefOverride={floatingRef}>
          <article>
            <div ref={floatingRef}>I float!</div>
          </article>
        </Popover>
      </>
    );
  };
  const { rerender } = render(<UsingChildRefOverride />);
  const floatingElement = screen.getByText("I float!");

  referenceHidden = true;
  rerender(<UsingChildRefOverride />);
  await waitFor(() => expect(floatingElement).not.toBeVisible());

  referenceHidden = false;
  rerender(<UsingChildRefOverride />);
  await waitFor(() => expect(floatingElement).toBeVisible());
  expect(floatingElement).toHaveStyle({ left: "12px", top: "24px" });
});

test("preserves child styles and clears the placement attribute when closed", async () => {
  const { rerender } = render(
    <PopoverWithButton isOpen placement="top">
      <div style={{ left: "50px", position: "static", top: "100px" }}>
        I float!
      </div>
    </PopoverWithButton>,
  );
  await waitForPosition();

  const floatingElement = screen.getByText("I float!");
  expect(floatingElement).toHaveStyle({ position: "absolute" });
  expect(floatingElement).toHaveAttribute("data-floating-placement", "top");

  rerender(
    <PopoverWithButton isOpen={false} placement="top">
      <div style={{ left: "50px", position: "static", top: "100px" }}>
        I float!
      </div>
    </PopoverWithButton>,
  );

  expect(floatingElement).toHaveStyle({
    left: "50px",
    position: "static",
    top: "100px",
  });
  expect(floatingElement).not.toHaveAttribute("data-floating-placement");
});

test.each([
  { expected: { left: "10px", top: "0px" }, x: 10, y: NaN },
  { expected: { left: "0px", top: "20px" }, x: NaN, y: 20 },
])(
  "falls back to zero coordinates when Floating UI returns NaN",
  async ({ expected, x, y }) => {
    jest.mocked(floatingUi.useFloating).mockImplementation((options) => {
      const result = originalUseFloating(options);

      return {
        ...result,
        x,
        y,
      };
    });

    render(<PopoverWithButton />);
    await waitForPosition();

    expect(screen.getByText("I float!")).toHaveStyle(expected);
  },
);

test("hides a clipped popover and restores focus when its trigger becomes visible", async () => {
  let referenceHidden = false;
  jest.mocked(floatingUi.useFloating).mockImplementation((options) => {
    const result = originalUseFloating(options);

    return {
      ...result,
      middlewareData: { hide: { referenceHidden } },
    };
  });

  const content = (
    <div>
      <button>Popover item</button>
    </div>
  );
  const { rerender } = render(<PopoverWithButton>{content}</PopoverWithButton>);
  const item = screen.getByRole("button", { name: "Popover item" });
  item.focus();

  referenceHidden = true;
  rerender(<PopoverWithButton>{content}</PopoverWithButton>);
  await waitFor(() => expect(item).not.toBeVisible());

  referenceHidden = false;
  rerender(<PopoverWithButton>{content}</PopoverWithButton>);

  await waitFor(() => expect(item).toBeVisible());
  expect(item).toHaveFocus();
});

test("does not restore focus when another element is active after a popover becomes visible", async () => {
  const user = userEvent.setup();
  let referenceHidden = false;
  jest.mocked(floatingUi.useFloating).mockImplementation((options) => {
    const result = originalUseFloating(options);

    return {
      ...result,
      middlewareData: { hide: { referenceHidden } },
    };
  });

  const content = (
    <div>
      <button>Popover item</button>
    </div>
  );
  const popoverWithOtherElement = () => (
    <>
      <PopoverWithButton>{content}</PopoverWithButton>
      <button type="button">Other element</button>
    </>
  );
  const { rerender } = render(popoverWithOtherElement());
  const item = screen.getByRole("button", { name: "Popover item" });
  item.focus();

  referenceHidden = true;
  rerender(popoverWithOtherElement());
  await waitFor(() => expect(item).not.toBeVisible());

  const focusSpy = jest.spyOn(item, "focus");
  await user.click(screen.getByRole("button", { name: "Other element" }));

  referenceHidden = false;
  rerender(popoverWithOtherElement());
  await waitFor(() => expect(item).toBeVisible());

  expect(focusSpy).not.toHaveBeenCalled();
  focusSpy.mockRestore();
});

test("does not restore focus to a disabled popover item", async () => {
  let referenceHidden = false;
  jest.mocked(floatingUi.useFloating).mockImplementation((options) => {
    const result = originalUseFloating(options);

    return {
      ...result,
      middlewareData: { hide: { referenceHidden } },
    };
  });

  const content = (
    <div>
      <button>Popover item</button>
    </div>
  );
  const { rerender } = render(<PopoverWithButton>{content}</PopoverWithButton>);
  const item = screen.getByRole("button", { name: "Popover item" });
  item.focus();

  referenceHidden = true;
  rerender(<PopoverWithButton>{content}</PopoverWithButton>);
  await waitFor(() => expect(item).not.toBeVisible());

  item.blur();
  item.setAttribute("disabled", "");
  const focusSpy = jest.spyOn(item, "focus");

  referenceHidden = false;
  rerender(<PopoverWithButton>{content}</PopoverWithButton>);
  await waitFor(() => expect(item).toBeVisible());

  expect(focusSpy).not.toHaveBeenCalled();
  focusSpy.mockRestore();
});

test("only auto-updates while open and cleans up when closed", async () => {
  const cleanup = jest.fn();
  const autoUpdateMock = jest.mocked(floatingUi.autoUpdate);
  autoUpdateMock.mockClear();
  autoUpdateMock.mockImplementationOnce(() => cleanup);

  const { rerender } = render(<PopoverWithButton isOpen={false} />);

  expect(autoUpdateMock).not.toHaveBeenCalled();

  rerender(<PopoverWithButton isOpen />);
  await waitForPosition();

  expect(autoUpdateMock).toHaveBeenCalledTimes(1);

  rerender(<PopoverWithButton isOpen={false} />);

  expect(cleanup).toHaveBeenCalledTimes(1);
});

test("renders popup within a transparent backdrop to prevent scrolling outside the popup when disableBackgroundUI is true", async () => {
  render(
    <main>
      <PopoverWithButton disableBackgroundUI />
      <p>Lorem ipsum dolor sit amet...</p>
    </main>,
  );
  await waitForPosition();

  const backdrop = screen.getByTestId("popup-backdrop");

  expect(backdrop).toHaveStyle({
    background: "transparent",
    position: "fixed",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  });

  const backdropIndex = getComputedStyle(backdrop).getPropertyValue("z-index");

  // non-default value
  expect(backdropIndex).toContain("--adaptiveSidebarModalBackdrop");
  // default value
  expect(backdropIndex).toContain("6000");
});

test("does not render a backdrop when disableBackgroundUI is false", async () => {
  render(
    <main>
      <PopoverWithButton />
      <p>Lorem ipsum dolor sit amet...</p>
    </main>,
  );
  await waitForPosition();

  expect(screen.queryByTestId("popup-backdrop")).not.toBeInTheDocument();
});

const PopoverInThemedWrapper = (
  props: Omit<PopoverProps, "children" | "reference">,
) => {
  const [referenceElement, setReferenceElement] =
    React.useState<HTMLButtonElement | null>(null);
  return (
    <div data-carbon-theme="dark" data-role="themed-wrapper">
      <button ref={setReferenceElement} type="button">
        Reference
      </button>
      <Popover reference={referenceElement} {...props}>
        <div>I float!</div>
      </Popover>
    </div>
  );
};

test("applies the nearest ancestor's carbon theme to the portalled content", async () => {
  render(<PopoverInThemedWrapper />);

  await waitFor(() =>
    expect(
      screen.getByTestId("carbon-portal-scoped-tokens-provider"),
    ).toHaveAttribute("data-carbon-theme", "dark"),
  );
});

test("updates the theme when the ancestor's data-carbon-theme changes, and clears it when removed", async () => {
  render(<PopoverInThemedWrapper />);
  const wrapper = screen.getByTestId("themed-wrapper");
  const provider = screen.getByTestId("carbon-portal-scoped-tokens-provider");

  await waitFor(() =>
    expect(provider).toHaveAttribute("data-carbon-theme", "dark"),
  );

  // fires the MutationObserver callback
  act(() => wrapper.setAttribute("data-carbon-theme", "light"));
  await waitFor(() =>
    expect(provider).toHaveAttribute("data-carbon-theme", "light"),
  );

  act(() => wrapper.removeAttribute("data-carbon-theme"));
  await waitFor(() =>
    expect(provider).not.toHaveAttribute("data-carbon-theme"),
  );
});

test("positions the popup once the reference element becomes available after the initial render", async () => {
  render(<PopoverWithButton />);

  await waitFor(() =>
    expect(screen.getByText("I float!")).toHaveAttribute(
      "data-floating-placement",
    ),
  );
});

test("does not position the popup when reference is null", async () => {
  render(
    <Popover reference={null}>
      <div>I float!</div>
    </Popover>,
  );

  await act(async () => {
    await Promise.resolve();
  });

  expect(screen.getByText("I float!")).not.toHaveAttribute(
    "data-floating-placement",
  );
});

test("repositions the popup against the new reference element when the reference changes", async () => {
  const measure = jest.fn(() => ({}));
  const middleware = [{ name: "measure", fn: measure }];
  const SwitchingReference = () => {
    const [elementA, setElementA] = React.useState<HTMLButtonElement | null>(
      null,
    );
    const [elementB, setElementB] = React.useState<HTMLButtonElement | null>(
      null,
    );
    const [useB, setUseB] = React.useState(false);

    return (
      <>
        <button ref={setElementA} type="button">
          Button A
        </button>
        <button ref={setElementB} type="button">
          Button B
        </button>
        <button type="button" onClick={() => setUseB(true)}>
          Switch
        </button>
        <Popover reference={useB ? elementB : elementA} middleware={middleware}>
          <div>I float!</div>
        </Popover>
      </>
    );
  };
  const user = userEvent.setup();

  render(<SwitchingReference />);
  await user.click(screen.getByRole("button", { name: "Switch" }));

  await waitFor(() =>
    expect(measure).toHaveBeenCalledWith(
      expect.objectContaining({
        elements: {
          reference: screen.getByRole("button", { name: "Button B" }),
          floating: screen.getByText("I float!"),
        },
      }),
    ),
  );
});

test("renders popup in the reference's nearest dialog ancestor when the reference resolves after the popover mounts", async () => {
  const DialogWithImmediatePopover = () => {
    const [referenceElement, setReferenceElement] =
      React.useState<HTMLButtonElement | null>(null);

    return (
      <Dialog open>
        <button ref={setReferenceElement} type="button">
          Reference
        </button>
        <Popover reference={referenceElement}>
          <div>I float!</div>
        </Popover>
      </Dialog>
    );
  };
  render(<DialogWithImmediatePopover />);

  await waitFor(() =>
    expect(screen.getByText("I float!")).toHaveAttribute(
      "data-floating-placement",
    ),
  );
  expect(screen.getByRole("dialog")).toHaveTextContent(/I float!/);
});

test("preserves a child callback cleanup while maintaining its positioning ref", async () => {
  const cleanupRef = jest.fn();
  const childRef = jest.fn<() => void, [HTMLDivElement | null]>(
    () => cleanupRef,
  );
  const Example = () => {
    const [reference, setReference] = React.useState<HTMLButtonElement | null>(
      null,
    );
    return (
      <>
        <button ref={setReference}>Anchor</button>
        <Popover reference={reference}>
          <div ref={childRef}>Floating content</div>
        </Popover>
      </>
    );
  };
  const { unmount } = render(<Example />);
  const floating = screen.getByText("Floating content");
  await waitFor(() => expect(floating).toHaveStyle({ position: "absolute" }));
  expect(childRef).toHaveBeenCalledWith(floating);
  unmount();
  expect(cleanupRef).toHaveBeenCalledTimes(1);
  expect(childRef).not.toHaveBeenCalledWith(null);
});

test.each([false, true])(
  "restarts positioning when the floating child is replaced (override=%s)",
  async (override) => {
    const originalRef = React.createRef<HTMLDivElement>();
    const replacementRef = React.createRef<HTMLDivElement>();
    const subscriptions: { node: HTMLElement | null; dispose: jest.Mock }[] =
      [];
    const autoUpdate = jest
      .spyOn(floatingUi, "autoUpdate")
      .mockImplementation((_, node, update) => {
        update();
        const dispose = jest.fn();
        subscriptions.push({ node, dispose });
        return dispose;
      });
    const Example = ({ replacement = false }) => {
      const [reference, setReference] =
        React.useState<HTMLButtonElement | null>(null);
      const floating = (
        <div
          key={replacement ? "new" : "old"}
          ref={override || !replacement ? originalRef : replacementRef}
        >
          {replacement ? "New floating child" : "Old floating child"}
        </div>
      );
      return (
        <>
          <button ref={setReference}>Anchor</button>
          <Popover
            reference={reference}
            childRefOverride={override ? originalRef : undefined}
          >
            {override ? <article>{floating}</article> : floating}
          </Popover>
        </>
      );
    };
    const view = render(<Example />);
    try {
      const oldNode = screen.getByText("Old floating child");
      await waitFor(() =>
        expect(oldNode).toHaveAttribute("data-floating-placement"),
      );
      const oldSubscriptions = subscriptions.filter(
        ({ node }) => node === oldNode,
      );
      expect(oldSubscriptions.length).toBeGreaterThan(0);

      view.rerender(<Example replacement />);

      const newNode = screen.getByText("New floating child");
      await waitFor(() =>
        expect(newNode).toHaveAttribute("data-floating-placement"),
      );
      expect(newNode).toHaveStyle({ position: "absolute" });
      expect(oldNode).not.toBeInTheDocument();
      expect(oldNode).not.toHaveAttribute("data-floating-placement");
      oldSubscriptions.forEach(({ dispose }) =>
        expect(dispose).toHaveBeenCalledTimes(1),
      );
      expect(subscriptions.some(({ node }) => node === newNode)).toBe(true);
      expect((override ? originalRef : replacementRef).current).toBe(newNode);
      expect(originalRef.current).toBe(override ? newNode : null);
      expect(
        override ? screen.getByRole("article") : oldNode,
      ).not.toHaveAttribute("data-floating-placement");
    } finally {
      view.unmount();
      autoUpdate.mockRestore();
    }
  },
);
