import React, { useState } from "react";
import useMediaQuery from "../../hooks/useMediaQuery";
import {
  VerticalMenu,
  VerticalMenuItem,
  VerticalMenuTrigger,
  VerticalMenuTriggerProps,
  VerticalMenuFullScreen,
  VerticalMenuFullScreenProps,
  VerticalMenuProps,
  VerticalMenuItemProps,
} from ".";
import Confirm from "../confirm/confirm.component";
import Box from "../box";
import Pill from "../pill";
import Dialog from "../dialog";

const FlyoutChildWithDialog = () => {
  const [open, setOpen] = useState(false);
  const [activations, setActivations] = useState(0);
  return (
    <>
      <VerticalMenuItem
        title="Open child dialog"
        onClick={() => setOpen(true)}
      />
      <Dialog title="Child dialog" open={open} onCancel={() => setOpen(false)}>
        <a
          href="#dialog-link"
          onClick={(event) => {
            event.preventDefault();
            setActivations((count) => count + 1);
          }}
        >
          Dialog link
        </a>
        <button type="button">Next dialog control</button>
        <output aria-label="Dialog link activations">{activations}</output>
      </Dialog>
    </>
  );
};

export const CollapsedMenuWithPortalledChildDialog = () => (
  <VerticalMenu collapsed height="auto">
    <VerticalMenuItem title="Actions" iconType="home">
      <FlyoutChildWithDialog />
    </VerticalMenuItem>
  </VerticalMenu>
);

export const VerticalMenuWithOtherControl = () => {
  const [escapeCount, setEscapeCount] = useState(0);
  return (
    <>
      <VerticalMenu collapsed height="auto">
        <VerticalMenuItem title="Home" iconType="home" href="#home" />
        <li>
          <button
            type="button"
            onKeyUp={(event) => {
              if (event.key === "Escape") setEscapeCount((count) => count + 1);
            }}
          >
            Other navigation control
          </button>
        </li>
      </VerticalMenu>
      <output aria-label="Escape events">{escapeCount}</output>
    </>
  );
};

