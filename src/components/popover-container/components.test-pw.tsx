import React, { useState } from "react";
import Box from "../box";
import Dialog from "../dialog";
import { Select, MultiSelect, Option } from "../select";
import AdaptiveSidebar from "../adaptive-sidebar";
import { GlobalHeaderProvider } from "../global-header/__internal__/global-header.context";
import PopoverContainer from "./popover-container.component";
import Button from "../button";
import CarbonProvider from "../carbon-provider";
import TokensWrapper from "../tokens-wrapper";

export const PopoverContainerWithMultiSelect = ({
  initialValues,
}: {
  initialValues: string[];
}) => {
  const [value, setValue] = useState(initialValues);

  return (
    <PopoverContainer title="multiSelect example">
      <MultiSelect
        label="my multiselect"
        value={value}
        onChange={(event) =>
          setValue(event.target.value as unknown as string[])
        }
      >
        <Option value="red" text="red" />
        <Option value="green" text="green" />
      </MultiSelect>
    </PopoverContainer>
  );
};

export const PopoverContainerInDialogWithStrictMode = ({
  controlled,
  omitTriggerRef = false,
  disableEscKey = false,
}: {
  controlled: boolean;
  omitTriggerRef?: boolean;
  disableEscKey?: boolean;
}) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [popoverOpen, setPopoverOpen] = useState(false);

  return (
    <React.StrictMode>
      <TokensWrapper>
        <CarbonProvider>
          <Button onClick={() => setDialogOpen(true)}>
            Open parent dialog
          </Button>
          <Dialog
            open={dialogOpen}
            title="Parent dialog"
            disableEscKey={disableEscKey}
            onCancel={() => setDialogOpen(false)}
          >
            <PopoverContainer
              title="Inner popover"
              {...(omitTriggerRef && {
                renderOpenComponent: ({
                  onClick,
                  "aria-expanded": expanded,
                }) => (
                  <button onClick={onClick} aria-expanded={expanded}>
                    Custom trigger
                  </button>
                ),
              })}
              {...(controlled && {
                open: popoverOpen,
                onOpen: () => setPopoverOpen(true),
                onClose: () => setPopoverOpen(false),
              })}
            >
              <input aria-label="Popover field" />
            </PopoverContainer>
          </Dialog>
        </CarbonProvider>
      </TokensWrapper>
    </React.StrictMode>
  );
};

export const Default = ({ title, open }: { title?: string; open: boolean }) => (
  <PopoverContainer title={title} open={open} />
);

export const PopoverContainerOverlappingAdaptiveSidebar = () => (
  <Box height="100vh">
    <GlobalHeaderProvider>
      <PopoverContainer
        title="notifications"
        containerAriaLabel="notifications"
        open
      >
        Notifications content
      </PopoverContainer>
    </GlobalHeaderProvider>
    <AdaptiveSidebar open renderAsModal aria-label="sidebar">
      Sidebar content
    </AdaptiveSidebar>
  </Box>
);

export const PopoverContainerWithSelect = () => {
  const [value, setValue] = useState("");

  return (
    <Box height="100">
      <PopoverContainer
        containerAriaLabel="popover-container"
        title="select example"
      >
        <Select
          label="my select"
          value={value}
          onChange={(e) => setValue(e.target.value)}
        >
          <Option value="red" text="red" />
          <Option value="green" text="green" />
          <Option value="blue" text="blue" />
        </Select>
      </PopoverContainer>
    </Box>
  );
};

export const CoverButton = ({ children }: { children?: React.ReactNode }) => {
  const [open, setOpen] = useState(false);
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
        {children || "Contents"}
      </PopoverContainer>
    </Box>
  );
};

export const DisableAnimation = () => (
  <Box height="100px">
    <PopoverContainer
      title="Disabled Animation Popover Container"
      disableAnimation
    >
      Contents
    </PopoverContainer>
  </Box>
);

export const PopoverContainerOpenInDialog = () => {
  const [open, setOpen] = useState(true);

  return (
    <Dialog open title="Dialog" onCancel={() => undefined}>
      <PopoverContainer
        title="Popover title"
        containerAriaLabel="popover-in-dialog"
        open={open}
        onOpen={() => setOpen(true)}
        onClose={() => setOpen(false)}
      >
        Popover content
      </PopoverContainer>
      <Box height="1200px" />
    </Dialog>
  );
};
