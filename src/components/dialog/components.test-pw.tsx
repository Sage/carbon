import React, { useRef, useState } from "react";

import Dialog from ".";
import type { DialogHandle, DialogProps } from ".";

import Textbox from "../textbox";
import Button from "../button";
import Toast from "../toast";
import Box from "../box";
import Typography from "../typography";
import Loader from "../loader";
import Form from "../form";
import RadioButton, { RadioButtonGroup } from "../radio-button";
import isChromatic from "../../../.storybook/isChromatic";
import CarbonProvider from "../carbon-provider";
import Textarea from "../textarea";
import Fieldset from "../../__internal__/fieldset";
import useMediaQuery from "../../hooks/useMediaQuery";
import Pill from "../pill";
import { Accordion } from "../accordion";

const mainDialogTitle = "Main Dialog";
const nestedDialogTitle = "Nested Dialog";

const defaultOpenState = isChromatic();

const lightGreyIndentedContent: React.CSSProperties = {
  backgroundColor: "rgb(230, 235, 237)",
  marginLeft: "88px",
  padding: "var(--global-space-layout-xs)",
};

export const DialogComponent = (props: Partial<DialogProps>) => {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <Dialog
      open={isOpen}
      title="My dialog"
      showCloseIcon
      onCancel={() => setIsOpen(false)}
      {...props}
    >
      <Textbox onChange={() => {}} label="Textbox1" value="Textbox1" />
      <Textbox onChange={() => {}} label="Textbox2" value="Textbox2" />
      <Textbox onChange={() => {}} label="Textbox3" value="Textbox3" />
    </Dialog>
  );
};

export const DialogWithFirstFocusableElement = (
  props: Partial<DialogProps>,
) => {
  const ref = useRef<HTMLButtonElement>(null);

  return (
    <Dialog open title="My dialog" focusFirstElement={ref} {...props}>
      <Button ref={ref} onClick={() => {}}>
        Press me
      </Button>
      <Textbox onChange={() => {}} label="Textbox1" value="Textbox1" />
      <Textbox onChange={() => {}} label="Textbox2" value="Textbox2" />
      <Textbox onChange={() => {}} label="Textbox3" value="Textbox3" />
    </Dialog>
  );
};

export const DialogWithToast = () => {
  const toastRef = useRef<HTMLDivElement>(null);
  const [openToast, setOpenToast] = useState(false);
  return (
    <>
      <Toast
        ref={toastRef}
        open={openToast}
        onDismiss={() => setOpenToast(false)}
      >
        Toast message 1
      </Toast>
      <Dialog open title="My dialog">
        <Button onClick={() => setOpenToast(true)}>Open Toast</Button>
      </Dialog>
    </>
  );
};

export const DialogComponentFocusableSelectors = (
  props: Partial<DialogProps>,
) => {
  const [setIsDialogOpen] = React.useState(false);
  const [isToastOpen, setIsToastOpen] = React.useState(false);
  const toastRef = React.useRef(null);
  const CUSTOM_SELECTOR = "button, .focusable-container input";
  return (
    <>
      <Dialog
        open
        onCancel={() => setIsDialogOpen}
        title="Dialog Title"
        focusableContainers={[toastRef]}
        focusableSelectors={CUSTOM_SELECTOR}
        {...props}
      >
        <Box className="focusable-container">
          <Textbox value="" onChange={() => {}} label="First Name" />
        </Box>
        <Box>
          <Textbox value="" onChange={() => {}} label="Surname" />
        </Box>
        <Box className="focusable-container">
          <Button
            buttonType="primary"
            data-element="open-toast"
            onClick={() => setIsToastOpen(true)}
          >
            Show toast
          </Button>
        </Box>
      </Dialog>
      <Toast
        open={isToastOpen}
        onDismiss={() => setIsToastOpen(false)}
        ref={toastRef}
        targetPortalId="stacked"
        data-element="toast"
      >
        Toast Message
      </Toast>
    </>
  );
};

