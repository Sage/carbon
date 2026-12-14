import React from "react";
import * as floatingUi from "@floating-ui/react-dom";

jest.mock("@floating-ui/react-dom", () => {
  const actual = jest.requireActual("@floating-ui/react-dom");

  return {
    ...actual,
    useFloating: jest.fn(actual.useFloating),
  };
});

import { render, screen, fireEvent, waitFor } from "@testing-library/react";

import Tooltip, { TooltipProps, InputSizes } from "./tooltip.component";
import { TooltipPositions } from "./tooltip.config";

jest.mock("react", () => ({
  ...jest.requireActual("react"),
  useId: jest.fn(() => "guid-12345"),
}));

const originalUseFloating = jest.requireActual(
  "@floating-ui/react-dom",
).useFloating;

afterEach(() => {
  jest.mocked(floatingUi.useFloating).mockImplementation(originalUseFloating);
});

function renderTooltip(props: Partial<TooltipProps> = {}) {
  return render(
    <Tooltip {...props} message={props.message || "foo"}>
      {props.children || <div data-role="tooltip-target">Target</div>}
    </Tooltip>,
  );
}

describe("Tooltip", () => {
  describe("controlled", () => {
    it("matches snapshot when isVisible is true", () => {
      const { container } = renderTooltip({ isVisible: true });
      expect(container).toMatchSnapshot();
    });

    it("matches snapshot when isVisible is false", () => {
      const { container } = renderTooltip({ isVisible: false });
      expect(container).toMatchSnapshot();
    });

    it("renders with generated data-portal-entrance when isVisible is true", () => {
      renderTooltip({ isVisible: true });
      const portalEntrance = screen.getByTestId("data-portal-entrance");
      expect(portalEntrance).toBeInTheDocument();
      expect(portalEntrance.getAttribute("data-portal-entrance")).toBeTruthy();
    });

    it("does not render portal entrance when isVisible is false", () => {
      renderTooltip({ isVisible: false });
      const portalEntrance = screen.queryByTestId("data-portal-entrance");
      expect(portalEntrance).not.toBeInTheDocument();
    });
  });

  describe("uncontrolled", () => {
    it("shows tooltip with delay when tooltip target is hovered", async () => {
      renderTooltip();
      const tooltipTarget = screen.getByText("Target");
      fireEvent.mouseEnter(tooltipTarget);

      expect(await screen.findByRole("tooltip")).toBeVisible();
    });

    it("hides tooltip after mouse leaves the tooltip target", async () => {
      renderTooltip();
      const tooltipTarget = screen.getByText("Target");
      fireEvent.mouseEnter(tooltipTarget);
      fireEvent.mouseLeave(tooltipTarget);

      await waitFor(() => {
        expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
      });
    });

    it("shows tooltip when tooltip target is focused", async () => {
      renderTooltip();
      const tooltipTarget = screen.getByText("Target");
      fireEvent.focus(tooltipTarget);

      expect(await screen.findByRole("tooltip")).toBeVisible();
    });

    it("hides tooltip when tooltip target is blurred", async () => {
      renderTooltip();
      const tooltipTarget = screen.getByText("Target");
      fireEvent.focus(tooltipTarget);
      fireEvent.blur(tooltipTarget);

      await waitFor(() => {
        expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
      });
    });
  });

  describe("styles", () => {
    describe("TooltipWrapper", () => {
      describe("default", () => {
        it("applies the default styles", () => {
          renderTooltip({ isVisible: true });

          const tooltip = screen.getByRole("tooltip");
          expect(tooltip).toHaveStyle({
            bottom: "auto",
            right: "auto",
            position: "absolute",
            display: "inline-block",
            padding: "8px 12px",
          });
          expect(tooltip).toHaveStyleRule("max-width", "300px");
          expect(tooltip).toHaveStyleRule("z-index", "6000");
          expect(tooltip).toHaveStyleRule("text-align", "left");
          expect(tooltip).toHaveStyleRule(
            "color",
            "var(--colorsSemanticNeutralYang100)",
          );
          expect(tooltip).toHaveStyleRule("word-break", "break-word");
          expect(tooltip).toHaveStyleRule("white-space", "pre-wrap");
          expect(tooltip).toHaveStyleRule("font-size", "14px");
          expect(tooltip).toHaveStyleRule("line-height", "1.5rem");
          expect(tooltip).toHaveStyleRule("font-weight", "400");
          expect(tooltip).toHaveStyleRule(
            "background-color",
            "var(--colorsSemanticNeutral500)",
          );
          expect(tooltip).toHaveStyleRule(
            "border-radius",
            "var(--borderRadius050)",
          );
        });

        it("applies the correct styles when size is 'large'", () => {
          renderTooltip({ isVisible: true, size: "large" });

          expect(screen.getByRole("tooltip")).toHaveStyle({
            fontSize: "16px",
          });
        });

        it("applies the correct styles  type === 'error'", () => {
          renderTooltip({ isVisible: true, type: "error" });

          expect(screen.getByRole("tooltip")).toHaveStyle({
            backgroundColor: "var(--colorsSemanticNegative500)",
          });
        });
      });

      describe("color props", () => {
        it("overrides default background when a valid css string is passed via 'bgColor'", () => {
          renderTooltip({ isVisible: true, bgColor: "pink" });

          expect(screen.getByRole("tooltip")).toHaveStyle({
            backgroundColor: "rgb(255, 192, 203)",
          });

          expect(screen.getByTestId("tooltip-pointer")).toHaveStyle({
            backgroundColor: "rgb(255, 192, 203)",
          });
        });

        it("overrides the type prop if background color passed via 'bgColor'", () => {
          renderTooltip({ isVisible: true, type: "error", bgColor: "pink" });

          expect(screen.getByRole("tooltip")).toHaveStyle({
            backgroundColor: "rgb(255, 192, 203)",
          });

          expect(screen.getByTestId("tooltip-pointer")).toHaveStyle({
            backgroundColor: "rgb(255, 192, 203)",
          });
        });

        it("overrides default font color when a valid css string is passed via 'fontColor'", () => {
          renderTooltip({ isVisible: true, fontColor: "pink" });

          expect(screen.getByRole("tooltip")).toHaveStyle({
            color: "rgb(255, 192, 203)",
          });
        });
      });
    });

    describe("when the tooltip targets a component that is a part of an input", () => {
      const isTopOrBottom = (position: TooltipPositions) =>
        ["top", "bottom"].includes(position);
      const offsets = (
        position: TooltipPositions,
      ): Record<InputSizes, number> => ({
        small: 5,
        medium: isTopOrBottom(position) ? 6 : 8,
        large: isTopOrBottom(position) ? 10 : 12,
      });

      describe.each(["top", "bottom", "left", "right"] as const)(
        "and position is %s",
        (position) => {
          it.each<InputSizes>(["small", "medium", "large"])(
            "sets the offset as expected when size is %s",
            (size) => {
              const useFloatingSpy = jest.spyOn(floatingUi, "useFloating");
              useFloatingSpy.mockClear();
              renderTooltip({
                isVisible: true,
                position,
                isPartOfInput: true,
                inputSize: size,
              });

              let middleware;
              if (useFloatingSpy.mock.calls[0][0]?.middleware?.[0]) {
                middleware = useFloatingSpy.mock.calls[0][0]?.middleware?.[0];
              }

              const middlewareOptions = middleware?.options;
              const optionFactory = Array.isArray(middlewareOptions)
                ? middlewareOptions[0]
                : middlewareOptions;
              const offsetOptions =
                typeof optionFactory === "function"
                  ? optionFactory({ placement: position })
                  : optionFactory;

              expect(offsetOptions).toMatchObject({
                mainAxis: offsets(position)[size],
              });
              useFloatingSpy.mockRestore();
            },
          );
        },
      );
    });

    describe("TooltipPointer", () => {
      it("applies the correct styles", () => {
        renderTooltip({ isVisible: true });

        expect(screen.getByTestId("tooltip-pointer")).toHaveStyle({
          zIndex: "6000",
          position: "absolute",
          width: "12px",
          height: "12px",
          transform: "rotate(45deg)",
        });
      });

      it("applies the correct styles when type === 'error'", () => {
        renderTooltip({ isVisible: true, type: "error" });

        expect(screen.getByTestId("tooltip-pointer")).toHaveStyleRule(
          "background",
          "var(--colorsSemanticNegative500)",
        );
      });

      it.each([
        ["top", "bottom"],
        ["right", "left"],
        ["bottom", "top"],
        ["left", "right"],
      ])("applies correct position", (floatingUiPlacement, arrowPlacement) => {
        const useFloatingSpy = jest
          .spyOn(floatingUi, "useFloating")
          .mockImplementation((props) => {
            return {
              ...originalUseFloating(props),
              placement: floatingUiPlacement,
            };
          });

        renderTooltip({ isVisible: true });

        expect(screen.getByTestId("tooltip-pointer")).toHaveStyle({
          [arrowPlacement]: "-6px",
        });

        useFloatingSpy.mockRestore();
      });
    });

    it("uses zero coordinates while Floating UI has not positioned the tooltip", () => {
      const useFloatingSpy = jest
        .spyOn(floatingUi, "useFloating")
        .mockImplementation((props) => ({
          ...originalUseFloating(props),
          x: null,
          y: undefined,
        }));

      renderTooltip({ isVisible: true });

      expect(screen.getByTestId("tooltip")).toHaveStyle({
        left: "0px",
        top: "0px",
      });

      useFloatingSpy.mockRestore();
    });
  });

  describe("flipOverrides", () => {
    let consoleSpy: jest.SpyInstance;

    beforeEach(() => {
      consoleSpy = jest
        .spyOn(global.console, "error")
        .mockImplementation(() => undefined);
    });

    afterEach(() => {
      consoleSpy.mockReset();
    });

    it("does not throw an error if a valid array is passed", () => {
      renderTooltip({ flipOverrides: ["top", "bottom"] });

      expect(consoleSpy).not.toHaveBeenCalled();
    });

    it("throws an error if a invalid array is passed", () => {
      expect(() => {
        // @ts-expect-error checking error when invalid prop passed
        renderTooltip({ flipOverrides: ["foo", "bar"] });
      }).toThrow();
    });
  });

  describe("Ref forwarding", () => {
    it("preserves cleanup callbacks for both the child and floating element", () => {
      const targetCleanup = jest.fn();
      const floatingCleanup = jest.fn();
      const targetRef = jest.fn<() => void, [HTMLButtonElement | null]>(
        () => targetCleanup,
      );
      const floatingRef = jest.fn<() => void, [HTMLDivElement | null]>(
        () => floatingCleanup,
      );
      const { unmount } = render(
        <Tooltip message="Details" isVisible ref={floatingRef}>
          <button ref={targetRef}>Target</button>
        </Tooltip>,
      );

      expect(targetRef).toHaveBeenCalledWith(screen.getByRole("button"));
      expect(floatingRef).toHaveBeenCalledWith(screen.getByRole("tooltip"));
      expect(targetCleanup).not.toHaveBeenCalled();
      expect(floatingCleanup).not.toHaveBeenCalled();

      unmount();
      expect(targetCleanup).toHaveBeenCalledTimes(1);
      expect(floatingCleanup).toHaveBeenCalledTimes(1);
      expect(targetRef).not.toHaveBeenCalledWith(null);
      expect(floatingRef).not.toHaveBeenCalledWith(null);
    });

    it("should forward a ref object correctly", async () => {
      const testRef = { current: null };
      render(
        <Tooltip message="foo" isVisible ref={testRef}>
          <span>Test tooltip</span>
        </Tooltip>,
      );

      expect(testRef.current).toEqual(screen.getByRole("tooltip"));
    });

    it("should forward a callback ref correctly", () => {
      const testCallbackRef = jest.fn();
      render(
        <Tooltip message="foo" isVisible ref={testCallbackRef}>
          <span>Test tooltip</span>
        </Tooltip>,
      );

      expect(testCallbackRef).toHaveBeenCalledWith(screen.getByRole("tooltip"));
    });
  });
});
