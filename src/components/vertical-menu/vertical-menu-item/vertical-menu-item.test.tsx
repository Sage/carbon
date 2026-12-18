import React from "react";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import {
  testStyledSystemPadding,
  testStyledSystemMargin,
} from "../../../__spec_helper__/__internal__/test-utils";
import Icon from "../../icon";
import { VerticalMenuItem, VerticalMenuFullScreen, VerticalMenu } from "..";

jest.mock("../../icon", () => {
  return jest.fn(() => null);
});

const IconMock = Icon as jest.MockedFunction<typeof Icon>;

describe("VerticalMenuItem", () => {
  beforeEach(() => {
    IconMock.mockClear();
  });

  testStyledSystemPadding(
    (props) => (
      <VerticalMenu>
        <VerticalMenuItem title="Item1" {...props}>
          foo
        </VerticalMenuItem>
      </VerticalMenu>
    ),
    () => screen.getByRole("button"),
  );

  testStyledSystemMargin(
    (props) => (
      <VerticalMenu>
        <VerticalMenuItem title="Item1" {...props}>
          foo
        </VerticalMenuItem>
      </VerticalMenu>
    ),
    () => screen.getByRole("listitem"),
  );

  describe("when is rendered without children", () => {
    it("should render with a custom height", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem
            data-role="item-wrapper"
            title="Item1"
            height="100px"
          />
        </VerticalMenu>,
      );

      expect(screen.getByTestId("item-wrapper")).toHaveStyle({
        minHeight: "100px",
      });
    });

    it("should render passed title", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" />
        </VerticalMenu>,
      );
      expect(screen.getByText("Item1")).toBeVisible();
    });

    it("should render adornment passed as a node", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" adornment={<div>Adornment</div>} />
        </VerticalMenu>,
      );
      expect(screen.getByText("Adornment")).toBeVisible();
    });

    it("should render passed active state as boolean", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem data-role="item-wrapper" title="Item1" active />
        </VerticalMenu>,
      );
      expect(screen.getByTestId("item-wrapper")).toHaveStyleRule(
        "background",
        "var(--nav-primary-bg-selected)",
        {
          modifier: ":before",
        },
      );
    });

    it("should keep the active marker visible on hover and focus", async () => {
      const user = userEvent.setup();
      render(
        <VerticalMenu>
          <VerticalMenuItem data-role="item-wrapper" title="Item1" active />
        </VerticalMenu>,
      );

      await user.hover(screen.getByRole("listitem"));

      expect(screen.getByTestId("item-wrapper")).not.toHaveStyleRule(
        "background",
        "transparent",
        {
          modifier: ":hover:before",
        },
      );

      expect(screen.getByTestId("item-wrapper")).not.toHaveStyleRule(
        "background",
        "transparent",
        {
          modifier: ":focus:before",
        },
      );
    });

    it("should render a custom icon when the `customIcon` prop is passed", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem
            title="Item1"
            customIcon={
              <svg width="24" height="24" data-role="custom-svg">
                <circle cx="12" cy="12" r="10" fill="red" />
              </svg>
            }
          />
        </VerticalMenu>,
      );

      expect(screen.getByTestId("custom-svg")).toBeVisible();
    });

    it("should render proper Icon when iconType prop is passed", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" iconType="add" />
        </VerticalMenu>,
      );
      expect(IconMock.mock.lastCall?.[0]).toEqual(
        expect.objectContaining({ type: "add" }),
      );
    });

    it("should render a custom icon with precedence when both `customIcon` & `iconType` are passed", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem
            title="Item1"
            iconType="add"
            customIcon={
              <svg width="24" height="24" data-role="custom-svg">
                <circle cx="12" cy="12" r="10" fill="red" />
              </svg>
            }
          />
        </VerticalMenu>,
      );

      expect(screen.getByTestId("custom-svg")).toBeVisible();
      expect(Icon).not.toHaveBeenCalled();
    });

    it('should render as an anchor when "href" prop is passed', () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" href="http://www.sage.com" />
        </VerticalMenu>,
      );
      const link = screen.getByRole("link");
      expect(link).toHaveAttribute("href", "http://www.sage.com");
      expect(link).toBeVisible();
    });

    it("should render as a button when children are passed", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1">
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );
      const button = screen.getByRole("button");
      expect(button).toBeVisible();
    });

    it("should render as a button when `onClick` is passed without children", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" onClick={() => {}} />
        </VerticalMenu>,
      );
      const button = screen.getByRole("button");
      expect(button).toBeVisible();
    });

    it("should render custom component when passed as a prop", () => {
      interface CustomComponentProps {
        customComponentTitle: string;
        children?: React.ReactNode;
      }

      const CustomComponent = ({
        customComponentTitle,
        children,
      }: CustomComponentProps) => (
        <>
          <div>{customComponentTitle}</div>
          <div>{children}</div>;
        </>
      );

      render(
        <VerticalMenu>
          <VerticalMenuItem
            title="Item1"
            component={CustomComponent}
            customComponentTitle="Custom component"
          />
        </VerticalMenu>,
      );
      expect(screen.getByText("Custom component")).toBeVisible();
    });

    it("should render anchor with precedence when both `href` and children are passed", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" href="#">
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );
      const link = screen.getByRole("link");
      expect(link).toBeVisible();
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("should render anchor with precedence when both `href` and `onClick` are passed", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" href="#" onClick={() => {}} />
        </VerticalMenu>,
      );
      const link = screen.getByRole("link");
      expect(link).toBeVisible();
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("should render custom component with precedence when both component and children are passed", () => {
      interface CustomComponentProps {
        customComponentTitle: string;
        children?: React.ReactNode;
      }

      const CustomComponent = ({
        customComponentTitle,
        children,
      }: CustomComponentProps) => (
        <>
          <div>{customComponentTitle}</div>
          <div>{children}</div>
        </>
      );

      render(
        <VerticalMenu>
          <VerticalMenuItem
            title="Item1"
            component={CustomComponent}
            customComponentTitle="Custom component"
          >
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );
      expect(screen.getByText("Custom component")).toBeVisible();
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("should render custom component with precedence when both component and `onClick` are passed", () => {
      interface CustomComponentProps {
        customComponentTitle: string;
        children?: React.ReactNode;
      }

      const CustomComponent = ({
        customComponentTitle,
        children,
      }: CustomComponentProps) => (
        <>
          <div>{customComponentTitle}</div>
          <div>{children}</div>
        </>
      );

      render(
        <VerticalMenu>
          <VerticalMenuItem
            title="Item1"
            component={CustomComponent}
            customComponentTitle="Custom component"
            onClick={() => []}
          />
        </VerticalMenu>,
      );
      expect(screen.getByText("Custom component")).toBeVisible();
      expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });

    it("should render as button when both children and `onClick` are passed", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" onClick={() => {}}>
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );
      const button = screen.getByRole("button");
      expect(button).toBeVisible();
    });

    it("should render anchor with precedence when `href`, component, and children are all passed", () => {
      interface CustomComponentProps {
        customComponentTitle: string;
        children?: React.ReactNode;
      }

      const CustomComponent = ({
        customComponentTitle,
        children,
      }: CustomComponentProps) => (
        <>
          <div>{customComponentTitle}</div>
          <div>{children}</div>
        </>
      );

      render(
        <VerticalMenu>
          <VerticalMenuItem
            title="Item1"
            component={CustomComponent}
            customComponentTitle="Custom component"
            href="#"
          >
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );
      const link = screen.getByRole("link");
      expect(link).toBeVisible();
      expect(screen.queryByText("Custom component")).not.toBeInTheDocument();
    });
  });

  describe("when is rendered with children", () => {
    it("should render as a button", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1">
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );
      expect(screen.getByRole("button")).toBeVisible();
    });

    it("should not render children by default", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1">
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );
      expect(screen.queryByText("ChildItem1")).not.toBeInTheDocument();
    });

    it("should render children after item has been clicked on", async () => {
      const user = userEvent.setup();

      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1">
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );
      expect(screen.queryByText("ChildItem1")).not.toBeInTheDocument();
      await user.click(screen.getByText("Item1"));
      expect(screen.getByText("ChildItem1")).toBeVisible();
    });

    it.each([
      ["enter", "enter"],
      ["space", " "],
    ])(
      "should render children after focused item has been pressed on with %s",
      async (_, key) => {
        const user = userEvent.setup();

        render(
          <VerticalMenu>
            <VerticalMenuItem title="Item1">
              <VerticalMenuItem title="ChildItem1" />
            </VerticalMenuItem>
          </VerticalMenu>,
        );

        expect(screen.queryByText("ChildItem1")).not.toBeInTheDocument();
        await user.tab();
        await user.keyboard(`{${key}}`);
        expect(screen.getByText("ChildItem1")).toBeVisible();
      },
    );

    it("should render chevron icon", async () => {
      const user = userEvent.setup();

      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1">
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );

      expect(IconMock.mock.lastCall?.[0]).toEqual(
        expect.objectContaining({ type: "chevron_down_thick" }),
      );

      IconMock.mockClear();
      await user.click(screen.getByText("Item1"));
      expect(IconMock.mock.lastCall?.[0]).toEqual(
        expect.objectContaining({ type: "chevron_up_thick" }),
      );
    });

    it("should increase padding for each level of nested children", async () => {
      const user = userEvent.setup();

      render(
        <VerticalMenu>
          <VerticalMenuItem data-role="item" title="Item1">
            <VerticalMenuItem data-role="child-item" title="ChildItem1">
              <VerticalMenuItem
                data-role="grand-child-item"
                title="GrandChildItem1"
              />
            </VerticalMenuItem>
          </VerticalMenuItem>
        </VerticalMenu>,
      );

      expect(screen.getByRole("list")).toHaveStyleRule(
        "padding-left",
        "var(--global-space-none)",
      );

      await user.click(screen.getByText("Item1"));
      expect(screen.getAllByRole("list")[1]).toHaveStyleRule(
        "padding-left",
        "var(--global-space-comp-l)",
      );

      await user.click(screen.getByText("ChildItem1"));
      expect(screen.getAllByRole("list")[2]).toHaveStyleRule(
        "padding-left",
        "var(--global-space-comp-l)",
      );
    });

    it.each([
      ["iconType", { iconType: "home" as const }],
      ["customIcon", { customIcon: <span>icon</span> }],
    ])(
      "should indent children to line up with the parent's title when the parent has an %s",
      async (_, iconProps) => {
        const user = userEvent.setup();

        render(
          <VerticalMenu>
            <VerticalMenuItem title="Item1" {...iconProps}>
              <VerticalMenuItem title="ChildItem1" />
            </VerticalMenuItem>
          </VerticalMenu>,
        );

        await user.click(screen.getByRole("button", { name: /Item1/ }));
        expect(screen.getAllByRole("list")[1]).toHaveStyleRule(
          "padding-left",
          "calc(var(--global-size-2-xs) + var(--global-space-comp-m))",
        );
      },
    );

    it("should render adornment passed as a render function", async () => {
      const user = userEvent.setup();

      render(
        <VerticalMenu>
          <VerticalMenuItem
            title="Item1"
            adornment={(isOpen) => !isOpen && <div>Adornment</div>}
          >
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );

      expect(screen.getByText("Adornment")).toBeVisible();
      await user.click(screen.getByText("Item1"));
      expect(screen.queryByText("Adornment")).not.toBeInTheDocument();
    });

    it("should render passed active state as render function", async () => {
      const user = userEvent.setup();

      render(
        <VerticalMenu>
          <VerticalMenuItem
            data-role="item"
            title="Item1"
            active={(isOpen) => !isOpen}
          >
            <VerticalMenuItem data-role="child-item" title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );

      expect(screen.getByTestId("item")).toHaveStyleRule(
        "background",
        "var(--nav-primary-bg-selected)",
        {
          modifier: ":before",
        },
      );

      await user.click(screen.getByText("Item1"));
      expect(screen.getByTestId("child-item")).not.toHaveStyleRule(
        "background",
        "var(--colorsComponentsLeftnavWinterStandardSelected)",
        {
          modifier: ":before",
        },
      );
    });
  });

  describe("when collapsed", () => {
    it("does not show a flyout arrow for a custom component that cannot toggle children", async () => {
      const user = userEvent.setup();
      render(
        <VerticalMenu collapsed>
          <VerticalMenuItem title="Parent" component="button">
            <VerticalMenuItem title="Child" href="#child" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );

      expect(IconMock).not.toHaveBeenCalledWith(
        expect.objectContaining({ type: "caret_right" }),
        expect.anything(),
      );
      await user.click(screen.getByRole("button", { name: "Parent" }));
      await user.keyboard("{Enter}");
      expect(screen.queryByRole("group")).not.toBeInTheDocument();
    });

    it.each([
      { description: "a default parent", props: {} },
      {
        description: "href taking precedence over a custom component",
        props: { component: "button" as const, href: "#parent" },
      },
    ])("shows a working flyout arrow for $description", async ({ props }) => {
      const user = userEvent.setup();
      render(
        <VerticalMenu collapsed>
          <VerticalMenuItem title="Parent" {...props}>
            <VerticalMenuItem title="Child" href="#child" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );

      expect(IconMock).toHaveBeenCalledWith(
        expect.objectContaining({ type: "caret_right" }),
        expect.anything(),
      );
      await user.click(
        screen.getByRole(props.href ? "link" : "button", { name: "Parent" }),
      );
      expect(screen.getByRole("group", { name: "Parent" })).toBeVisible();
    });
  });

  describe("aria-current", () => {
    it("should pass aria-current to anchor menu items", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" href="#" ariaCurrent="page" />
        </VerticalMenu>,
      );

      const link = screen.getByRole("link");
      expect(link).toHaveAttribute("aria-current", "page");
    });

    it("should pass aria-current to button menu items", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem
            title="Item1"
            onClick={() => {}}
            ariaCurrent="page"
          />
        </VerticalMenu>,
      );

      const button = screen.getByRole("button");
      expect(button).toHaveAttribute("aria-current", "page");
    });
  });

  describe("when rendered inside of VerticalMenuFullScreen", () => {
    it("always render VerticalMenuItems open on all levels", () => {
      render(
        <VerticalMenu>
          <VerticalMenuFullScreen isOpen onClose={() => {}}>
            <VerticalMenuItem title="Item1">
              <VerticalMenuItem title="ChildItem1">
                <VerticalMenuItem title="GrandChildItem1" />
              </VerticalMenuItem>
            </VerticalMenuItem>
          </VerticalMenuFullScreen>
        </VerticalMenu>,
      );

      expect(screen.getByText("Item1")).toBeVisible();
      expect(screen.getByText("ChildItem1")).toBeVisible();
      expect(screen.getByText("GrandChildItem1")).toBeVisible();
    });
  });

  describe("when the defaultOpen prop is set", () => {
    it("then the item content should be rendered", () => {
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" defaultOpen>
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );

      expect(screen.getByText("ChildItem1")).toBeVisible();
    });
  });

  it("should have the expected data attributes", () => {
    render(
      <VerticalMenu>
        <VerticalMenuItem
          title="Item1"
          data-element="foo"
          data-role="bar"
          href="foo"
        />
      </VerticalMenu>,
    );

    const anchor = within(screen.getByRole("listitem")).getByRole("link");

    expect(anchor).toHaveAttribute("data-component", "vertical-menu-item");
    expect(anchor).toHaveAttribute("data-element", "foo");
    expect(anchor).toHaveAttribute("data-role", "bar");
  });

  describe("onClick callback", () => {
    it("should trigger onClick when rendered as an anchor and clicked", async () => {
      const onClickMock = jest.fn();
      const user = userEvent.setup();
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" href="#" onClick={onClickMock} />
        </VerticalMenu>,
      );
      await user.click(screen.getByRole("link"));
      expect(onClickMock).toHaveBeenCalledTimes(1);
    });

    it("should trigger onClick when rendered as an anchor and Enter key is pressed", async () => {
      const onClickMock = jest.fn();
      const user = userEvent.setup();
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" href="#" onClick={onClickMock} />
        </VerticalMenu>,
      );
      const link = screen.getByRole("link");
      await user.click(link);
      await user.keyboard("{Enter}");
      expect(onClickMock).toHaveBeenCalled();
    });

    it("should not trigger onClick when rendered as an anchor and Space key is pressed", async () => {
      const onClickMock = jest.fn();
      const user = userEvent.setup();
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" href="#" onClick={onClickMock} />
        </VerticalMenu>,
      );
      const link = screen.getByRole("link");
      link.focus();
      await user.keyboard(" ");
      expect(onClickMock).not.toHaveBeenCalled();
    });

    it("should trigger onClick when rendered as a button and clicked", async () => {
      const onClickMock = jest.fn();
      const user = userEvent.setup();
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" onClick={onClickMock}>
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );
      await user.click(screen.getByRole("button"));
      expect(onClickMock).toHaveBeenCalledTimes(1);
    });

    it("should trigger onClick when rendered as a button and Enter key is pressed", async () => {
      const onClickMock = jest.fn();
      const user = userEvent.setup();
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" onClick={onClickMock}>
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );
      const button = screen.getByRole("button");
      button.focus();
      await user.keyboard("{Enter}");
      expect(onClickMock).toHaveBeenCalledTimes(1);
    });

    it("should trigger onClick when rendered as a button and Space key is pressed", async () => {
      const onClickMock = jest.fn();
      const user = userEvent.setup();
      render(
        <VerticalMenu>
          <VerticalMenuItem title="Item1" onClick={onClickMock}>
            <VerticalMenuItem title="ChildItem1" />
          </VerticalMenuItem>
        </VerticalMenu>,
      );
      const button = screen.getByRole("button");
      button.focus();
      await user.keyboard(" ");
      expect(onClickMock).toHaveBeenCalledTimes(1);
    });
  });
});