export const DefaultStory = ({
  open = defaultOpenState,
  restoreFocusOnClose,
}: {
  open?: boolean;
  restoreFocusOnClose?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(open);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Dialog</Button>
      <Dialog
        open={isOpen}
        onCancel={() => setIsOpen(false)}
        title="Title"
        subtitle="Subtitle"
        restoreFocusOnClose={restoreFocusOnClose}
      >
        <Form
          stickyFooter
          leftSideButtons={
            <Button onClick={() => setIsOpen(false)}>Cancel</Button>
          }
          saveButton={
            <Button buttonType="primary" type="submit">
              Save
            </Button>
          }
        >
          <Typography>
            This is an example of a dialog with a Form as content
          </Typography>
          <Textbox value="" onChange={() => {}} label="First Name" />
          <Textbox value="" onChange={() => {}} label="Middle Name" />
          <Textbox value="" onChange={() => {}} label="Surname" />
          <Textbox value="" onChange={() => {}} label="Birth Place" />
          <Textbox value="" onChange={() => {}} label="Favourite Colour" />
          <Textbox value="" onChange={() => {}} label="Address" />
          <Textbox value="" onChange={() => {}} label="First Name" />
          <Textbox value="" onChange={() => {}} label="Middle Name" />
          <Textbox value="" onChange={() => {}} label="Surname" />
          <Textbox value="" onChange={() => {}} label="Birth Place" />
          <Textbox value="" onChange={() => {}} label="Favourite Colour" />
          <Textbox value="" onChange={() => {}} label="Address" />
        </Form>
      </Dialog>
    </>
  );
};

export const DefaultNestedStory = () => {
  const [isFirstDialogOpen, setIsFirstDialogOpen] = useState(false);
  const [isNestedDialogOpen, setIsNestedDialogOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setIsFirstDialogOpen(true)}>
        Open First Dialog
      </Button>
      <Dialog
        open={isFirstDialogOpen}
        onCancel={() => setIsFirstDialogOpen(false)}
        title="First Dialog"
      >
        <Button onClick={() => setIsNestedDialogOpen(true)}>
          Open Nested Dialog
        </Button>
        <Dialog
          open={isNestedDialogOpen}
          onCancel={() => setIsNestedDialogOpen(false)}
          title="Nested Dialog"
        >
          <Textbox value="" onChange={() => {}} label="Nested Dialog Textbox" />
        </Dialog>
      </Dialog>
    </>
  );
};

export const Editable = () => {
  const [isOpen, setIsOpen] = useState(defaultOpenState);
  const [isDisabled, setIsDisabled] = useState(true);
  const [radioValue, setRadioValue] = useState("1");

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Dialog</Button>
      <Dialog
        open={isOpen}
        onCancel={() => setIsOpen(false)}
        title="Add an address"
      >
        <Form
          stickyFooter
          leftSideButtons={
            <Button onClick={() => setIsOpen(false)}>Cancel</Button>
          }
          saveButton={
            <Button buttonType="primary" type="submit">
              Save
            </Button>
          }
        >
          <Typography variant="h2" mb="32px">
            Basic details
          </Typography>
          <Button onClick={() => setIsDisabled(!isDisabled)}>
            {isDisabled ? "Activate" : "Disable"} Address
          </Button>
          <RadioButtonGroup
            name="mybuttongroup"
            legend="How do you want to create this address?"
            legendInline
            onChange={({ target }) => setRadioValue(target.value)}
            value={radioValue}
            legendWidth={40}
          >
            <RadioButton
              value="1"
              label="Create a new Address"
              size="large"
              disabled={isDisabled}
            />
            <RadioButton
              value="2"
              label="Select an Existing address"
              size="large"
              disabled={isDisabled}
            />
          </RadioButtonGroup>
          <div style={lightGreyIndentedContent}>
            <Textbox
              value=""
              onChange={() => {}}
              labelInline
              label="Property Name"
            />
            <Fieldset>
              <Textbox
                value=""
                onChange={() => {}}
                labelInline
                label="Address Line 1"
              />
              <Textbox
                value=""
                onChange={() => {}}
                labelInline
                label="Address Line 2"
              />
              <Textbox value="" onChange={() => {}} labelInline label="Town" />
              <Textbox value="" onChange={() => {}} labelInline label="City" />
              <Textbox
                value=""
                onChange={() => {}}
                labelInline
                label="Postcode"
              />
            </Fieldset>
          </div>
        </Form>
      </Dialog>
    </>
  );
};

