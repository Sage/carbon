import React from "react";
import { render, screen, fireEvent } from "@testing-library/react";
import Switch, { Switch as NamedSwitch } from "./switch.component";
import I18nProvider from "../i18n-provider";
import useMediaQuery from "../../hooks/useMediaQuery";

import { testStyledSystemMargin } from "../../__spec_helper__/__internal__/test-utils";

jest.mock("../../__internal__/utils/helpers/guid", () => () => "guid-123");

jest.mock("../../hooks/useMediaQuery", () => ({
  __esModule: true,
  default: jest.fn(),
}));

const mockUseMediaQuery = useMediaQuery as jest.MockedFunction<
  typeof useMediaQuery
>;

beforeEach(() => {
  mockUseMediaQuery.mockReturnValue(true);
});

testStyledSystemMargin(
  (props) => (
    <Switch
      data-role="switch-wrapper"
      checked={false}
      onChange={() => {}}
      {...props}
    />
  ),
  () => screen.getByTestId("switch-wrapper"),
);

const renderSwitch = (props = {}) =>
  render(<Switch checked={false} onChange={() => {}} {...props} />);

describe("Switch", () => {
  describe("rendering", () => {
    it("renders an accessible checkbox with role=switch", () => {
      renderSwitch();
      const input = screen.getByRole("switch");
      expect(input).toBeInTheDocument();
      expect(input).toHaveAttribute("type", "checkbox");
    });

    it("renders a visible label when the label prop is set", () => {
      renderSwitch({ label: "Toggle me" });
      expect(screen.getByText("Toggle me")).toBeInTheDocument();
    });

    it("associates the label with the input via htmlFor", () => {
      renderSwitch({ label: "Toggle me", id: "my-switch" });
      expect(screen.getByLabelText("Toggle me")).toHaveAttribute(
        "id",
        "my-switch",
      );
    });

    it("does not render a label element when label prop is omitted", () => {
      renderSwitch();
      expect(screen.queryByRole("label")).not.toBeInTheDocument();
    });

    it("applies data-component='switch' to the outer wrapper", () => {
      renderSwitch({ "data-role": "switch-wrapper" });
      expect(screen.getByTestId("switch-wrapper")).toHaveAttribute(
        "data-component",
        "switch",
      );
    });

    it("passes data-element to the outer wrapper", () => {
      renderSwitch({
        "data-role": "switch-wrapper",
        "data-element": "my-element",
      });
      expect(screen.getByTestId("switch-wrapper")).toHaveAttribute(
        "data-element",
        "my-element",
      );
    });

    it("passes the name attribute to the input", () => {
      renderSwitch({ name: "my-switch-name" });
      expect(screen.getByRole("switch")).toHaveAttribute(
        "name",
        "my-switch-name",
      );
    });

    it("passes the value attribute to the input", () => {
      renderSwitch({ value: "switch-val" });
      // toHaveValue() does not support checkbox inputs, so we must use toHaveAttribute
      // eslint-disable-next-line jest-dom/prefer-to-have-value
      expect(screen.getByRole("switch")).toHaveAttribute("value", "switch-val");
    });

    it("exports the component as a named export", () => {
      expect(NamedSwitch).toBeDefined();
    });
  });

  describe("On/Off state text", () => {
    it("renders Off and On text outside the track when not loading", () => {
      renderSwitch();
      expect(screen.getByText(/^(On|Off)$/i)).toBeInTheDocument();
    });

    it("uses locale text for On/Off labels", () => {
      const ControlledSwitch = () => {
        const [checked, setChecked] = React.useState(false);
        return (
          <I18nProvider
            locale={{
              locale: () => "en-US",
              switch: {
                on: () => "Yes",
                off: () => "No",
                processingLabel: () => "Processing...",
              },
            }}
          >
            <Switch checked={checked} onChange={() => setChecked((c) => !c)} />
          </I18nProvider>
        );
      };
      render(<ControlledSwitch />);
      expect(screen.getByText("No")).toBeInTheDocument();
      fireEvent.click(screen.getByRole("switch"));
      expect(screen.getByText("Yes")).toBeInTheDocument();
    });
  });

  describe("checked state", () => {
    it("sets aria-checked=false when unchecked", () => {
      renderSwitch({ checked: false });
      expect(screen.getByRole("switch")).not.toBeChecked();
    });

    it("sets aria-checked=true when checked", () => {
      renderSwitch({ checked: true });
      expect(screen.getByRole("switch")).toBeChecked();
    });
  });

  describe("onChange", () => {
    it("calls onChange when the input is clicked", () => {
      const onChange = jest.fn();
      renderSwitch({ onChange });
      fireEvent.click(screen.getByRole("switch"));
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it("calls onChange when the track is clicked", () => {
      const onChange = jest.fn();
      renderSwitch({ onChange });
      fireEvent.click(screen.getByTestId("switch-track"));
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it("calls onChange only once when the input is clicked directly", () => {
      const onChange = jest.fn();
      renderSwitch({ onChange });
      fireEvent.click(screen.getByRole("switch"));
      expect(onChange).toHaveBeenCalledTimes(1);
    });

    it("does not call onChange when the track is clicked while disabled", () => {
      const onChange = jest.fn();
      renderSwitch({ onChange, disabled: true });
      fireEvent.click(screen.getByTestId("switch-track"));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("does not call onChange when the track is clicked while loading", () => {
      const onChange = jest.fn();
      renderSwitch({ onChange, loading: true });
      fireEvent.click(screen.getByTestId("switch-track"));
      expect(onChange).not.toHaveBeenCalled();
    });

    it("calls onBlur when the input loses focus", () => {
      const onBlur = jest.fn();
      renderSwitch({ onBlur });
      fireEvent.focus(screen.getByRole("switch"));
      fireEvent.blur(screen.getByRole("switch"));
      expect(onBlur).toHaveBeenCalledTimes(1);
    });

    it("calls onFocus when the input gains focus", () => {
      const onFocus = jest.fn();
      renderSwitch({ onFocus });
      fireEvent.focus(screen.getByRole("switch"));
      expect(onFocus).toHaveBeenCalledTimes(1);
    });
  });

  describe("disabled", () => {
    it("disables the input when disabled prop is true", () => {
      renderSwitch({ disabled: true });
      expect(screen.getByRole("switch")).toBeDisabled();
    });

    it("applies disabled colour to the label when disabled", () => {
      renderSwitch({ label: "Toggle me", disabled: true });
      expect(screen.getByText("Toggle me")).toHaveStyleRule(
        "color",
        "var(--input-labelset-label-disabled)",
      );
    });

    it("applies disabled+checked background to the track when disabled and checked", () => {
      renderSwitch({ checked: true, disabled: true });
      const track = screen.getByTestId("switch-track");
      expect(track).toHaveStyleRule(
        "background-color",
        "var(--input-switch-bg-activate-disabled)",
      );
    });

    it.each([
      ["small", "var(--global-font-static-comp-medium-m)"],
      ["large", "var(--global-font-static-comp-medium-l)"],
    ])(
      "renders a required asterisk with the expected font when size is %s",
      (size, font) => {
        renderSwitch({ label: "Toggle me", required: true, size });
        const label = screen.getByText("Toggle me");
        expect(label).toHaveStyleRule("content", '"*"', {
          modifier: "::after",
        });
        expect(label).toHaveStyleRule("font", font, {
          modifier: "::after",
        });
      },
    );
  });

  describe("loading state", () => {
    it("hides On/Off state text when loading", () => {
      renderSwitch({ loading: true });
      expect(screen.queryByText(/^(On|Off)$/i)).not.toBeInTheDocument();
    });

    it("renders a loader element when loading", () => {
      renderSwitch({ loading: true });
      expect(screen.getByTestId("switch-loader")).toBeInTheDocument();
    });

    it("renders the default processing label 'Processing...' when loading", () => {
      renderSwitch({ loading: true });
      expect(screen.getByText("Processing...")).toBeInTheDocument();
    });

    it("uses locale text for the default processing label", () => {
      render(
        <I18nProvider
          locale={{
            locale: () => "en-US",
            switch: {
              on: () => "On",
              off: () => "Off",
              processingLabel: () => "En cours...",
            },
          }}
        >
          <Switch checked={false} onChange={() => {}} loading />
        </I18nProvider>,
      );
      expect(screen.getByText("En cours...")).toBeInTheDocument();
    });

    it("renders a custom processingLabel when provided", () => {
      renderSwitch({ loading: true, processingLabel: "Saving changes..." });
      expect(screen.getByText("Saving changes...")).toBeInTheDocument();
    });

    it("disables the input when loading", () => {
      renderSwitch({ loading: true });
      expect(screen.getByRole("switch")).toBeDisabled();
    });

    it("renders the processing row with column direction when processingLabelBelowSwitch is true", () => {
      renderSwitch({
        loading: true,
        processingLabelBelowSwitch: true,
      });
      expect(screen.getByText("Processing...")).toBeInTheDocument();
      expect(screen.getByTestId("switch-processing-row")).toHaveStyle({
        flexDirection: "column",
      });
    });

    it("renders the processing row with row direction by default", () => {
      renderSwitch({ loading: true });
      expect(screen.getByTestId("switch-processing-row")).toHaveStyle({
        flexDirection: "row",
      });
    });
  });

  describe("ref forwarding", () => {
    it("forwards ref as a ref object to the hidden input", () => {
      const ref = { current: null };
      render(<Switch ref={ref} checked={false} onChange={() => {}} />);
      expect(ref.current).toBe(screen.getByRole("switch"));
    });

    it("forwards ref as a ref callback to the hidden input", () => {
      const ref = jest.fn();
      render(<Switch ref={ref} checked={false} onChange={() => {}} />);
      expect(ref).toHaveBeenCalledWith(screen.getByRole("switch"));
    });

    it("sets ref to null after unmounting", () => {
      const ref = { current: null };
      const { unmount } = render(
        <Switch ref={ref} checked={false} onChange={() => {}} />,
      );
      unmount();
      expect(ref.current).toBe(null);
    });
  });

  describe("size prop", () => {
    it("renders without error for size='small'", () => {
      expect(() => renderSwitch({ size: "small" })).not.toThrow();
    });

    it("renders without error for size='large'", () => {
      expect(() => renderSwitch({ size: "large" })).not.toThrow();
    });

    it("passes size='extra-small' to the Loader when switch size is 'small' (default)", () => {
      renderSwitch({ loading: true });
      expect(screen.getByRole("presentation")).toHaveStyleRule(
        "height",
        "20px",
      );
    });

    it("passes size='small' to the Loader when switch size is 'large'", () => {
      renderSwitch({ loading: true, size: "large" });
      expect(screen.getByRole("presentation")).toHaveStyleRule(
        "height",
        "32px",
      );
    });

    it("translates the thumb by 32px when checked and size is 'large'", () => {
      render(<Switch checked onChange={() => {}} size="large" />);
      const thumb = screen.getByTestId("switch-thumb");
      expect(thumb).toHaveStyleRule("transform", "translateX(32px)");
    });

    it("applies activateDisabled background to thumb when checked and disabled", () => {
      render(<Switch checked onChange={() => {}} disabled />);
      const thumb = screen.getByTestId("switch-thumb");
      expect(thumb).toHaveStyleRule(
        "background-color",
        "var(--input-switch-fg-activate-disabled)",
      );
    });

    it("translates the loader wrapper by 32px when checked, loading and size is 'large'", () => {
      render(<Switch checked onChange={() => {}} loading size="large" />);
      const loaderWrapper = screen.getByTestId("switch-loader-wrapper");
      expect(loaderWrapper).toHaveStyleRule("transform", "translateX(32px)");
    });

    it("translates the loader wrapper by 15px when checked, loading and size is 'small'", () => {
      render(<Switch checked onChange={() => {}} loading size="small" />);
      const loaderWrapper = screen.getByTestId("switch-loader-wrapper");
      expect(loaderWrapper).toHaveStyleRule("transform", "translateX(15px)");
    });
  });

  describe("transitions", () => {
    describe("when prefers-reduced-motion is not set (transitions enabled)", () => {
      beforeEach(() => {
        mockUseMediaQuery.mockImplementation((query) => {
          if (query === "(prefers-reduced-motion: reduce)") return false;
          return true;
        });
      });

      it("applies transition to the track", () => {
        renderSwitch();
        const track = screen.getByTestId("switch-track");
        expect(track).toHaveStyleRule(
          "transition",
          "background-color 0.2s ease,border-color 0.2s ease",
        );
      });

      it("applies transition to the thumb", () => {
        renderSwitch();
        const thumb = screen.getByTestId("switch-thumb");
        expect(thumb).toHaveStyleRule(
          "transition",
          "transform 0.2s ease,background-color 0.2s ease",
        );
      });

      it("applies transition to the loader wrapper when loading", () => {
        renderSwitch({ loading: true });
        const loaderWrapper = screen.getByTestId("switch-loader-wrapper");
        expect(loaderWrapper).toHaveStyleRule(
          "transition",
          "transform 0.2s ease",
        );
      });
    });

    describe("when prefers-reduced-motion is set (transitions disabled)", () => {
      it("disables transition on the track", () => {
        renderSwitch();
        const track = screen.getByTestId("switch-track");
        expect(track).toHaveStyleRule("transition", "none");
      });

      it("disables transition on the thumb", () => {
        renderSwitch();
        const thumb = screen.getByTestId("switch-thumb");
        expect(thumb).toHaveStyleRule("transition", "none");
      });

      it("disables transition on the loader wrapper when loading", () => {
        renderSwitch({ loading: true });
        const loaderWrapper = screen.getByTestId("switch-loader-wrapper");
        expect(loaderWrapper).toHaveStyleRule("transition", "none");
      });
    });
  });

  describe("labelInline", () => {
    it("uses the default margin-right when labelInline is true and labelSpacing is not set", () => {
      renderSwitch({ label: "Toggle me", labelInline: true });
      expect(screen.getByText("Toggle me")).toHaveStyleRule(
        "margin-right",
        "var(--global-space-comp-s)",
      );
    });

    it("applies a calculated margin-right when labelInline is true and labelSpacing is provided", () => {
      renderSwitch({ label: "Toggle me", labelInline: true, labelSpacing: 2 });
      expect(screen.getByText("Toggle me")).toHaveStyleRule(
        "margin-right",
        "16px",
      );
    });

    it("applies width to the label wrapper when labelInline is true and labelWidth is provided", () => {
      renderSwitch({ label: "Toggle me", labelInline: true, labelWidth: 40 });
      expect(screen.getByTestId("switch-label-wrapper")).toHaveStyleRule(
        "width",
        "40%",
      );
    });
  });

  describe("size prop styles on label", () => {
    it("applies large font to the label when size is 'large'", () => {
      renderSwitch({ label: "Toggle me", size: "large" });
      expect(screen.getByText("Toggle me")).toHaveStyleRule(
        "font",
        "var(--global-font-static-comp-medium-l)",
      );
    });
  });

  describe("inputHint", () => {
    it.each(["inputHint", "labelHelp", "fieldHelp"] as const)(
      "preserves space below %s",
      (hintProp) => {
        renderSwitch({ [hintProp]: "Supporting text" });
        expect(screen.getByText("Supporting text")).toHaveStyleRule(
          "margin-bottom",
          "var(--global-space-comp-s)",
        );
      },
    );

    it("separates fieldHelp from the switch track", () => {
      renderSwitch({ fieldHelp: "Supporting text" });
      expect(screen.getByText("Supporting text")).toHaveStyleRule(
        "margin-top",
        "var(--global-space-comp-s)",
      );
    });

    it("renders hint text when inputHint is provided", () => {
      renderSwitch({ inputHint: "Some helpful hint" });
      expect(screen.getByTestId("hint-text")).toBeInTheDocument();
      expect(screen.getByTestId("hint-text")).toHaveTextContent(
        "Some helpful hint",
      );
    });

    it.each(["inputHint", "fieldHelp"] as const)(
      "renders %s with the typography for each switch size",
      (hintProp) => {
        const { rerender } = render(
          <Switch
            checked={false}
            onChange={() => {}}
            {...{ [hintProp]: "Hint" }}
          />,
        );
        expect(screen.getByText("Hint")).toHaveStyleRule(
          "font",
          "var(--global-font-static-comp-regular-s)",
        );

        rerender(
          <Switch
            checked={false}
            onChange={() => {}}
            size="large"
            {...{ [hintProp]: "Hint" }}
          />,
        );
        expect(screen.getByText("Hint")).toHaveStyleRule(
          "font",
          "var(--global-font-static-comp-regular-l)",
        );
      },
    );

    it("does not render hint text when inputHint is not provided", () => {
      renderSwitch();
      expect(screen.queryByTestId("hint-text")).not.toBeInTheDocument();
    });

    it.each(["inputHint", "labelHelp", "fieldHelp"] as const)(
      "renders %s with disabled styling when the switch is disabled",
      (hintProp) => {
        renderSwitch({ [hintProp]: "Some helpful hint", disabled: true });
        expect(screen.getByTestId("hint-text")).toHaveAttribute(
          "aria-disabled",
          "true",
        );
        expect(screen.getByTestId("hint-text")).toHaveStyleRule(
          "color",
          "var(--input-labelset-label-disabled)",
        );
      },
    );

    it("sets the hint text id to inputHintId.current", () => {
      // guid mock returns "guid-123" for every call;
      // internalId = "guid-123", labelId = "guid-123-label", inputHintId = "guid-123-hint"
      renderSwitch({ inputHint: "Hint" });
      expect(screen.getByTestId("hint-text")).toHaveAttribute(
        "id",
        "guid-123-hint",
      );
    });

    it("sets aria-describedby on the input to inputHintId.current when inputHint is provided", () => {
      renderSwitch({ inputHint: "Hint" });
      expect(screen.getByRole("switch")).toHaveAttribute(
        "aria-describedby",
        "guid-123-hint",
      );
    });

    it("does not set aria-describedby on the input when inputHint is not provided", () => {
      renderSwitch();
      expect(screen.getByRole("switch")).not.toHaveAttribute(
        "aria-describedby",
      );
    });
  });

  describe("deprecated props", () => {
    it.each([undefined, null])(
      "uses labelHelp as the accessible description when inputHint is %s",
      (inputHint) => {
        renderSwitch({
          label: "Notifications",
          inputHint,
          labelHelp: "Choose whether to receive notifications",
        });

        expect(
          screen.getByRole("switch", { name: "Notifications" }),
        ).toHaveAccessibleDescription(
          "Choose whether to receive notifications",
        );
      },
    );

    it("does not fall back to labelHelp when inputHint is an empty string", () => {
      renderSwitch({ inputHint: "", labelHelp: "Legacy hint" });

      expect(screen.queryByText("Legacy hint")).not.toBeInTheDocument();
      expect(screen.getByRole("switch")).not.toHaveAccessibleDescription();
    });

    it("renders hint text from labelHelp when inputHint is not provided", () => {
      renderSwitch({ labelHelp: "Help from labelHelp" });
      expect(screen.getByTestId("hint-text")).toHaveTextContent(
        "Help from labelHelp",
      );
    });

    it("renders fieldHelp below the switch row", () => {
      renderSwitch({ fieldHelp: "Help from fieldHelp" });
      const hintTexts = screen.getAllByTestId("hint-text");
      expect(hintTexts).toHaveLength(1);
      expect(hintTexts[0]).toHaveTextContent("Help from fieldHelp");
    });

    it("does not render fieldHelp hint text when fieldHelp is not provided", () => {
      renderSwitch();
      expect(screen.queryAllByTestId("hint-text")).toHaveLength(0);
    });

    it("renders fieldHelp separately from inputHint when both are provided", () => {
      renderSwitch({ inputHint: "Input hint", fieldHelp: "Field help" });
      const hintTexts = screen.getAllByTestId("hint-text");
      expect(hintTexts).toHaveLength(2);
      expect(hintTexts[0]).toHaveTextContent("Input hint");
      expect(hintTexts[1]).toHaveTextContent("Field help");
      expect(screen.getByRole("switch")).toHaveAccessibleDescription(
        "Input hint",
      );
    });

    it("prefers inputHint over labelHelp when both are provided", () => {
      renderSwitch({ inputHint: "Direct hint", labelHelp: "Label help" });
      expect(screen.getByTestId("hint-text")).toHaveTextContent("Direct hint");
    });
  });
});
