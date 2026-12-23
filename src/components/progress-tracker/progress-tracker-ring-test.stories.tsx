import React from "react";
import styled from "styled-components";
import ProgressTracker from ".";
import Box from "../box";
import Typography from "../typography";

const ResponsiveFrame = styled.div<{ $width: number }>`
  width: ${({ $width }) => $width}px;
  box-sizing: content-box;
  border: var(--global-borderwidth-xs) solid
    var(--container-standard-border-default);
`;

const InverseBackground = styled(Box)`
  background-color: var(--container-standard-inverse-bg-default);
`;

export default {
  component: ProgressTracker,
  title: "Progress Tracker/Ring/Test",
  parameters: {
    themeProvider: { chromatic: { theme: "sage" } },
    controls: { disable: true },
  },
};

export const RingAlignment = () => (
  <Box display="flex" flexDirection="column" gap={3}>
    <Typography variant="h3">Outside labels</Typography>
    {(["extra-small", "small", "medium", "large"] as const).map((size) => (
      <Box key={size} width="300px">
        <Typography variant="h4" mt={0} mb={2}>
          {size} · with description
        </Typography>
        <ProgressTracker
          variantType="ring"
          size={size}
          labelsPosition="outside"
          progress={60}
          currentProgressLabel="3"
          maxProgressLabel="5"
          description="Tasks complete"
        />
        <Typography variant="h4" mt={4} mb={2}>
          {size} · without description
        </Typography>
        <ProgressTracker
          variantType="ring"
          size={size}
          labelsPosition="outside"
          progress={60}
          currentProgressLabel="3"
          maxProgressLabel="5"
        />
      </Box>
    ))}
    <Typography variant="h3" mt={4}>
      Inside labels
    </Typography>
    {(["medium", "large"] as const).map((size) => (
      <Box key={size} width="300px">
        <Typography variant="h4" mt={0} mb={2}>
          {size} · with description
        </Typography>
        <ProgressTracker
          variantType="ring"
          size={size}
          labelsPosition="inside"
          progress={60}
          currentProgressLabel="3"
          maxProgressLabel="5"
          description="Tasks complete"
        />
        <Typography variant="h4" mt={4} mb={2}>
          {size} · without description
        </Typography>
        <ProgressTracker
          variantType="ring"
          size={size}
          labelsPosition="inside"
          progress={60}
          currentProgressLabel="3"
          maxProgressLabel="5"
        />
      </Box>
    ))}
  </Box>
);

export const RingColors = () => (
  <Box display="flex" flexDirection="column" gap={3}>
    {(["neutral", "success", "information", "warning", "error"] as const).map(
      (variant) => (
        <Box key={variant} p={3}>
          <ProgressTracker
            variantType="ring"
            progress={50}
            variant={variant}
            description={variant}
          />
        </Box>
      ),
    )}
    {(["neutral", "success", "information", "warning", "error"] as const).map(
      (variant) => (
        <InverseBackground key={variant} p={3}>
          <ProgressTracker
            variantType="ring"
            progress={50}
            inverse
            variant={variant}
            description={`Inverse ${variant}`}
          />
        </InverseBackground>
      ),
    )}
  </Box>
);

export const RingProgress = () => (
  <Box display="flex" flexDirection="column" gap={3}>
    {[0, 25, 75, 100].map((progress) => (
      <ProgressTracker key={progress} variantType="ring" progress={progress} />
    ))}
  </Box>
);

export const RingResponsiveLayouts = () => (
  <Box display="flex" flexDirection="column" gap={5}>
    {[400, 120].map((width) => (
      <div key={width}>
        <Typography variant="h4" mt={4} mb={2}>
          {width}px · size="extra-small"
        </Typography>
        <ResponsiveFrame $width={width}>
          <ProgressTracker
            variantType="ring"
            size="extra-small"
            progress={60}
            currentProgressLabel="60%"
            maxProgressLabel="100%"
            description="Descriptive text optional test"
          />
        </ResponsiveFrame>
        <Typography variant="h4" mt={4} mb={2}>
          {width}px · size="medium"
        </Typography>
        <ResponsiveFrame $width={width}>
          <ProgressTracker
            variantType="ring"
            size="medium"
            labelsPosition="inside"
            progress={60}
            currentProgressLabel="3"
            maxProgressLabel="5"
            description="Steps complete"
          />
        </ResponsiveFrame>
      </div>
    ))}
  </Box>
);