export const WithHelp = () => {
  const [isOpen, setIsOpen] = useState(defaultOpenState);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Dialog</Button>
      <Dialog
        open={isOpen}
        onCancel={() => setIsOpen(false)}
        title="Add an address"
        help="Some help text"
      >
        <Form
          stickyFooter
          leftSideButtons={
            <Button onClick={() => setIsOpen(false)}>Cancel</Button>
          }
          saveButton={
            <Button buttonType="primary" type="submit">
              Save
            </Button>
          }
        >
          <div style={lightGreyIndentedContent}>
            <Textbox
              value=""
              onChange={() => {}}
              labelInline
              label="Property Name"
            />
            <Fieldset>
              <Textbox
                value=""
                onChange={() => {}}
                labelInline
                label="Address Line 1"
              />
              <Textbox
                value=""
                onChange={() => {}}
                labelInline
                label="Address Line 2"
              />
              <Textbox value="" onChange={() => {}} labelInline label="Town" />
              <Textbox value="" onChange={() => {}} labelInline label="City" />
              <Textbox
                value=""
                onChange={() => {}}
                labelInline
                label="Postcode"
              />
            </Fieldset>
          </div>
        </Form>
      </Dialog>
    </>
  );
};

export const LoadingContent = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(defaultOpenState);

  const handleOpen = () => {
    setIsLoading(true);
    setIsOpen(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 3000);
  };

  return (
    <>
      <Button onClick={handleOpen}>Open Dialog</Button>
      <Dialog
        size="medium"
        open={isOpen}
        title="Dialog with dynamic content"
        onCancel={() => setIsOpen(false)}
      >
        {isLoading ? (
          <Loader isActive isInsideButton={false} size="small" />
        ) : (
          <>
            <Textbox
              value=""
              onChange={() => {}}
              label="Textbox 1"
              labelInline
              autoFocus
            />
            <Textbox
              value=""
              onChange={() => {}}
              label="Textbox 2"
              labelInline
            />
            <Textbox
              value=""
              onChange={() => {}}
              label="Textbox 3"
              labelInline
            />
            <Textbox
              value=""
              onChange={() => {}}
              label="Textbox 4"
              labelInline
            />
            <Textbox
              value=""
              onChange={() => {}}
              label="Textbox 5"
              labelInline
            />
            <Textbox
              value=""
              onChange={() => {}}
              label="Textbox 6"
              labelInline
            />
            <Textbox
              value=""
              onChange={() => {}}
              label="Textbox 7"
              labelInline
            />
          </>
        )}
      </Dialog>
    </>
  );
};

export const FocusingADifferentFirstElement = () => {
  const [isOpenOne, setIsOpenOne] = useState(false);
  const [isOpenTwo, setIsOpenTwo] = useState(false);
  const ref = useRef(null);
  return (
    <>
      <Button onClick={() => setIsOpenOne(true)}>
        Open Demo using focusFirstElement
      </Button>
      <Dialog
        focusFirstElement={ref}
        open={isOpenOne}
        onCancel={() => setIsOpenOne(false)}
        aria-label="Demo using focusFirstElement"
      >
        <Typography>
          Focus an element that does not support autofocus
        </Typography>
        <Box
          display="flex"
          flexDirection="column"
          justifyContent="space-around"
          height="150px"
        >
          <Button onClick={() => setIsOpenOne(false)}>Not focused</Button>
          <Button ref={ref} onClick={() => setIsOpenOne(false)}>
            This should be focused first now
          </Button>
        </Box>
        <Textbox value="" onChange={() => {}} label="Not focused" />
      </Dialog>
      <Button ml={2} onClick={() => setIsOpenTwo(true)}>
        Open Demo using autoFocus
      </Button>
      <Dialog
        disableAutoFocus
        open={isOpenTwo}
        onCancel={() => setIsOpenTwo(false)}
        aria-label="Demo using autoFocus"
      >
        <Typography>Focus an element that supports autoFocus</Typography>
        <Box
          display="flex"
          flexDirection="column"
          justifyContent="space-around"
          height="150px"
        >
          <Button onClick={() => setIsOpenTwo(false)}>Not focused</Button>
          <Button onClick={() => setIsOpenTwo(false)}>Not focused</Button>
        </Box>
        <Textbox
          value=""
          onChange={() => {}}
          autoFocus
          label="This should be focused first now"
        />
      </Dialog>
    </>
  );
};