export const VerticalMenuWithActionDialog = ({
  nonModalDialog = false,
}: {
  nonModalDialog?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const openerRef = React.useRef<HTMLButtonElement>(null);
  return (
    <>
      <button ref={openerRef} type="button" onClick={() => setOpen(true)}>
        Open separate dialog
      </button>
      <VerticalMenu collapsed height="auto">
        <VerticalMenuItem title="Home" iconType="home" href="#home" />
        <VerticalMenuItem title="Actions" iconType="bullet_list">
          <VerticalMenuItem
            title="Open action dialog"
            onClick={() => setOpen(true)}
          />
        </VerticalMenuItem>
      </VerticalMenu>
      {nonModalDialog ? (
        open && (
          <div role="dialog" aria-label="Action dialog">
            <button
              type="button"
              onKeyUp={(event) => {
                if (event.key === "Escape") {
                  setOpen(false);
                  openerRef.current?.focus();
                }
              }}
            >
              Dialog action
            </button>
          </div>
        )
      ) : (
        <Dialog
          title="Action dialog"
          open={open}
          onCancel={() => setOpen(false)}
        >
          <button type="button">Dialog action</button>
        </Dialog>
      )}
    </>
  );
};

const LegacyNavigationLink = ({
  to,
  children,
  className,
}: {
  to: string;
  children?: React.ReactNode;
  className?: string;
}) => (
  <a
    href={to}
    className={className}
    onClick={(event) => event.preventDefault()}
  >
    {children}
  </a>
);

export const VerticalMenuReviewCases = () => {
  const [destination, setDestination] = useState("None");
  return (
    <>
      <VerticalMenu collapsed height="auto" aria-label="Review navigation">
        <VerticalMenuItem
          title="Custom link"
          iconType="home"
          component={LegacyNavigationLink}
          to="#custom"
        />
        <VerticalMenuItem title="Transactions" iconType="bullet_list">
          <VerticalMenuItem title="Section heading" />
          <li>
            <button type="button" disabled>
              Disabled action
            </button>
          </li>
          <li hidden>
            <a href="#hidden">Hidden link</a>
          </li>
          <li>
            <a href="#skipped" tabIndex={-1}>
              Skipped link
            </a>
          </li>
          <VerticalMenuItem
            title="Draft"
            href="#draft"
            onClick={(event) => {
              event.preventDefault();
              setDestination("Draft");
            }}
          />
          <VerticalMenuItem title="Completed" href="#completed" />
        </VerticalMenuItem>
      </VerticalMenu>
      <output aria-label="Navigation result">{destination}</output>
    </>
  );
};

export const VerticalMenuDefaultComponent = (
  props: Partial<VerticalMenuProps>,
) => {
  return (
    <Box height="100vh">
      <VerticalMenu {...props}>
        <VerticalMenuItem
          iconType="analysis"
          adornment={(isOpen) =>
            !isOpen && (
              <Pill borderColor="#fff" fill size="S">
                10
              </Pill>
            )
          }
          title="Item 1"
        >
          <VerticalMenuItem
            title="ChildItem 1"
            href="/child-item-1"
            adornment={
              <Pill borderColor="#fff" fill size="S">
                10
              </Pill>
            }
          />
          <VerticalMenuItem href="/child-item-2" title="ChildItem 2" />
        </VerticalMenuItem>

        <VerticalMenuItem iconType="admin" href="/item1" title="Item 2" />

        <VerticalMenuItem
          iconType="home"
          title="Item 3"
          active={(isOpen) => !isOpen}
          adornment={(isOpen) =>
            !isOpen && (
              <Pill borderColor="#fff" fill size="S">
                129
              </Pill>
            )
          }
        >
          <VerticalMenuItem
            title="Very long text that will be wrapped"
            href="/very-long-text-that-will-be-wrapped"
            adornment={
              <Pill borderColor="#fff" fill size="S">
                100
              </Pill>
            }
          />
          <VerticalMenuItem
            title="Active item"
            href="/active-item"
            active
            adornment={
              <Pill borderColor="#fff" fill size="S">
                29
              </Pill>
            }
          />
        </VerticalMenuItem>

        <VerticalMenuItem iconType="alert" title="Item 4" href="/item-4" />

        <VerticalMenuItem iconType="bank" title="Item 5">
          <VerticalMenuItem title="ChildItem 1" href="/child-item-1" />
          <VerticalMenuItem title="ChildItem 2" href="/child-item-2" />
        </VerticalMenuItem>

        <VerticalMenuItem iconType="basket" title="Item 6" href="/item-6" />

        <VerticalMenuItem
          iconType="calendar"
          title="Item 7 - More text to wrap the whole title. More text to wrap the whole title. More text to wrap the whole title."
        >
          <VerticalMenuItem title="ChildItem 1" href="/child-item-1" />
          <VerticalMenuItem title="ChildItem 2" href="/child-item-2" />
        </VerticalMenuItem>
      </VerticalMenu>
    </Box>
  );
};

export const VerticalMenuItemCustom = ({
  component,
  ...props
}: Partial<VerticalMenuItemProps>) => {
  return (
    <Box height="100vh">
      <VerticalMenu>
        <VerticalMenuItem
          iconType="analysis"
          active={(isOpen) => !isOpen}
          adornment={(isOpen) =>
            !isOpen && (
              <Pill borderColor="#fff" fill size="S">
                10
              </Pill>
            )
          }
          title="Item 1"
          {...props}
        >
          <VerticalMenuItem
            title="ChildItem 1"
            href="/child-item-1"
            adornment={
              <Pill borderColor="#fff" fill size="S">
                10
              </Pill>
            }
          />
          <VerticalMenuItem href="/child-item-2" title="ChildItem 2" />
        </VerticalMenuItem>
      </VerticalMenu>
    </Box>
  );
};

export const VerticalMenuItemCustomHref = ({
  component,
  ...props
}: Partial<VerticalMenuItemProps>) => {
  return (
    <Box height="100vh">
      <VerticalMenu>
        <VerticalMenuItem
          iconType="analysis"
          adornment={(isOpen) =>
            !isOpen && (
              <Pill borderColor="#fff" fill size="S">
                100
              </Pill>
            )
          }
          title="Item 1"
        >
          <VerticalMenuItem
            title="ChildItem 1"
            adornment={
              <Pill borderColor="#fff" fill size="S">
                10
              </Pill>
            }
            {...props}
          />
          <VerticalMenuItem href="/child-item-2" title="ChildItem 2" />
        </VerticalMenuItem>
      </VerticalMenu>
    </Box>
  );
};

export const VerticalMenuTriggerCustom = (
  props: Partial<VerticalMenuTriggerProps>,
) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <Box height="100vh">
      <VerticalMenuTrigger
        onClick={() => setIsMenuOpen(!isMenuOpen)}
        {...props}
      >
        Menu
      </VerticalMenuTrigger>
    </Box>
  );
};

