import React, { useState } from "react";
import PopoverMenu from "./popover-menu.component";
import { MenuItem, MenuItemHeading } from "./menu-item";
import Button from "../../components/button/__next__";

const PopoverMenuFocusExample = ({
  disablePortal,
}: {
  disablePortal: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const [submenuOpen, setSubmenuOpen] = useState(false);
  return (
    <PopoverMenu<HTMLButtonElement>
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => {
        setSubmenuOpen(false);
        setOpen(false);
      }}
      isButtonMenu
      disablePortal={disablePortal}
      popoverControl={(ref, props) => (
        <Button {...props} ref={ref} onClick={() => setOpen(true)}>
          Open focus menu
        </Button>
      )}
    >
      <MenuItem>
        <Button>First action</Button>
      </MenuItem>
      <MenuItem
        submenu={
          <>
            <Button>Nested first action</Button>
            <Button>Nested last action</Button>
          </>
        }
        submenuOpen={submenuOpen}
        onSubmenuOpen={() => setSubmenuOpen(true)}
        onSubmenuClose={() => setSubmenuOpen(false)}
      >
        <Button onClick={() => setSubmenuOpen((value) => !value)}>
          More actions
        </Button>
      </MenuItem>
      <MenuItem>
        <Button>Last action</Button>
      </MenuItem>
    </PopoverMenu>
  );
};

export default PopoverMenuFocusExample;

export const PopoverMenuScrollExample = ({
  strategy,
  disablePortal,
  grouped = false,
}: {
  strategy: "absolute" | "fixed";
  disablePortal: boolean;
  grouped?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const options = Array.from({ length: 30 }, (_, index) => (
    <MenuItem
      key={index}
      id={`scroll-option-${index}`}
      selected={index === 18}
      style={{ minHeight: index % 3 === 0 ? 72 : 40, flexShrink: 0 }}
    >
      Option {index + 1}
    </MenuItem>
  ));
  return (
    <>
      <div style={{ height: 1600 }} />
      <div
        role="region"
        aria-label="Scroll host"
        style={{
          height: 320,
          overflow: "auto",
          border: "4px solid transparent",
        }}
      >
        <div style={{ height: 260 }} />
        <PopoverMenu<HTMLInputElement>
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          popoverStrategy={strategy}
          disablePortal={disablePortal}
          maxHeight="144px"
          focusSelectedOnOpen
          highlightSelectedOption
          enablePageNavigation
          popoverControl={(ref, props) => (
            <input
              {...props}
              ref={ref}
              aria-label="Scroll dropdown"
              onClick={() => setOpen(true)}
            />
          )}
        >
          {grouped ? (
            <>
              <MenuItemHeading text="First search group">
                {options.slice(0, 15)}
              </MenuItemHeading>
              <MenuItemHeading text="Second search group">
                {options.slice(15)}
              </MenuItemHeading>
            </>
          ) : (
            options
          )}
        </PopoverMenu>
        <div style={{ height: 1000 }} />
      </div>
      <div style={{ height: 6000 }} />
    </>
  );
};
