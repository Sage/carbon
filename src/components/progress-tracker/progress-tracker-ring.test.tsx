import React from "react";
import { render, screen } from "@testing-library/react";
import ProgressTracker from ".";

describe("ProgressTracker ring", () => {
  it("defaults to zero progress when progress is omitted", () => {
    const { container } = render(<ProgressTracker variantType="ring" />);
    expect(screen.getByText("0% of 100%")).toBeInTheDocument();
    expect(
      // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access -- The decorative arc is hidden from accessibility queries; inspect it to verify progress rendering.
      container.querySelector('[data-element="progress-ring-arc"]'),
    ).not.toBeInTheDocument();
  });

  it.each([
    [-10, 0],
    [0, 0],
    [25, 25],
    [100, 100],
    [150, 100],
    [NaN, 0],
  ])("renders %s as %s percent", (progress, expected) => {
    render(<ProgressTracker variantType="ring" progress={progress} />);
    expect(screen.getByText(`${expected}% of 100%`)).toBeInTheDocument();
  });

  it("updates the arc and visible value when progress changes", () => {
    const { rerender, container } = render(
      <ProgressTracker variantType="ring" progress={20} />,
    );
    // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access -- The decorative arc is hidden from accessibility queries; inspect it to verify progress rendering.
    const arc = container.querySelector('[data-element="progress-ring-arc"]');
    expect(arc).toHaveAttribute("stroke-dasharray");
    const initialArcLength = arc?.getAttribute("stroke-dasharray");
    rerender(<ProgressTracker variantType="ring" progress={75} />);
    expect(screen.getByText("75% of 100%")).toBeInTheDocument();
    // eslint-disable-next-line testing-library/no-container, testing-library/no-node-access -- The decorative arc is hidden from accessibility queries; inspect it to verify progress rendering.
    const updatedArc = container.querySelector(
      '[data-element="progress-ring-arc"]',
    );
    expect(updatedArc).toHaveAttribute("stroke-dasharray");
    expect(updatedArc?.getAttribute("stroke-dasharray")).not.toBe(
      initialArcLength,
    );
  });

  it("renders custom labels and preposition inside the ring", () => {
    render(
      <ProgressTracker
        variantType="ring"
        size="medium"
        labelsPosition="inside"
        currentProgressLabel="3"
        maxProgressLabel="5"
        customValuePreposition="out of"
        description="Tasks complete"
      />,
    );
    expect(screen.getByText("3 out of 5")).toBeVisible();
    expect(screen.getAllByText("Tasks complete")[0]).toBeVisible();
  });
});
