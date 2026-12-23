import React from "react";
import { Meta, StoryObj } from "@storybook/react-vite";
import styled from "styled-components";
import generateStyledSystemProps from "../../../.storybook/utils/styled-system-props";
import Box from "../box";
import Typography from "../typography";
import ProgressTracker, { ProgressTrackerRingProps } from ".";

const InverseBackground = styled(Box)`
  background-color: var(--container-standard-inverse-bg-default);
`;

const meta: Meta<typeof ProgressTracker> = {
  title: "Progress Tracker/Ring",
  component: ProgressTracker,
  parameters: { chromatic: { disableSnapshot: true } },
  decorators: [
    (Story) => (
      <Box
        display="flex"
        flexDirection="column"
        alignItems="center"
        width="100%"
        gap={4}
      >
        <Story />
      </Box>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof ProgressTracker>;

type RingPlaygroundArgs = Omit<
  ProgressTrackerRingProps,
  "variantType" | "size" | "labelsPosition"
> & {
  size: NonNullable<ProgressTrackerRingProps["size"]>;
  labelsPosition: NonNullable<ProgressTrackerRingProps["labelsPosition"]>;
};

export const Default: Story = {
  render: () => <ProgressTracker variantType="ring" progress={50} />,
  parameters: { controls: { disable: true } },
};

export const WithDescription: Story = {
  render: () => (
    <ProgressTracker
      variantType="ring"
      progress={50}
      description="Tasks complete"
    />
  ),
  parameters: { controls: { disable: true } },
};

export const Sizes: Story = {
  render: () => (
    <>
      {(["extra-small", "small", "medium", "large"] as const).map((size) => (
        <ProgressTracker
          key={size}
          variantType="ring"
          progress={50}
          size={size}
          description={size}
        />
      ))}
    </>
  ),
  parameters: { controls: { disable: true } },
};

export const RingPlayground: StoryObj<RingPlaygroundArgs> = {
  render: ({ size, labelsPosition, ...args }) => {
    if (
      labelsPosition === "inside" &&
      (size === "extra-small" || size === "small")
    ) {
      return (
        <Typography>
          Inside labels are available for medium and large rings. Choose one of
          those sizes, or select outside labels.
        </Typography>
      );
    }
    const ring =
      labelsPosition === "inside" && (size === "medium" || size === "large") ? (
        <ProgressTracker
          variantType="ring"
          {...args}
          size={size}
          labelsPosition="inside"
        />
      ) : (
        <ProgressTracker
          variantType="ring"
          {...args}
          size={size}
          labelsPosition="outside"
        />
      );
    return (
      <>
        {ring}
        <Typography>
          Inside labels are recommended for single-digit values, such as “3 of
          5” steps. Check that the full label fits; choose outside placement if
          it overlaps the ring.
        </Typography>
      </>
    );
  },
  args: {
    progress: 45,
    size: "large",
    labelsPosition: "outside",
    description: "Downloaded",
    inverse: false,
    currentProgressLabel: "450 MB",
    maxProgressLabel: "1 GB",
    customValuePreposition: "of",
  },
  argTypes: {
    ...generateStyledSystemProps({ margin: true }),
    progress: { control: { type: "range", min: 0, max: 100, step: 1 } },
    variant: {
      control: "select",
      options: ["neutral", "warning", "information", "error", "success"],
    },
    size: {
      control: "select",
      options: ["extra-small", "small", "medium", "large"],
    },
    labelsPosition: {
      control: "radio",
      options: ["inside", "outside"],
      description:
        "Inside labels are available for medium and large sizes. If the full label overlaps the ring, choose outside.",
    },
  },
  parameters: {
    controls: {
      include: [
        "progress",
        "variant",
        "size",
        "labelsPosition",
        "description",
        "currentProgressLabel",
        "maxProgressLabel",
        "customValuePreposition",
        "inverse",
        "m",
        "mt",
        "mr",
        "mb",
        "ml",
        "mx",
        "my",
      ],
    },
  },
};

export const CustomLabelValues: Story = {
  render: () => (
    <ProgressTracker
      variantType="ring"
      progress={45}
      currentProgressLabel="450 MB"
      maxProgressLabel="1 GB"
      customValuePreposition="of"
      description="Downloaded"
    />
  ),
  parameters: { controls: { disable: true } },
};

export const LabelsPosition: Story = {
  render: () => (
    <>
      <ProgressTracker
        variantType="ring"
        progress={60}
        labelsPosition="outside"
        description="Outside"
      />
      <ProgressTracker
        variantType="ring"
        progress={60}
        labelsPosition="inside"
        currentProgressLabel="3"
        maxProgressLabel="5"
        description="Inside"
      />
      <Typography>
        Check that inside labels fit in the ring; use outside placement if they
        overlap it.
      </Typography>
    </>
  ),
  parameters: { controls: { disable: true } },
};

export const Variants: Story = {
  render: () => (
    <>
      {(["neutral", "warning", "information", "error", "success"] as const).map(
        (variant) => (
          <ProgressTracker
            key={variant}
            variantType="ring"
            progress={50}
            variant={variant}
            description={variant}
          />
        ),
      )}
    </>
  ),
  parameters: { controls: { disable: true } },
};

export const Inverse: Story = {
  render: () => (
    <InverseBackground width="100%" p={3}>
      <Box display="flex" flexDirection="column" gap={3}>
        {(
          ["neutral", "warning", "information", "error", "success"] as const
        ).map((variant) => (
          <ProgressTracker
            key={variant}
            variantType="ring"
            progress={50}
            inverse
            variant={variant}
            description={variant}
          />
        ))}
      </Box>
    </InverseBackground>
  ),
  parameters: { controls: { disable: true } },
};