export const OverridingContentPadding = () => {
  const [isOpen, setIsOpen] = useState(defaultOpenState);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Dialog</Button>
      <Dialog
        open={isOpen}
        onCancel={() => setIsOpen(false)}
        title="Title"
        subtitle="Subtitle"
        contentPadding={{ p: 0 }}
      >
        <Form
          stickyFooter
          leftSideButtons={
            <Button onClick={() => setIsOpen(false)}>Cancel</Button>
          }
          saveButton={
            <Button buttonType="primary" type="submit">
              Save
            </Button>
          }
        >
          <Typography>
            This is an example of a dialog with a Form as content
          </Typography>
          <Textbox value="" onChange={() => {}} label="First Name" />
          <Textbox value="" onChange={() => {}} label="Middle Name" />
          <Textbox value="" onChange={() => {}} label="Surname" />
          <Textbox value="" onChange={() => {}} label="Birth Place" />
          <Textbox value="" onChange={() => {}} label="Favourite Colour" />
          <Textbox value="" onChange={() => {}} label="Address" />
          <Textbox value="" onChange={() => {}} label="First Name" />
          <Textbox value="" onChange={() => {}} label="Middle Name" />
          <Textbox value="" onChange={() => {}} label="Surname" />
          <Textbox value="" onChange={() => {}} label="Birth Place" />
          <Textbox value="" onChange={() => {}} label="Favourite Colour" />
          <Textbox value="" onChange={() => {}} label="Address" />
        </Form>
      </Dialog>
    </>
  );
};

export const OtherFocusableContainers = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isToast1Open, setIsToast1Open] = useState(false);
  const [isToast2Open, setIsToast2Open] = useState(false);
  const toast1Ref = useRef(null);
  const toast2Ref = useRef(null);

  return (
    <>
      <Button onClick={() => setIsDialogOpen(true)}>Open Dialog</Button>
      <Dialog
        open={isDialogOpen}
        onCancel={() => setIsDialogOpen(false)}
        title="Title"
        subtitle="Subtitle"
        focusableContainers={[toast1Ref, toast2Ref]}
      >
        <Form
          stickyFooter
          leftSideButtons={
            <Button onClick={() => setIsDialogOpen(false)}>Cancel</Button>
          }
          saveButton={
            <Button buttonType="primary" type="submit">
              Save
            </Button>
          }
        >
          <Typography>
            This is an example of a dialog with a Form as content
          </Typography>
          <Textbox value="" onChange={() => {}} label="First Name" />
          <Textbox value="" onChange={() => {}} label="Middle Name" />
          <Textbox value="" onChange={() => {}} label="Surname" />
          <Button onClick={() => setIsToast1Open(true)}>
            Show first toast
          </Button>
          <Button
            ml={2}
            buttonType="primary"
            onClick={() => setIsToast2Open(true)}
          >
            Show second toast
          </Button>
        </Form>
      </Dialog>
      <Toast
        open={isToast1Open}
        onDismiss={() => setIsToast1Open(false)}
        ref={toast1Ref}
        targetPortalId="stacked"
      >
        Toast message 1
      </Toast>
      <Toast
        open={isToast2Open}
        onDismiss={() => setIsToast2Open(false)}
        ref={toast2Ref}
        targetPortalId="stacked"
      >
        Toast message 2
      </Toast>
    </>
  );
};

