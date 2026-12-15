import React from "react";
import { Meta, StoryObj } from "@storybook/react-vite";

import Box from "../../box";

import Loader from ".";

import Button from "../../button/button.component";

const darkGreyBackground: React.CSSProperties = {
  padding: "var(--global-space-layout-3-xs)",
  backgroundColor: "rgb(28, 28, 28)",
};

const meta: Meta<typeof Loader> = {
  title: "Loader",
  component: Loader,
  parameters: { chromatic: { disableSnapshot: true } },
};

export default meta;
type Story = StoryObj<typeof Loader>;

export const Playground: Story = {
  render: (args) => (
    <Box>
      <Loader {...args} />
    </Box>
  ),
  args: {
    loaderType: "standalone",
    size: "medium",
    variant: "typical",
    loaderLabel: "Loading...",
    showLabel: true,
    hasMotion: true,
    isTracked: false,
    animationTime: undefined,
    inverse: false,
    isSuccess: false,
    isError: false,
  },
};
Playground.storyName = "Playground";

export const StandaloneSizes: Story = {
  render: () => (
    <>
      <Box>
        <Loader loaderType="standalone" size="small" />
      </Box>
      <Box>
        <Loader loaderType="standalone" size="medium" />
      </Box>
      <Box>
        <Loader loaderType="standalone" size="large" />
      </Box>
    </>
  ),
};
StandaloneSizes.storyName = "Standalone Sizes";

export const RingSizes: Story = {
  render: () => (
    <>
      <Box>
        <Loader loaderType="ring" size="extra-small" />
      </Box>
      <Box>
        <Loader loaderType="ring" size="small" />
      </Box>
      <Box>
        <Loader loaderType="ring" size="medium" />
      </Box>
      <Box>
        <Loader loaderType="ring" size="large" />
      </Box>
    </>
  ),
};
RingSizes.storyName = "Ring Sizes";

export const StandaloneTypicalVariantInversed: Story = {
  render: () => (
    <div style={darkGreyBackground}>
      <Loader loaderType="standalone" variant="typical" inverse />
    </div>
  ),
};
StandaloneTypicalVariantInversed.storyName =
  "Standalone Typical Variant Inversed";

export const StandaloneAiVariantInversed: Story = {
  render: () => (
    <div style={darkGreyBackground}>
      <Loader loaderType="standalone" variant="ai" inverse />
    </div>
  ),
};
StandaloneAiVariantInversed.storyName = "Standalone AI Variant Inversed";

export const RingStackedVariantInversed: Story = {
  render: () => (
    <div style={darkGreyBackground}>
      <Loader loaderType="ring" variant="stacked" inverse />
    </div>
  ),
};
RingStackedVariantInversed.storyName = "Ring Stacked Variant Inversed";

export const RingInlineVariantInversed: Story = {
  render: () => (
    <div style={darkGreyBackground}>
      <Loader loaderType="ring" variant="inline" inverse />
    </div>
  ),
};
RingInlineVariantInversed.storyName = "Ring Inline Variant Inversed";

export const RingAiInlineVariantInversed: Story = {
  render: () => (
    <div style={darkGreyBackground}>
      <Loader loaderType="ring" variant="ai-inline" inverse />
    </div>
  ),
};
RingAiInlineVariantInversed.storyName = "Ring AI Inline Variant Inversed";

export const InsideButtons: Story = {
  render: () => (
    <>
      <Box height="50px">
        <Button m={2} buttonType="gradient-grey" onClick={() => {}}>
          <Loader
            loaderType="ring"
            variant="ai-inline"
            size="extra-small"
            showLabel
          />
        </Button>
      </Box>
      <Box height="50px">
        <Button m={2} buttonType="primary" onClick={() => {}}>
          <Loader
            loaderType="ring"
            variant="inline"
            size="extra-small"
            showLabel
            inverse
          />
        </Button>
      </Box>
      <Box height="50px">
        <Button m={2} buttonType="secondary" onClick={() => {}}>
          <Loader
            loaderType="ring"
            variant="inline"
            size="extra-small"
            showLabel
          />
        </Button>
      </Box>
      <Box height="50px">
        <Button m={2} buttonType="tertiary" onClick={() => {}}>
          <Loader
            loaderType="ring"
            variant="inline"
            size="extra-small"
            showLabel
          />
        </Button>
      </Box>
      <Box height="50px">
        <Button m={2} buttonType="primary" destructive onClick={() => {}}>
          <Loader
            loaderType="ring"
            variant="inline"
            size="extra-small"
            showLabel
            inverse
          />
        </Button>
      </Box>
      <Box height="50px">
        <Button m={2} buttonType="secondary" onClick={() => {}} destructive>
          <Loader
            loaderType="ring"
            variant="inline"
            size="extra-small"
            showLabel
          />
        </Button>
      </Box>
      <Box height="50px">
        <Button m={2} buttonType="tertiary" onClick={() => {}} destructive>
          <Loader
            loaderType="ring"
            variant="inline"
            size="extra-small"
            showLabel
          />
        </Button>
      </Box>
      <Box height="50px">
        <Button m={2} buttonType="gradient-grey" onClick={() => {}}>
          <Loader
            loaderType="ring"
            variant="inline"
            size="extra-small"
            showLabel
          />
        </Button>
      </Box>
      <Box height="50px">
        <Button m={2} buttonType="gradient-white" onClick={() => {}}>
          <Loader
            loaderType="ring"
            variant="inline"
            size="extra-small"
            showLabel
          />
        </Button>
      </Box>
    </>
  ),
};

InsideButtons.storyName = "Inside Buttons";