export const VerticalMenuFullScreenCustom = ({
  isOpen = false,
  ...props
}: Partial<VerticalMenuFullScreenProps> & { isOpen?: boolean }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(isOpen);

  const fullscreenViewBreakPoint = useMediaQuery("(max-width: 1200px)");

  const menuItems = (
    <>
      <VerticalMenuItem iconType="analysis" title="Item 1">
        <VerticalMenuItem
          title="ChildItem 1"
          href="/child-item-1"
          adornment={
            <Pill borderColor="#fff" fill size="S">
              10
            </Pill>
          }
        />
        <VerticalMenuItem href="/child-item-2" title="ChildItem 2" />
      </VerticalMenuItem>

      <VerticalMenuItem iconType="admin" href="/item1" title="Item 2" />

      <VerticalMenuItem iconType="home" title="Item 3">
        <VerticalMenuItem
          title="Very long text that will be wrapped"
          href="/very-long-text-that-will-be-wrapped"
          adornment={
            <Pill borderColor="#fff" fill size="S">
              100
            </Pill>
          }
        />
        <VerticalMenuItem
          title="Active item"
          href="/active-item"
          active
          adornment={
            <Pill borderColor="#fff" fill size="S">
              29
            </Pill>
          }
        />
      </VerticalMenuItem>

      <VerticalMenuItem iconType="alert" title="Item 4" href="/item-4" />

      <VerticalMenuItem iconType="bank" title="Item 5">
        <VerticalMenuItem title="ChildItem 1" href="/child-item-1" />
        <VerticalMenuItem title="ChildItem 2" href="/child-item-2" />
      </VerticalMenuItem>

      <VerticalMenuItem iconType="basket" title="Item 6" href="/item-6" />

      <VerticalMenuItem
        iconType="calendar"
        title="Item 7 - More text to wrap the whole title. More text to wrap the whole title. More text to wrap the whole title. More text to wrap the whole title. "
      >
        <VerticalMenuItem title="ChildItem 1" href="/child-item-1" />
        <VerticalMenuItem title="ChildItem 2" href="/child-item-2" />
      </VerticalMenuItem>
    </>
  );

  if (fullscreenViewBreakPoint) {
    return (
      <>
        <VerticalMenuTrigger onClick={() => setIsMenuOpen(!isMenuOpen)}>
          Menu
        </VerticalMenuTrigger>
        <VerticalMenuFullScreen
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          {...props}
        >
          {menuItems}
        </VerticalMenuFullScreen>
      </>
    );
  }
  return <VerticalMenu>{menuItems}</VerticalMenu>;
};

export const VerticalMenuFullScreenCustomWithDialog = (
  props: Partial<VerticalMenuFullScreenProps>,
) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fullscreenViewBreakPoint = useMediaQuery("(max-width: 1200px)");

  const menuItems = (
    <>
      <VerticalMenuItem iconType="analysis" title="Item 1">
        <VerticalMenuItem
          title="ChildItem 1"
          href="/child-item-1"
          adornment={
            <Pill borderColor="#fff" fill size="S">
              10
            </Pill>
          }
        />
        <VerticalMenuItem href="/child-item-2" title="ChildItem 2" />
      </VerticalMenuItem>

      <VerticalMenuItem iconType="admin" href="/item1" title="Item 2" />

      <VerticalMenuItem iconType="home" title="Item 3">
        <VerticalMenuItem
          title="Very long text that will be wrapped"
          href="/very-long-text-that-will-be-wrapped"
          adornment={
            <Pill borderColor="#fff" fill size="S">
              100
            </Pill>
          }
        />
        <VerticalMenuItem
          title="Active item"
          href="/active-item"
          active
          adornment={
            <Pill borderColor="#fff" fill size="S">
              29
            </Pill>
          }
        />
      </VerticalMenuItem>

      <VerticalMenuItem iconType="alert" title="Item 4" href="/item-4" />

      <VerticalMenuItem iconType="bank" title="Item 5">
        <VerticalMenuItem title="ChildItem 1" href="/child-item-1" />
        <VerticalMenuItem title="ChildItem 2" href="/child-item-2" />
      </VerticalMenuItem>

      <VerticalMenuItem iconType="basket" title="Item 6" href="/item-6" />

      <VerticalMenuItem
        iconType="calendar"
        title="Item 7 - More text to wrap the whole title. More text to wrap the whole title. More text to wrap the whole title. More text to wrap the whole title. "
      >
        <VerticalMenuItem title="ChildItem 1" href="/child-item-1" />
        <VerticalMenuItem title="ChildItem 2" href="/child-item-2" />
      </VerticalMenuItem>
    </>
  );

  if (fullscreenViewBreakPoint) {
    return (
      <>
        <VerticalMenuTrigger
          onClick={() => {
            setIsMenuOpen(!isMenuOpen);
            setIsModalOpen(true);
          }}
        >
          Menu
        </VerticalMenuTrigger>
        <VerticalMenuFullScreen
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          {...props}
        >
          {menuItems}
        </VerticalMenuFullScreen>
        <Confirm
          cancelButtonDestructive
          title="Are you sure?"
          open={isModalOpen}
          onConfirm={() => setIsModalOpen(false)}
          onCancel={() => setIsModalOpen(false)}
        >
          Do you want to leave before saving?
        </Confirm>
      </>
    );
  }
  return <VerticalMenu>{menuItems}</VerticalMenu>;
};

