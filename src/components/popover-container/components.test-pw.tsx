import React, { useEffect, useState } from "react";
import Box from "../box";
import Dialog from "../dialog";
import { Select, Option } from "../select";
import AdaptiveSidebar from "../adaptive-sidebar";
import { GlobalHeaderProvider } from "../global-header/__internal__/global-header.context";
import PopoverContainer from "./popover-container.component";
import { Menu, MenuItem } from "../menu";
import Button from "../button";
import CarbonProvider from "../carbon-provider";
import TokensWrapper from "../tokens-wrapper";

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

export const MenuItemAsOpenComponent = () => {
  const [open, setOpen] = useState(false);

  return (
    <nav>
      <Menu menuType="black">
        <MenuItem href="#">Home</MenuItem>
        <MenuItem href="#">About Me</MenuItem>
        <MenuItem href="#">My todolist</MenuItem>
        <PopoverContainer
          containerAriaLabel="notifications"
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          renderOpenComponent={({ onClick }) => (
            <MenuItem onClick={onClick}>Notifications</MenuItem>
          )}
        >
          You are all caught up!
        </PopoverContainer>
      </Menu>
    </nav>
  );
};

// Only used to check the DOM structure and accessibility of the open submenu
// while the popover is closed.
export const MenuItemAsOpenComponentInSubmenu = () => (
  <nav>
    <Menu menuType="black">
      <MenuItem clickToOpen submenu="More">
        <MenuItem href="#">Submenu item</MenuItem>
        <PopoverContainer
          containerAriaLabel="notifications"
          renderOpenComponent={({ onClick }) => (
            <MenuItem onClick={onClick}>Notifications</MenuItem>
          )}
        >
          You are all caught up!
        </PopoverContainer>
      </MenuItem>
    </Menu>
  </nav>
);

const REPLACE_ROOT_EVENT = "replace-open-component-root";

// Custom open component with its own state. It replaces its root <li> with a
// new element at a different position without re-rendering PopoverContainer.
const ReplaceableOpenComponent = ({
  onClick,
}: {
  onClick: React.MouseEventHandler<HTMLElement>;
}) => {
  const [replaced, setReplaced] = useState(false);

  useEffect(() => {
    const handler = () => setReplaced(true);
    window.addEventListener(REPLACE_ROOT_EVENT, handler);
    return () => window.removeEventListener(REPLACE_ROOT_EVENT, handler);
  }, []);

  return replaced ? (
    <li key="new" style={{ marginLeft: 300, marginTop: 40, listStyle: "none" }}>
      <button type="button" onClick={onClick}>
        New trigger
      </button>
    </li>
  ) : (
    <li key="old" style={{ listStyle: "none" }}>
      <button type="button" onClick={onClick}>
        Old trigger
      </button>
    </li>
  );
};

export const MenuItemReplacingItsRoot = ({
  onOpen,
  onClose,
}: {
  onOpen?: () => void;
  onClose?: () => void;
}) => {
  const [open, setOpen] = useState(false);

  return (
    <nav>
      <Menu menuType="black">
        <MenuItem href="#">Before</MenuItem>
        <PopoverContainer
          containerAriaLabel="notifications"
          open={open}
          onOpen={() => {
            onOpen?.();
            setOpen(true);
          }}
          onClose={() => {
            onClose?.();
            setOpen(false);
          }}
          renderOpenComponent={({ onClick }) => (
            <ReplaceableOpenComponent onClick={onClick} />
          )}
        >
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(REPLACE_ROOT_EVENT))}
          >
            Replace trigger
          </button>
        </PopoverContainer>
        <MenuItem href="#">After</MenuItem>
      </Menu>
    </nav>
  );
};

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

export const MenuItemAsOpenComponentInDialog = () => {
  const [dialogOpen, setDialogOpen] = useState(true);

  return (
    <TokensWrapper>
      <CarbonProvider>
        <Dialog
          open={dialogOpen}
          title="Parent dialog"
          onCancel={() => setDialogOpen(false)}
        >
          <Menu>
            <PopoverContainer
              title="Inner popover"
              renderOpenComponent={({ onClick }) => (
                <MenuItem onClick={onClick}>Notifications</MenuItem>
              )}
            >
              You are all caught up!
            </PopoverContainer>
          </Menu>
        </Dialog>
      </CarbonProvider>
    </TokensWrapper>
  );
};