export const Responsive = () => {
  const [isOpen, setIsOpen] = useState(defaultOpenState);
  const largeScreen = useMediaQuery("(min-width: 1260px)");
  const mediumScreen = useMediaQuery("(min-width: 960px)");
  const smallScreen = useMediaQuery("(min-width: 600px)");
  const setCorrectScreenSize = () => {
    if (largeScreen) return "large";
    if (mediumScreen) return "medium";
    if (smallScreen) return "small";
    return "auto";
  };

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Dialog</Button>
      <Dialog
        size={setCorrectScreenSize()}
        open={isOpen}
        onCancel={() => setIsOpen(false)}
        title="Title"
        subtitle="Subtitle"
      >
        <Form
          stickyFooter
          leftSideButtons={
            <Button onClick={() => setIsOpen(false)}>Cancel</Button>
          }
          saveButton={
            <Button buttonType="primary" type="submit">
              Save
            </Button>
          }
        >
          <Typography>
            This is an example of a dialog with a Form as content
          </Typography>
          <Textbox value="" onChange={() => {}} label="First Name" />
          <Textbox value="" onChange={() => {}} label="Middle Name" />
          <Textbox value="" onChange={() => {}} label="Surname" />
          <Textbox value="" onChange={() => {}} label="Birth Place" />
          <Textbox value="" onChange={() => {}} label="Favourite Colour" />
          <Textbox value="" onChange={() => {}} label="Address" />
        </Form>
      </Dialog>
    </>
  );
};

export const UsingHandle = () => {
  const dialogHandle = useRef<DialogHandle>(null);

  const [isOpen, setIsOpen] = useState(defaultOpenState);
  const [isSubmitted, setIsSubmitted] = useState(false);

  function handleSubmit(ev: React.FormEvent<HTMLFormElement>) {
    ev.preventDefault();
    setIsSubmitted(true);
    dialogHandle.current?.focus();
  }

  return (
    <CarbonProvider validationRedesignOptIn>
      <Button onClick={() => setIsOpen(true)}>Open Dialog</Button>
      <Dialog
        open={isOpen}
        onCancel={() => setIsOpen(false)}
        title={isSubmitted ? "Thank you for your feedback." : "Give feedback"}
        showCloseIcon
        ref={dialogHandle}
      >
        {isSubmitted ? (
          <Typography>
            Your feedback helps us continually improve our software.
          </Typography>
        ) : (
          <Form
            stickyFooter
            saveButton={<Button type="submit">Submit</Button>}
            onSubmit={handleSubmit}
          >
            <Textarea
              label="What would you like to tell us?"
              characterLimit={1000}
              value=""
              onChange={() => {}}
            />
          </Form>
        )}
      </Dialog>
    </CarbonProvider>
  );
};

export const FullScreenDialogComponent = ({
  children = "This is an example",
  contentPadding,
  open = true,
  ...props
}: Partial<DialogProps>) => {
  const [isOpen, setIsOpen] = useState(open);
  const ref = useRef<HTMLButtonElement | null>(null);

  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Dialog Full Screen</Button>
      <Dialog
        fullscreen
        focusFirstElement={ref}
        open={isOpen}
        showCloseIcon
        title="Full Screen Dialog"
        aria-label="aria-label"
        onCancel={() => setIsOpen(false)}
        contentPadding={contentPadding}
        {...props}
      >
        <Button onClick={() => setIsOpen(false)}>Not focused</Button>
        <Button ref={ref} onClick={() => setIsOpen(false)}>
          This should be focused first now
        </Button>

        <Textbox label="Textbox1" value="Textbox1" onChange={() => {}} />
        <Textbox label="Textbox2" value="Textbox2" onChange={() => {}} />
        <Textbox label="Textbox3" value="Textbox3" onChange={() => {}} />
        <Form>{children}</Form>
      </Dialog>
    </>
  );
};