export const VerticalMenuFullScreenBackgroundScrollTest = () => {
  return (
    <Box height="2000px" position="relative">
      <Box height="100px" position="absolute" bottom="0px">
        I should not be scrolled into view
      </Box>
      <VerticalMenuFullScreen isOpen onClose={() => {}}>
        <VerticalMenuItem title="Menu Item One" href="#" />
        <VerticalMenuItem title="Menu Item Two" href="#" />
      </VerticalMenuFullScreen>
    </Box>
  );
};

export const ClosedVerticalMenuFullScreenWithButtons = () => {
  return (
    <>
      <button type="button" id="button-1">
        Button 1
      </button>
      <VerticalMenuFullScreen isOpen={false} onClose={() => {}}>
        <VerticalMenuItem title="Menu Item One" href="#" />
        <VerticalMenuItem title="Menu Item Two" href="#" />
      </VerticalMenuFullScreen>
      <button type="button" id="button-2">
        Button 2
      </button>
    </>
  );
};

interface LinkProps {
  to: string;
  children: React.ReactNode;
  className?: string;
}

const Link = ({ to, children, className }: LinkProps) => {
  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    window.history.pushState({}, "", to);
  };
  return (
    <a href={to} className={className} onClick={handleClick}>
      {children}
    </a>
  );
};

export const CustomComponent = () => {
  return (
    <VerticalMenu>
      <VerticalMenuItem
        iconType="analysis"
        title="Item 1"
        component={Link}
        to="/item-1"
      />
    </VerticalMenu>
  );
};

export const Adornment = () => {
  return (
    <VerticalMenu>
      <VerticalMenuItem
        iconType="analysis"
        adornment={(isOpen) =>
          !isOpen && (
            <Pill borderColor="#fff" fill size="S">
              10
            </Pill>
          )
        }
        title="Item 1"
      >
        <VerticalMenuItem
          adornment={
            <Pill borderColor="#fff" fill size="S">
              10
            </Pill>
          }
          title="ChildItem 1"
          href="/child-item-1"
        />
        <VerticalMenuItem title="ChildItem 2" href="/child-item-2" />
      </VerticalMenuItem>
    </VerticalMenu>
  );
};

export const CustomItemPadding = () => {
  return (
    <VerticalMenu>
      <VerticalMenuItem
        iconType="analysis"
        title="Item 1"
        padding="0 0 0 80px"
      />
    </VerticalMenu>
  );
};

export const CustomItemHeight = () => {
  return (
    <VerticalMenu>
      <VerticalMenuItem height="100px" iconType="analysis" title="Item 1" />
    </VerticalMenu>
  );
};

export const ActiveItem = () => {
  return (
    <VerticalMenu aria-label="Navigation">
      <VerticalMenuItem iconType="home" title="Home" href="#home" active />
    </VerticalMenu>
  );
};

export const NestedItems = () => {
  return (
    <VerticalMenu aria-label="Navigation">
      <VerticalMenuItem iconType="bullet_list" title="With icon" defaultOpen>
        <VerticalMenuItem title="Icon child" href="#icon-child" />
      </VerticalMenuItem>
      <VerticalMenuItem title="Without icon" defaultOpen>
        <VerticalMenuItem title="Plain child" href="#plain-child" />
      </VerticalMenuItem>
    </VerticalMenu>
  );
};

export const CollapsedVerticalMenu = ({
  withTallFlyout = false,
}: {
  withTallFlyout?: boolean;
}) => {
  return (
    <Box height="100vh" display="flex">
      <VerticalMenu aria-label="Navigation" collapsed>
        <VerticalMenuItem iconType="home" title="Home" href="#home" />
        <VerticalMenuItem iconType="bullet_list" title="Transactions">
          <VerticalMenuItem title="Draft" href="#draft" />
          <VerticalMenuItem
            title="A long item title that wraps inside the flyout"
            href="#long"
          />
          {withTallFlyout &&
            Array.from({ length: 20 }, (_, index) => (
              <VerticalMenuItem
                key={index}
                title={`Extra item ${index + 1}`}
                href={`#extra-${index + 1}`}
              />
            ))}
        </VerticalMenuItem>
        <VerticalMenuItem iconType="bank" title="Banking" href="#banking" />
      </VerticalMenu>
    </Box>
  );
};
