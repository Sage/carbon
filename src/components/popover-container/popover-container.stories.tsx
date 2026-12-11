import React, { useState, useRef } from "react";
import { Meta, StoryObj } from "@storybook/react-vite";

import generateStyledSystemProps from "../../../.storybook/utils/styled-system-props";

import Box from "../box";
import Button from "../button/__next__";
import isChromatic from "../../../.storybook/isChromatic";
import PopoverContainer, {
  PopoverContainerHandle,
} from "./popover-container.component";
import Textbox from "../textbox";
import Form from "../form";
import Icon from "../icon";

const styledSystemProps = generateStyledSystemProps({
  padding: true,
});

const defaultOpenState = isChromatic();

const meta: Meta<typeof PopoverContainer> = {
  id: "popover-container",
  title: "Components/Popover Container",
  component: PopoverContainer,
  argTypes: {
    ...styledSystemProps,
  },
  parameters: {
    themeProvider: { chromatic: { theme: "sage" } },
    chromatic: {
      disableSnapshot: true,
    },
  },
  decorators: [
    (Story) => (
      <>
        {defaultOpenState ? (
          <Box width="100vw" height="100vh">
            <Story />
          </Box>
        ) : (
          <Story />
        )}
      </>
    ),
  ],
};

export default meta;
type Story = StoryObj<typeof PopoverContainer>;

export const Default: Story = () => {
  return (
    <Box height={100}>
      <PopoverContainer containerAriaLabel="popover-container">
        <Box p={1}>Contents</Box>
      </PopoverContainer>
    </Box>
  );
};
Default.storyName = "Default";
Default.parameters = {
  chromatic: {
    disableSnapshot: true,
  },
};

export const Title: Story = () => {
  const [open, setOpen] = useState(defaultOpenState);
  const onOpen = () => setOpen(true);
  const onClose = () => setOpen(false);
  return (
    <Box height="100px">
      <PopoverContainer
        title="With a title"
        open={open}
        onClose={onClose}
        onOpen={onOpen}
      >
        Contents
      </PopoverContainer>
    </Box>
  );
};
Title.storyName = "Title";

export const RightPosition: Story = () => {
  const [open, setOpen] = useState(defaultOpenState);
  const onOpen = () => setOpen(true);
  const onClose = () => setOpen(false);
  return (
    <Box height="150px" display="flex" justifyContent="flex-end">
      <PopoverContainer
        title="Right Aligned"
        position="left"
        open={open}
        onClose={onClose}
        onOpen={onOpen}
      >
        Contents
      </PopoverContainer>
    </Box>
  );
};
RightPosition.storyName = "Right Position";

export const Roundness: Story = () => {
  const [openModerate, setOpenModerate] = useState(defaultOpenState);
  const [openCurved, setOpenCurved] = useState(defaultOpenState);
  const onOpenModerate = () => {
    setOpenModerate(true);
    setOpenCurved(false);
  };
  const onCloseModerate = () => setOpenModerate(false);
  const onOpenCurved = () => {
    setOpenCurved(true);
    setOpenModerate(false);
  };
  const onCloseCurved = () => setOpenCurved(false);

  return (
    <Box
      height="100px"
      width="50%"
      display="flex"
      justifyContent="space-between"
    >
      <PopoverContainer
        title="Roundness - moderate"
        roundness="moderate"
        open={openModerate}
        onClose={onCloseModerate}
        onOpen={onOpenModerate}
      >
        Contents
      </PopoverContainer>
      <PopoverContainer
        title="Roundness - curved"
        roundness="curved"
        open={openCurved}
        onClose={onCloseCurved}
        onOpen={onOpenCurved}
      >
        Contents
      </PopoverContainer>
    </Box>
  );
};
Roundness.storyName = "Roundness";
Roundness.parameters = {
  chromatic: {
    disableSnapshot: true,
  },
};

export const Sizes: Story = () => {
  const [openSmall, setOpenSmall] = useState(defaultOpenState);
  const [openMedium, setOpenMedium] = useState(defaultOpenState);
  const [openLarge, setOpenLarge] = useState(defaultOpenState);
  const onOpenSmall = () => {
    setOpenSmall(true);
    setOpenMedium(false);
    setOpenLarge(false);
  };
  const onCloseSmall = () => setOpenSmall(false);
  const onOpenMedium = () => {
    setOpenMedium(true);
    setOpenSmall(false);
    setOpenLarge(false);
  };
  const onCloseMedium = () => setOpenMedium(false);
  const onOpenLarge = () => {
    setOpenLarge(true);
    setOpenSmall(false);
    setOpenMedium(false);
  };
  const onCloseLarge = () => setOpenLarge(false);

  return (
    <Box
      height="100px"
      width="60%"
      display="flex"
      justifyContent="space-between"
    >
      <PopoverContainer
        title="Size - small"
        size="small"
        open={openSmall}
        onClose={onCloseSmall}
        onOpen={onOpenSmall}
      >
        Contents
      </PopoverContainer>
      <PopoverContainer
        title="Size - medium"
        size="medium"
        open={openMedium}
        onClose={onCloseMedium}
        onOpen={onOpenMedium}
      >
        Contents
      </PopoverContainer>
      <PopoverContainer
        title="Size - large"
        size="large"
        open={openLarge}
        onClose={onCloseLarge}
        onOpen={onOpenLarge}
      >
        Contents
      </PopoverContainer>
    </Box>
  );
};
Sizes.storyName = "Sizes";