export const FullScreenNestedDialog = ({ ...props }: Partial<DialogProps>) => {
  const [mainDialogOpen, setMainDialogOpen] = React.useState(false);
  const [nestedDialogOpen, setNestedDialogOpen] = React.useState(false);

  const handleMainDialogOpen = () => {
    setMainDialogOpen(true);
  };

  const handleMainDialogCancel = () => {
    setMainDialogOpen(false);
  };

  const handleNestedDialogOpen = () => {
    setNestedDialogOpen(true);
  };

  const handleNestedDialogCancel = () => {
    setNestedDialogOpen(false);
  };

  return (
    <>
      <Button onClick={handleMainDialogOpen}>Open Main Dialog</Button>
      <Dialog
        open={mainDialogOpen}
        onCancel={handleMainDialogCancel}
        title={mainDialogTitle}
        fullscreen
        {...props}
      >
        <Button onClick={handleNestedDialogOpen}>Open Nested Dialog</Button>
        <Dialog
          open={nestedDialogOpen}
          onCancel={handleNestedDialogCancel}
          title={nestedDialogTitle}
        >
          Nested Dialog Content
        </Dialog>
      </Dialog>
    </>
  );
};

export const FullScreenWithHeaderChildren = () => {
  const [isOpen, setIsOpen] = React.useState(true);
  const HeaderChildren = (
    <Box margin="$min-width: 568px 0 26px">
      <Pill fill>A pill</Pill>
      <Pill fill ml={2} mr={1}>
        Another pill
      </Pill>
    </Box>
  );
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Dialog</Button>
      <Dialog
        fullscreen
        open={isOpen}
        onCancel={() => setIsOpen(false)}
        title="An example of a long header"
        subtitle="Subtitle"
        aria-label="aria-label"
        headerChildren={HeaderChildren}
      >
        <Form
          stickyFooter
          leftSideButtons={
            <Button onClick={() => setIsOpen(false)}>Cancel</Button>
          }
          saveButton={
            <Button buttonType="primary" type="submit">
              Save
            </Button>
          }
        >
          <div>
            This is an example of a full screen Dialog with a Form as content
          </div>
          <Textbox label="First Name" onChange={() => {}} value="" />
          <Textbox label="Middle Name" onChange={() => {}} value="" />
          <Textbox label="Surname" onChange={() => {}} value="" />
          <Textbox label="Birth Place" onChange={() => {}} value="" />
          <Textbox label="Favourite Colour" onChange={() => {}} value="" />
          <Textbox label="Address" onChange={() => {}} value="" />
        </Form>
      </Dialog>
    </>
  );
};

export const FullScreenWithHideableHeaderChildren = () => {
  const [isOpen, setIsOpen] = useState(false);
  const aboveBreakpoint = useMediaQuery("(min-width: 568px)");
  const verticalMargin = aboveBreakpoint ? "26px" : 0;
  const HeaderChildrenAboveBreakpoint = (
    <Box margin={`$min-width: ${verticalMargin} 0 26px`}>
      <Pill fill>A pill</Pill>
      <Pill fill ml={2} mr={1}>
        Another pill
      </Pill>
    </Box>
  );
  const HeaderChildrenBelowBreakpoint = (
    <Accordion
      title="More info"
      openTitle="Less info"
      borders="none"
      aria-label="aria-label"
      disableContentPadding
      ml="-13px"
    >
      <Box py="16px" pl="14px">
        <Pill fill>A pill</Pill>
        <Pill fill ml={2} mr={1}>
          Another pill
        </Pill>
      </Box>
    </Accordion>
  );
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Dialog</Button>
      <Dialog
        fullscreen
        open={isOpen}
        onCancel={() => setIsOpen(false)}
        title="An example of a long header"
        subtitle="Subtitle"
        headerChildren={
          aboveBreakpoint
            ? HeaderChildrenAboveBreakpoint
            : HeaderChildrenBelowBreakpoint
        }
      >
        <Form
          stickyFooter
          leftSideButtons={
            <Button onClick={() => setIsOpen(false)}>Cancel</Button>
          }
          saveButton={
            <Button buttonType="primary" type="submit">
              Save
            </Button>
          }
        >
          <div>
            This is an example of a full screen Dialog with a Form as content
          </div>
          <Textbox label="First Name" onChange={() => {}} value="" />
          <Textbox label="Middle Name" onChange={() => {}} value="" />
          <Textbox label="Surname" onChange={() => {}} value="" />
          <Textbox label="Birth Place" onChange={() => {}} value="" />
          <Textbox label="Favourite Colour" onChange={() => {}} value="" />
          <Textbox label="Address" onChange={() => {}} value="" />
        </Form>
      </Dialog>
    </>
  );
};

export const FullScreenWithBox = () => {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setIsOpen(true)}>Open Dialog</Button>
      <Dialog
        fullscreen
        open={isOpen}
        onCancel={() => setIsOpen(false)}
        title="Title"
        subtitle="Subtitle"
      >
        <Box p="0px 40px">
          <Form
            stickyFooter
            leftSideButtons={
              <Button onClick={() => setIsOpen(false)}>Cancel</Button>
            }
            saveButton={
              <Button buttonType="primary" type="submit">
                Save
              </Button>
            }
          >
            <div>
              This is an example of a full screen Dialog with a Form as content
            </div>
            <Textbox label="First Name" onChange={() => {}} value="" />
            <Textbox label="Middle Name" onChange={() => {}} value="" />
            <Textbox label="Surname" onChange={() => {}} value="" />
            <Textbox label="Birth Place" onChange={() => {}} value="" />
            <Textbox label="Favourite Colour" onChange={() => {}} value="" />
            <Textbox label="Address" onChange={() => {}} value="" />
          </Form>
        </Box>
      </Dialog>
    </>
  );
};

export const FullScreenComponentFocusableSelectors = (
  props: Partial<DialogProps>,
) => {
  const [setIsDialogOpen] = React.useState(false);
  const [isToastOpen, setIsToastOpen] = React.useState(false);
  const toastRef = React.useRef(null);
  const CUSTOM_SELECTOR = "button, .focusable-container input";
  return (
    <>
      <Dialog
        fullscreen
        open
        onCancel={() => setIsDialogOpen}
        title="Dialog Title"
        focusableContainers={[toastRef]}
        focusableSelectors={CUSTOM_SELECTOR}
        {...props}
      >
        <Box className="focusable-container">
          <Textbox label="First Name" onChange={() => {}} value="" />
        </Box>
        <Box>
          <Textbox label="Surname" onChange={() => {}} value="" />
        </Box>
        <Box className="focusable-container">
          <Button
            buttonType="primary"
            data-element="open-toast"
            onClick={() => setIsToastOpen(true)}
          >
            Show toast
          </Button>
        </Box>
      </Dialog>
      <Toast
        open={isToastOpen}
        onDismiss={() => setIsToastOpen(false)}
        ref={toastRef}
        targetPortalId="stacked"
        data-element="toast"
      >
        Toast Message
      </Toast>
    </>
  );
};

export const FullScreenMultipleDialogsInDifferentProviders = () => {
  const [isModal1Open, setIsModal1Open] = React.useState(false);
  const [isModal2Open, setIsModal2Open] = React.useState(false);
  return (
    <>
      <CarbonProvider>
        <Box>
          <Button onClick={() => setIsModal1Open(true)}>Open Modal 1</Button>
          <Dialog
            fullscreen
            title="Full Screen Dialog"
            open={isModal1Open}
            onCancel={() => setIsModal1Open(false)}
          >
            This is Modal 1
            <Button onClick={() => setIsModal2Open(true)}>Open Modal 2</Button>
          </Dialog>
        </Box>
      </CarbonProvider>
      <CarbonProvider>
        <Box>
          <Dialog
            title="Modal Dialog"
            open={isModal2Open}
            onCancel={() => setIsModal2Open(false)}
          >
            This is Modal 2
          </Dialog>
        </Box>
      </CarbonProvider>
    </>
  );
};

export const DialogWithResponsiveFooter = ({
  size = "medium",
}: {
  size?: "medium" | "fullscreen";
}) => (
  <Dialog
    open
    title="Responsive footer test"
    size={size}
    stickyFooter
    disableStickyOnSmallScreen
    footer={
      <Box display="flex" flexWrap="wrap" gap={2}>
        <Button>Cancel</Button>
        <Button>Previous</Button>
        <Button>Save</Button>
      </Box>
    }
  >
    <Box>
      {Array.from({ length: 20 }, (_, index) => (
        <Typography key={index}>Dialog content row {index + 1}</Typography>
      ))}
    </Box>
  </Dialog>
);