export const Offset: Story = () => {
  const [open, setOpen] = useState(defaultOpenState);
  const onOpen = () => setOpen(true);
  const onClose = () => setOpen(false);
  return (
    <Box height="100px">
      <PopoverContainer
        title="Offset"
        offset={0}
        open={open}
        onClose={onClose}
        onOpen={onOpen}
      >
        Contents
      </PopoverContainer>
    </Box>
  );
};
Offset.storyName = "Offset";

export const CoverButton: Story = () => {
  const [open, setOpen] = useState(defaultOpenState);
  const onOpen = () => setOpen(true);
  const onClose = () => setOpen(false);
  return (
    <Box height="100px">
      <PopoverContainer
        title="Cover Button"
        shouldCoverButton
        open={open}
        onClose={onClose}
        onOpen={onOpen}
      >
        Content
      </PopoverContainer>
    </Box>
  );
};
CoverButton.storyName = "Cover Button";

export const RenderProps: Story = () => {
  return (
    <Box height="250px">
      <PopoverContainer
        title="Custom Open &amp; Close Button"
        renderOpenComponent={({
          isOpen,
          "data-element": dataElement,
          onClick,
          ref,
          "aria-label": ariaLabel,
          id,
          "aria-expanded": ariaExpanded,
          "aria-haspopup": ariaHasPopup,
        }) => (
          <Button
            data-element={dataElement}
            aria-label={ariaLabel}
            aria-haspopup={ariaHasPopup}
            aria-expanded={ariaExpanded}
            ref={ref}
            id={id}
            onClick={onClick}
          >
            Open
            <Icon type={isOpen ? "cross" : "tick"} size="small" />
          </Button>
        )}
        renderCloseComponent={({
          "data-element": dataElement,
          onClick,
          ref,
          "aria-label": ariaLabel,
        }) => (
          <Button
            data-element={dataElement}
            aria-label={ariaLabel}
            ref={ref}
            onClick={onClick}
          >
            <Icon type="cross" />
          </Button>
        )}
      >
        Content
      </PopoverContainer>
    </Box>
  );
};
RenderProps.storyName = "Render Props";
RenderProps.parameters = {
  chromatic: {
    disableSnapshot: true,
  },
};

export const Controlled: Story = () => {
  const [open, setOpen] = useState(false);
  const onOpen = () => setOpen(true);
  const onClose = () => setOpen(false);
  return (
    <Box margin={2} height="280px">
      <Button onClick={onOpen}>Open Popover</Button>
      <Button onClick={onClose} ml={2} mb={1}>
        Close Popover
      </Button>
      <br />
      <br />
      <PopoverContainer
        title="Controlled"
        open={open}
        onOpen={onOpen}
        onClose={onClose}
      >
        Contents
      </PopoverContainer>
    </Box>
  );
};
Controlled.storyName = "Controlled";
Controlled.parameters = {
  chromatic: {
    disableSnapshot: true,
  },
};

export const DisableAnimation: Story = () => {
  return (
    <Box height="200px">
      <PopoverContainer
        title="Disabled Animation Popover Container"
        disableAnimation
      >
        Contents
      </PopoverContainer>
    </Box>
  );
};
DisableAnimation.storyName = "Disable Animation";
DisableAnimation.parameters = {
  chromatic: {
    disableSnapshot: true,
  },
};

export const FocusButton = () => {
  const [isPopOverOpen, setIsPopOverOpen] = useState(defaultOpenState);
  const ref = useRef<PopoverContainerHandle>(null);

  const handleCancel = () => {
    setIsPopOverOpen(false);
    ref.current?.focusButton();
  };

  return (
    <Box margin={2} height="500px">
      <PopoverContainer
        p={0}
        ref={ref}
        containerAriaLabel="popover with form"
        open={isPopOverOpen}
        onOpen={() => setIsPopOverOpen(true)}
        onClose={() => setIsPopOverOpen(false)}
        size="small"
        renderOpenComponent={({ ref, ...props }) => (
          <Button variantType="primary" ref={ref} {...props}>
            <Icon type="settings" />
            Popover
          </Button>
        )}
        renderCloseComponent={() => <></>}
      >
        <Form
          height="400px"
          onSubmit={() => {}}
          leftSideButtons={
            <Button onClick={() => handleCancel()}>Cancel</Button>
          }
          saveButton={
            <Button variantType="primary" type="submit">
              Save
            </Button>
          }
          stickyFooter
        >
          <Box m={2}>
            <Textbox label="Textbox" onChange={() => {}} value="" />
            <Textbox label="Textbox" onChange={() => {}} value="" />
            <Textbox label="Textbox" onChange={() => {}} value="" />
            <Textbox label="Textbox" onChange={() => {}} value="" />
            <Textbox label="Textbox" onChange={() => {}} value="" />
            <Textbox label="Textbox" onChange={() => {}} value="" />
          </Box>
        </Form>
      </PopoverContainer>
    </Box>
  );
};
FocusButton.storyName = "Focus Button Programmatically";
FocusButton.parameters = {
  chromatic: {
    disableSnapshot: true,
  },
};
